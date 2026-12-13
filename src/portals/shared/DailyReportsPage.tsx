import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportRowsToCsv, formatINR, formatIndianDateTime } from '../../utils/format';
import { MetricLedger, PageHeader, StatusIndicator, Surface, SurfaceHeader } from '../../components/common/DesignSystem';
import { Bill } from '../../types';
import { localDateKey, toDateKey } from '../owner/OwnerDashboard';

const TH = 'py-2.5 px-3 sm:px-4';
const THEAD =
  'border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]';
const TBODY = 'divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs';
const TR = 'hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors';

interface Modes {
  cash: number;
  upi: number;
  card: number;
  credit: number;
}
const zero = (): Modes => ({ cash: 0, upi: 0, card: 0, credit: 0 });

/** Splits one bill's total across payment modes (split bills use their recorded breakdown). */
function allocate(b: Bill): Modes {
  const m = zero();
  if (b.paymentMethod === 'split' && b.splitDetail) {
    m.cash = b.splitDetail.cash;
    m.upi = b.splitDetail.upi;
    m.card = b.splitDetail.card;
  } else if (b.paymentMethod === 'split') {
    m.cash = b.totalAmount;
  } else {
    m[b.paymentMethod] += b.totalAmount;
  }
  return m;
}

const sumModes = (a: Modes, b: Modes): Modes => ({
  cash: a.cash + b.cash,
  upi: a.upi + b.upi,
  card: a.card + b.card,
  credit: a.credit + b.credit,
});

