import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatIndianDateTime } from '../../utils/format';
import {
  MetricLedger,
  PageHeader,
  SegmentedControl,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';
import { Bill, PriceChange, Product } from '../../types';

interface OwnerDashboardProps {
  onNavigate?: (page: string) => void;
}

const FIELD_LABEL: Record<PriceChange['field'], string> = {
  price: 'Selling price',
  mrp: 'MRP',
  costPrice: 'Cost price',
};

const pad = (n: number) => String(n).padStart(2, '0');
export const localDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** ISO timestamp or YYYY-MM-DD -> local YYYY-MM-DD key. */
export function toDateKey(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : localDateKey(d);
}

/** Cost of goods for one bill line. Pegs are costed as a fraction of the bottle. */
function lineCost(product: Product | undefined, pegMl: number | undefined, qty: number): number {
  if (!product) return 0;
  const bottle = product.bottleSizeMl && product.bottleSizeMl > 0 ? product.bottleSizeMl : 750;
  const unit = pegMl && pegMl < bottle ? (product.costPrice * pegMl) / bottle : product.costPrice;
  return unit * qty;
}

const TH = 'py-2.5 px-3 sm:px-4';
const THEAD =
  'border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]';
const TBODY = 'divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs';
const TR = 'hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors';
const EMPTY = 'px-5 py-8 text-center text-xs text-[#706A74] dark:text-[#9E97A4]';

export const OwnerDashboard: React.FC<OwnerDashboardProps> = () => {
  const { activeBusiness, bills, products, expenses, employees, shifts, priceChanges } = useApp();
  const [voidRange, setVoidRange] = useState<'day' | 'month'>('day');

  const now = new Date();
  const todayKey = localDateKey(now);
  const monthKey = todayKey.slice(0, 7);
  const bizId = activeBusiness.id;

  const bizProducts = useMemo(
    () => products.filter((p) => p.businessId === bizId),
    [products, bizId]
  );

  // ---------- Today: net sales & profit ----------
  const today = useMemo(() => {
    const productMap = new Map(bizProducts.map((p) => [p.id, p]));
    const rb = bills.filter(
      (b) => b.businessId === bizId && b.status === 'completed' && toDateKey(b.createdAt) === todayKey
    );
    const sales = rb.reduce((s, b) => s + (b.totalAmount - b.taxAmount), 0);
    const cogs = rb.reduce(
      (s, b) => s + b.items.reduce((x, i) => x + lineCost(productMap.get(i.productId), i.pegMl, i.qty), 0),
      0
    );
    const exp = expenses
      .filter((e) => e.businessId === bizId && toDateKey(e.date) === todayKey)
      .reduce((s, e) => s + e.amount, 0);
    const salaries =
      employees
        .filter((e) => e.businessId === bizId && e.status === 'active')
        .reduce((s, e) => s + e.monthlySalary * 12, 0) / 365;
    const gross = sales - cogs;
    return { bills: rb.length, sales, cogs, gross, exp, salaries, net: gross - exp - salaries };
  }, [bills, bizProducts, expenses, employees, bizId, todayKey]);

  // ---------- Rate changes (today) ----------
  const rateChanges = useMemo(
    () =>
      priceChanges
        .filter((c) => c.businessId === bizId && toDateKey(c.changedAt) === todayKey)
        .sort((a, b) => b.changedAt.localeCompare(a.changedAt)),
    [priceChanges, bizId, todayKey]
  );

  // ---------- Bills voided after settlement ----------
  const voided = useMemo(() => {
    const shiftMap = new Map(shifts.map((s) => [s.id, s]));
    const rows: { bill: Bill; settledAt: string; basis: string }[] = [];
    bills.forEach((b) => {
      if (b.businessId !== bizId || b.status === 'completed' || !b.cancelledAt) return;
      const shift = b.shiftId ? shiftMap.get(b.shiftId) : undefined;
      if (shift?.endedAt && new Date(b.cancelledAt) > new Date(shift.endedAt)) {
        rows.push({ bill: b, settledAt: shift.endedAt, basis: 'Shift closed' });
      } else if (!shift?.endedAt && toDateKey(b.cancelledAt) > toDateKey(b.createdAt)) {
        const eod = new Date(b.createdAt);
        eod.setHours(23, 59, 59, 999);
        rows.push({ bill: b, settledAt: eod.toISOString(), basis: 'Day closed' });
      }
    });
    return rows.sort((a, b) => b.bill.cancelledAt!.localeCompare(a.bill.cancelledAt!));
  }, [bills, shifts, bizId]);
  const inVoidRange = (iso: string, r: 'day' | 'month') =>
    r === 'day' ? toDateKey(iso) === todayKey : toDateKey(iso).startsWith(monthKey);
  const voidedShown = voided.filter((r) => inVoidRange(r.bill.cancelledAt!, voidRange));
  const voidedTotal = voidedShown.reduce((s, r) => s + r.bill.totalAmount, 0);

  // ---------- Godown stock ----------
  const stock = useMemo(() => {
    const active = bizProducts.filter((p) => p.active);
    const atCost = active.reduce((s, p) => s + Math.max(0, p.stockQty) * p.costPrice, 0);
    const units = active.reduce((s, p) => s + Math.max(0, p.stockQty), 0);
    const zero = active.filter((p) => p.stockQty <= 0).sort((a, b) => a.name.localeCompare(b.name));
    return { atCost, units, items: active.length, zero };
  }, [bizProducts]);

  const signed = (n: number) => (n < 0 ? `-${formatINR(Math.abs(n))}` : formatINR(n));

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Dashboard"
        eyebrow={activeBusiness.name}
        description={new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(now)}
      />

      <MetricLedger
        items={[
          {
            label: 'Net sales · Today',
            value: formatINR(today.sales),
            meta: `${today.bills} bill${today.bills === 1 ? '' : 's'} · excl. tax`,
            tone: 'brand',
          },
          {
            label: 'Profit · Today',
            value: signed(today.net),
            meta: `Gross ${signed(today.gross)} − expenses & salaries`,
            tone: today.net >= 0 ? 'positive' : 'danger',
          },
          {
            label: 'Godown stock value',
            value: formatINR(stock.atCost),
            meta: `${stock.units.toLocaleString('en-IN')} units · ${stock.items} items · at cost`,
          },
          {
            label: 'Zero stock items',
            value: String(stock.zero.length),
            meta: stock.zero.length ? 'Needs re-order' : 'All items in stock',
            tone: stock.zero.length ? 'danger' : 'positive',
          },
        ]}
      />

      {/* Rate changes */}
      <Surface>
        <SurfaceHeader
          title="Rate changes today"
          subtitle="Selling price, MRP and cost price edits, including cost updates from purchases"
        />
        {rateChanges.length === 0 ? (
          <div className={EMPTY}>No rate changes today.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={THEAD}>
                  <th className={TH}>Time</th>
                  <th className={TH}>Item</th>
                  <th className={`${TH} hidden sm:table-cell`}>Rate</th>
                  <th className={`${TH} text-right`}>Old</th>
                  <th className={`${TH} text-right`}>New</th>
                  <th className={`${TH} text-right`}>Change</th>
                  <th className={`${TH} hidden md:table-cell`}>By</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {rateChanges.map((c) => {
                  const diff = c.newValue - c.oldValue;
                  const pct = c.oldValue ? (diff / c.oldValue) * 100 : 0;
                  return (
                    <tr key={c.id} className={TR}>
                      <td className={`${TH} font-mono text-[11px] whitespace-nowrap`}>
                        {formatIndianDateTime(c.changedAt)}
                      </td>
                      <td className={`${TH} font-medium`}>{c.productName}</td>
                      <td className={`${TH} hidden sm:table-cell`}>{FIELD_LABEL[c.field]}</td>
                      <td className={`${TH} text-right font-mono`}>{formatINR(c.oldValue)}</td>
                      <td className={`${TH} text-right font-mono font-semibold`}>{formatINR(c.newValue)}</td>
                      <td className={`${TH} text-right whitespace-nowrap`}>
                        <StatusIndicator
                          tone={diff >= 0 ? 'success' : 'danger'}
                          label={`${diff >= 0 ? '+' : '−'}${formatINR(Math.abs(diff))} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)`}
                        />
                      </td>
                      <td className={`${TH} hidden md:table-cell`}>{c.changedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      {/* Voids after settlement */}
      <Surface>
        <SurfaceHeader
          title="Bills voided after settlement"
          subtitle={
            voidedShown.length > 0
              ? `${voidedShown.length} bill${voidedShown.length > 1 ? 's' : ''} · ${formatINR(voidedTotal)} reversed after the shift or day was closed`
              : 'Cancelled or returned after the shift or day was already closed'
          }
          right={
            <SegmentedControl
              options={[
                { value: 'day', label: 'Today', count: voided.filter((r) => inVoidRange(r.bill.cancelledAt!, 'day')).length },
                { value: 'month', label: 'This month' },
              ]}
              value={voidRange}
              onChange={setVoidRange}
            />
          }
        />
        {voidedShown.length === 0 ? (
          <div className={EMPTY}>No bills voided after settlement {voidRange === 'day' ? 'today' : 'this month'}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={THEAD}>
                  <th className={TH}>Bill</th>
                  <th className={`${TH} hidden md:table-cell`}>Billed</th>
                  <th className={`${TH} hidden lg:table-cell`}>Settled</th>
                  <th className={TH}>Voided</th>
                  <th className={`${TH} text-right`}>Amount</th>
                  <th className={`${TH} hidden sm:table-cell`}>By</th>
                  <th className={TH}>Reason</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {voidedShown.map(({ bill, settledAt, basis }) => (
                  <tr key={bill.id} className={TR}>
                    <td className={TH}>
                      <div className="font-mono font-semibold whitespace-nowrap">{bill.billNumber}</div>
                      <div className="text-[10px] text-[#7A7571] dark:text-[#8E8A96]">
                        {bill.status === 'returned' ? 'Returned' : 'Cancelled'} · {bill.staffName}
                      </div>
                    </td>
                    <td className={`${TH} hidden md:table-cell font-mono text-[11px] whitespace-nowrap`}>
                      {formatIndianDateTime(bill.createdAt)}
                    </td>
                    <td className={`${TH} hidden lg:table-cell font-mono text-[11px] whitespace-nowrap`}>
                      {formatIndianDateTime(settledAt)}
                      <div className="text-[10px] font-sans text-[#7A7571] dark:text-[#8E8A96]">{basis}</div>
                    </td>
                    <td className={`${TH} font-mono text-[11px] whitespace-nowrap`}>
                      {formatIndianDateTime(bill.cancelledAt!)}
                    </td>
                    <td className={`${TH} text-right font-mono font-semibold`}>{formatINR(bill.totalAmount)}</td>
                    <td className={`${TH} hidden sm:table-cell`}>{bill.cancelledBy || '—'}</td>
                    <td className={`${TH} max-w-[260px]`}>{bill.cancellationReason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      {/* Zero stocks */}
      <Surface>
        <SurfaceHeader
          title="Zero stock items"
          subtitle={stock.zero.length ? `${stock.zero.length} item${stock.zero.length > 1 ? 's' : ''} out of stock in the godown` : 'Nothing is out of stock'}
        />
        {stock.zero.length === 0 ? (
          <div className={EMPTY}>Every active item has stock.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={THEAD}>
                  <th className={TH}>Item</th>
                  <th className={`${TH} hidden sm:table-cell`}>Category</th>
                  <th className={`${TH} hidden sm:table-cell`}>Size</th>
                  <th className={`${TH} text-right`}>Last cost</th>
                  <th className={`${TH} text-right`}>Re-order level</th>
                  <th className={TH}>Note</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {stock.zero.map((p) => (
                  <tr key={p.id} className={TR}>
                    <td className={`${TH} font-medium`}>
                      {p.name}
                      <div className="text-[10px] text-[#7A7571] dark:text-[#8E8A96]">{p.brand}</div>
                    </td>
                    <td className={`${TH} hidden sm:table-cell`}>{p.category}</td>
                    <td className={`${TH} hidden sm:table-cell`}>{p.bottleSizeMl ? `${p.bottleSizeMl} ml` : '—'}</td>
                    <td className={`${TH} text-right font-mono`}>{formatINR(p.costPrice)}</td>
                    <td className={`${TH} text-right font-mono`}>{p.reorderLevel}</td>
                    <td className={TH}>
                      {p.openStockMl && p.openStockMl > 0 ? (
                        <StatusIndicator tone="warning" label={`Open bottle ${p.openStockMl} ml`} />
                      ) : (
                        <StatusIndicator tone="danger" label="Out of stock" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>
    </div>
  );
};
