import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportRowsToCsv } from '../../utils/format';
import { MetricLedger, PageHeader, Surface, SurfaceHeader } from '../../components/common/DesignSystem';
import { localDateKey, toDateKey } from '../owner/OwnerDashboard';

const TH = 'py-2.5 px-3';
const THEAD =
  'border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]';
const TBODY = 'divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs';
const TR = 'hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors';

const KIND_LABEL: Record<string, string> = { liquor: 'Spirits (IML)', beer: 'Beer', wine: 'Wine' };
const r1 = (n: number) => Math.round(n * 10) / 10;
const fmt = (n: number) => (Number.isInteger(r1(n)) ? String(r1(n)) : r1(n).toFixed(1));

/**
 * Monthly excise return (Karnataka): opening stock + receipts - sales = closing stock, per brand and size.
 * Opening/closing are rebuilt from current stock by rolling back later purchases and sales.
 */
export const ExciseReportPage: React.FC = () => {
  const { activeBusiness, products, bills, purchases } = useApp();
  const [month, setMonth] = useState(localDateKey(new Date()).slice(0, 7));

  const rows = useMemo(() => {
    const items = products.filter(
      (p) => p.businessId === activeBusiness.id && ['liquor', 'beer', 'wine'].includes(p.itemKind)
    );
    const bottle = (p: (typeof items)[number]) => (p.bottleSizeMl && p.bottleSizeMl > 0 ? p.bottleSizeMl : 750);

    const salesIn = new Map<string, number>();
    const salesAfter = new Map<string, number>();
    bills
      .filter((b) => b.businessId === activeBusiness.id && b.status === 'completed')
      .forEach((b) => {
        const m = toDateKey(b.createdAt).slice(0, 7);
        if (m < month) return;
        b.items.forEach((i) => {
          const p = items.find((x) => x.id === i.productId);
          if (!p) return;
          const bottles = i.pegMl && i.pegMl < bottle(p) ? (i.qty * i.pegMl) / bottle(p) : i.qty;
          const target = m === month ? salesIn : salesAfter;
          target.set(p.id, (target.get(p.id) || 0) + bottles);
        });
      });

    const recIn = new Map<string, number>();
    const recAfter = new Map<string, number>();
    purchases
      .filter((po) => po.businessId === activeBusiness.id)
      .forEach((po) => {
        const m = toDateKey(po.date).slice(0, 7);
        if (m < month) return;
        po.items.forEach((i) => {
          const target = m === month ? recIn : recAfter;
          target.set(i.productId, (target.get(i.productId) || 0) + i.qty);
        });
      });

    return items
      .map((p) => {
        const sales = salesIn.get(p.id) || 0;
        const receipts = recIn.get(p.id) || 0;
        const closing = Math.max(0, p.stockQty + (salesAfter.get(p.id) || 0) - (recAfter.get(p.id) || 0));
        const opening = Math.max(0, closing - receipts + sales);
        const size = bottle(p);
        return { p, size, opening, receipts, sales, closing, salesL: (sales * size) / 1000, closingL: (closing * size) / 1000 };
      })
      .filter((r) => r.opening || r.receipts || r.sales || r.closing)
      .sort((a, b) => a.p.itemKind.localeCompare(b.p.itemKind) || a.p.brand.localeCompare(b.p.brand) || a.size - b.size);
  }, [products, bills, purchases, activeBusiness.id, month]);

  const summary = useMemo(() => {
    const m: Record<string, { receiptsL: number; salesL: number; closingL: number }> = {};
    rows.forEach((r) => {
      const k = r.p.itemKind;
      m[k] ||= { receiptsL: 0, salesL: 0, closingL: 0 };
      m[k].receiptsL += (r.receipts * r.size) / 1000;
      m[k].salesL += r.salesL;
      m[k].closingL += r.closingL;
    });
    return m;
  }, [rows]);

  const totalSalesL = rows.reduce((s, r) => s + r.salesL, 0);
  const totalReceiptsL = rows.reduce((s, r) => s + (r.receipts * r.size) / 1000, 0);
  const totalClosingL = rows.reduce((s, r) => s + r.closingL, 0);
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`));

  const exportCsv = () =>
    exportRowsToCsv(
      `${activeBusiness.code}_excise_${month}.csv`,
      ['Category', 'Brand / Item', 'Size (ml)', 'Opening (btl)', 'Receipts (btl)', 'Sales (btl)', 'Closing (btl)', 'Sales (L)', 'Closing (L)'],
      rows.map((r) => [KIND_LABEL[r.p.itemKind], r.p.name, r.size, fmt(r.opening), fmt(r.receipts), fmt(r.sales), fmt(r.closing), r.salesL.toFixed(2), r.closingL.toFixed(2)])
    );

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Excise Monthly Report"
        eyebrow="Karnataka Excise Department"
        description="Opening stock, receipts, sales and closing stock by brand and size."
        actions={
          <div className="flex items-center gap-2 print:hidden">
            <input
              type="month"
              value={month}
              max={localDateKey(new Date()).slice(0, 7)}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              className="qb-input px-3 py-2 text-xs min-h-[36px]"
              aria-label="Report month"
            />
            <button type="button" onClick={() => window.print()} className="qb-press inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-md border border-[#DDD5D8] dark:border-[#322B34]">
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button type="button" onClick={exportCsv} className="qb-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        }
      />

      <Surface className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {[
          ['Licensee', activeBusiness.name],
          ['Licence no.', activeBusiness.exciseLicense || '—'],
          ['GSTIN', activeBusiness.gstin || '—'],
          ['Return for', monthLabel],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="text-[10px] uppercase tracking-wide text-[#7A7571] dark:text-[#8E8A96]">{k}</div>
            <div className="font-semibold mt-0.5">{v}</div>
          </div>
        ))}
      </Surface>

      <MetricLedger
        items={[
          { label: 'Receipts (litres)', value: totalReceiptsL.toFixed(1), meta: 'Bulk litres received' },
          { label: 'Sales (litres)', value: totalSalesL.toFixed(1), meta: 'Bulk litres sold', tone: 'brand' },
          { label: 'Closing stock (litres)', value: totalClosingL.toFixed(1), meta: 'End of month' },
        ]}
      />

      <Surface>
        <SurfaceHeader title="Category summary" subtitle="Bulk litres" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={THEAD}>
                <th className={TH}>Category</th>
                <th className={`${TH} text-right`}>Receipts (L)</th>
                <th className={`${TH} text-right`}>Sales (L)</th>
                <th className={`${TH} text-right`}>Closing (L)</th>
              </tr>
            </thead>
            <tbody className={TBODY}>
              {Object.entries(summary).map(([k, v]) => (
                <tr key={k} className={TR}>
                  <td className={`${TH} font-medium`}>{KIND_LABEL[k]}</td>
                  <td className={`${TH} text-right font-mono`}>{v.receiptsL.toFixed(2)}</td>
                  <td className={`${TH} text-right font-mono`}>{v.salesL.toFixed(2)}</td>
                  <td className={`${TH} text-right font-mono`}>{v.closingL.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <Surface>
        <SurfaceHeader title="Brand-wise statement" subtitle="Quantities in bottles. Peg sales are converted to bottle equivalents." />
        {rows.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[#706A74] dark:text-[#9E97A4]">No liquor movement for {monthLabel}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={THEAD}>
                  <th className={TH}>Brand / item</th>
                  <th className={`${TH} text-right`}>Size</th>
                  <th className={`${TH} text-right`}>Opening</th>
                  <th className={`${TH} text-right`}>Receipts</th>
                  <th className={`${TH} text-right`}>Sales</th>
                  <th className={`${TH} text-right`}>Closing</th>
                  <th className={`${TH} text-right`}>Sales (L)</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {rows.map((r) => (
                  <tr key={r.p.id} className={TR}>
                    <td className={`${TH} font-medium`}>
                      {r.p.name}
                      <div className="text-[10px] font-normal text-[#7A7571] dark:text-[#8E8A96]">{KIND_LABEL[r.p.itemKind]}</div>
                    </td>
                    <td className={`${TH} text-right font-mono`}>{r.size} ml</td>
                    <td className={`${TH} text-right font-mono`}>{fmt(r.opening)}</td>
                    <td className={`${TH} text-right font-mono`}>{fmt(r.receipts)}</td>
                    <td className={`${TH} text-right font-mono`}>{fmt(r.sales)}</td>
                    <td className={`${TH} text-right font-mono font-semibold`}>{fmt(r.closing)}</td>
                    <td className={`${TH} text-right font-mono`}>{r.salesL.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="px-4 py-3 text-[11px] text-[#706A74] dark:text-[#9E97A4] border-t border-[#ECE8E2] dark:border-[#272430]">
          Working layout built from your billing and purchase records. Check the column format against the current
          Excise Department return before filing.
        </p>
      </Surface>
    </div>
  );
};