/** Day-wise collection report: cash, UPI, card, credit. Shared by Staff POS and Store Admin. */
export const DailyReportsPage: React.FC = () => {
  const { activeBusiness, bills, expenses } = useApp();
  const todayKey = localDateKey(new Date());
  const [day, setDay] = useState(todayKey);

  const bizBills = useMemo(() => bills.filter((b) => b.businessId === activeBusiness.id), [bills, activeBusiness.id]);

  const report = useMemo(() => {
    const dayBills = bizBills.filter((b) => toDateKey(b.createdAt) === day);
    const done = dayBills.filter((b) => b.status === 'completed');
    const voided = dayBills.filter((b) => b.status !== 'completed');
    const modes = done.reduce((acc, b) => sumModes(acc, allocate(b)), zero());
    const total = done.reduce((s, b) => s + b.totalAmount, 0);
    const tax = done.reduce((s, b) => s + b.taxAmount, 0);
    const discount = done.reduce((s, b) => s + b.discountAmount, 0);
    const exp = expenses
      .filter((e) => e.businessId === activeBusiness.id && toDateKey(e.date) === day)
      .reduce((s, e) => s + e.amount, 0);
    return { done, voided, modes, total, tax, discount, exp };
  }, [bizBills, expenses, activeBusiness.id, day]);

  // Last 7 days, ending at the selected day
  const week = useMemo(() => {
    const end = new Date(`${day}T12:00:00`);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(end);
      d.setDate(end.getDate() - i);
      const key = localDateKey(d);
      const done = bizBills.filter((b) => b.status === 'completed' && toDateKey(b.createdAt) === key);
      const modes = done.reduce((acc, b) => sumModes(acc, allocate(b)), zero());
      return { key, count: done.length, total: done.reduce((s, b) => s + b.totalAmount, 0), ...modes };
    });
  }, [bizBills, day]);

  const exportDay = () =>
    exportRowsToCsv(
      `${activeBusiness.code}_collection_${day}.csv`,
      ['Bill', 'Time', 'Cashier', 'Mode', 'Cash', 'UPI', 'Card', 'Credit', 'Total', 'Status'],
      bizBills
        .filter((b) => toDateKey(b.createdAt) === day)
        .map((b) => {
          const m = allocate(b);
          return [b.billNumber, formatIndianDateTime(b.createdAt), b.staffName, b.paymentMethod, m.cash, m.upi, m.card, m.credit, b.totalAmount, b.status];
        })
    );

  const { modes } = report;
  const pct = (n: number) => (report.total > 0 ? `${((n / report.total) * 100).toFixed(0)}% of sales` : '—');

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Reports"
        eyebrow={activeBusiness.name}
        description="Day-wise collection by payment mode."
        actions={
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={day}
              max={todayKey}
              onChange={(e) => e.target.value && setDay(e.target.value)}
              className="qb-input px-3 py-2 text-xs min-h-[36px]"
              aria-label="Report date"
            />
            <button
              type="button"
              onClick={exportDay}
              className="qb-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white whitespace-nowrap transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        }
      />

      <MetricLedger
        items={[
          { label: 'Cash', value: formatINR(modes.cash), meta: pct(modes.cash), tone: 'brand' },
          { label: 'UPI', value: formatINR(modes.upi), meta: pct(modes.upi) },
          { label: 'Card', value: formatINR(modes.card), meta: pct(modes.card) },
          { label: 'Credit (khata)', value: formatINR(modes.credit), meta: pct(modes.credit), tone: modes.credit > 0 ? 'warning' : 'default' },
        ]}
      />

      <MetricLedger
        items={[
          { label: day === todayKey ? 'Total sales · Today' : `Total sales · ${day}`, value: formatINR(report.total), meta: `${report.done.length} bills`, tone: 'brand' },
          { label: 'Tax collected', value: formatINR(report.tax), meta: `Discounts ${formatINR(report.discount)}` },
          { label: 'Cancelled / returned', value: String(report.voided.length), meta: formatINR(report.voided.reduce((s, b) => s + b.totalAmount, 0)), tone: report.voided.length ? 'danger' : 'default' },
          { label: 'Expenses paid', value: formatINR(report.exp), meta: 'Recorded for the day' },
        ]}
      />

      <Surface>
        <SurfaceHeader title="Bills for the day" subtitle="Payment mode per bill. Split bills show each part." />
        {report.done.length + report.voided.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[#706A74] dark:text-[#9E97A4]">No bills on this date.</div>
        ) : (
          <div className="overflow-x-auto max-h-[420px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10">
                <tr className={THEAD}>
                  <th className={TH}>Bill</th>
                  <th className={`${TH} hidden sm:table-cell`}>Time</th>
                  <th className={`${TH} hidden md:table-cell`}>Cashier</th>
                  <th className={`${TH} text-right`}>Cash</th>
                  <th className={`${TH} text-right`}>UPI</th>
                  <th className={`${TH} text-right`}>Card</th>
                  <th className={`${TH} text-right`}>Credit</th>
                  <th className={`${TH} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {[...report.done, ...report.voided]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((b) => {
                    const m = allocate(b);
                    const void_ = b.status !== 'completed';
                    const cell = (n: number) => (n ? formatINR(n) : '—');
                    return (
                      <tr key={b.id} className={`${TR} ${void_ ? 'opacity-60' : ''}`}>
                        <td className={TH}>
                          <span className={`font-mono font-semibold whitespace-nowrap ${void_ ? 'line-through' : ''}`}>{b.billNumber}</span>
                          {void_ && <div><StatusIndicator tone="danger" label={b.status === 'returned' ? 'Returned' : 'Cancelled'} /></div>}
                        </td>
                        <td className={`${TH} hidden sm:table-cell font-mono text-[11px] whitespace-nowrap`}>{formatIndianDateTime(b.createdAt).split(',').slice(-1)[0]}</td>
                        <td className={`${TH} hidden md:table-cell`}>{b.staffName}</td>
                        <td className={`${TH} text-right font-mono`}>{cell(m.cash)}</td>
                        <td className={`${TH} text-right font-mono`}>{cell(m.upi)}</td>
                        <td className={`${TH} text-right font-mono`}>{cell(m.card)}</td>
                        <td className={`${TH} text-right font-mono`}>{cell(m.credit)}</td>
                        <td className={`${TH} text-right font-mono font-semibold`}>{formatINR(b.totalAmount)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      <Surface>
        <SurfaceHeader title="Last 7 days" subtitle="Collection by payment mode, ending on the selected date" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={THEAD}>
                <th className={TH}>Date</th>
                <th className={`${TH} text-right`}>Bills</th>
                <th className={`${TH} text-right`}>Cash</th>
                <th className={`${TH} text-right`}>UPI</th>
                <th className={`${TH} text-right`}>Card</th>
                <th className={`${TH} text-right`}>Credit</th>
                <th className={`${TH} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody className={TBODY}>
              {week.map((w) => (
                <tr
                  key={w.key}
                  className={`${TR} cursor-pointer ${w.key === day ? 'bg-[#FBF3F5] dark:bg-[#24151C]' : ''}`}
                  onClick={() => setDay(w.key)}
                >
                  <td className={`${TH} font-mono`}>{w.key}</td>
                  <td className={`${TH} text-right font-mono`}>{w.count}</td>
                  <td className={`${TH} text-right font-mono`}>{formatINR(w.cash)}</td>
                  <td className={`${TH} text-right font-mono`}>{formatINR(w.upi)}</td>
                  <td className={`${TH} text-right font-mono`}>{formatINR(w.card)}</td>
                  <td className={`${TH} text-right font-mono`}>{formatINR(w.credit)}</td>
                  <td className={`${TH} text-right font-mono font-semibold`}>{formatINR(w.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};
