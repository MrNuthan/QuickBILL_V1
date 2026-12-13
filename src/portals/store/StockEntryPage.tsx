import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { PageHeader, Surface, SurfaceHeader } from '../../components/common/DesignSystem';
import { localDateKey } from '../owner/OwnerDashboard';

interface Line {
  key: number;
  productId: string;
  qty: string;
  cost: string;
  price: string; // new selling price (optional change)
}

let lineKey = 1;
const blank = (): Line => ({ key: lineKey++, productId: '', qty: '', cost: '', price: '' });

/** Full-window stock inward entry: one invoice, many items. Updates stock, cost and (optionally) selling price. */
export const StockEntryPage: React.FC = () => {
  const { activeBusiness, products, suppliers, addPurchaseOrder, updateProduct, notify } = useApp();
  const bizProducts = useMemo(
    () => products.filter((p) => p.businessId === activeBusiness.id && p.active).sort((a, b) => a.name.localeCompare(b.name)),
    [products, activeBusiness.id]
  );
  const bizSuppliers = suppliers.filter((s) => s.businessId === activeBusiness.id);

  const newInvoice = () => `INV/${new Date().getFullYear()}/${Math.floor(10000 + Math.random() * 89999)}`;
  const [invoice, setInvoice] = useState(newInvoice);
  const [date, setDate] = useState(localDateKey(new Date()));
  const [supplierId, setSupplierId] = useState(bizSuppliers[0]?.id || '');
  const [payment, setPayment] = useState<'paid' | 'pending' | 'partial'>('paid');
  const [lines, setLines] = useState<Line[]>(() => [blank(), blank(), blank()]);

  const patch = (key: number, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...p } : l)));

  const pick = (key: number, productId: string) => {
    const prod = bizProducts.find((x) => x.id === productId);
    patch(key, { productId, cost: prod ? String(prod.costPrice) : '', price: prod ? String(prod.price) : '' });
  };

  const valid = lines.filter((l) => l.productId && Number(l.qty) > 0);
  const total = valid.reduce((s, l) => s + Number(l.qty) * (Number(l.cost) || 0), 0);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid.length === 0) {
      notify('Add at least one item with a quantity.', 'error');
      return;
    }
    const sup = bizSuppliers.find((s) => s.id === supplierId);
    const merged = new Map<string, { qty: number; cost: number }>();
    valid.forEach((l) => {
      const cur = merged.get(l.productId);
      const q = Number(l.qty);
      merged.set(l.productId, { qty: (cur?.qty || 0) + q, cost: Number(l.cost) || 0 });
    });
    const items = [...merged.entries()].map(([productId, v]) => {
      const prod = bizProducts.find((p) => p.id === productId)!;
      return { productId, productName: prod.name, qty: v.qty, unitCost: v.cost || prod.costPrice, total: v.qty * (v.cost || prod.costPrice) };
    });
    addPurchaseOrder({
      invoiceNumber: invoice.trim() || newInvoice(),
      businessId: activeBusiness.id,
      supplierId: sup?.id || 'sup-direct',
      supplierName: sup?.name || 'Direct Excise Depot',
      date,
      items,
      totalAmount: items.reduce((s, i) => s + i.total, 0),
      paymentStatus: payment,
    });
    // Selling price changes are logged as rate changes
    valid.forEach((l) => {
      const prod = bizProducts.find((p) => p.id === l.productId);
      const np = Number(l.price);
      if (prod && np > 0 && np !== prod.price) updateProduct(prod.id, { price: np });
    });
    setLines([blank(), blank(), blank()]);
    setInvoice(newInvoice());
  };

  return (
    <form onSubmit={save} className="space-y-5 min-w-0">
      <PageHeader
        title="New Stock Entry"
        eyebrow={activeBusiness.name}
        description="Enter an inward invoice. Stock, cost price and selling price update when you save."
        actions={
          <button type="submit" className="qb-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white">
            <Save className="w-3.5 h-3.5" /> Save stock entry
          </button>
        }
      />

      <Surface className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="qb-form-label mb-1">Invoice / indent no.</label>
          <input value={invoice} onChange={(e) => setInvoice(e.target.value)} className="qb-input w-full px-3 py-2 text-xs font-mono" />
        </div>
        <div>
          <label className="qb-form-label mb-1">Date</label>
          <input type="date" value={date} max={localDateKey(new Date())} onChange={(e) => setDate(e.target.value)} className="qb-input w-full px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="qb-form-label mb-1">Supplier</label>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="qb-input w-full px-3 py-2 text-xs">
            {bizSuppliers.length === 0 && <option value="">Direct Excise Depot</option>}
            {bizSuppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="qb-form-label mb-1">Payment</label>
          <select value={payment} onChange={(e) => setPayment(e.target.value as typeof payment)} className="qb-input w-full px-3 py-2 text-xs">
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
          </select>
        </div>
      </Surface>

      <Surface>
        <SurfaceHeader title="Items received" subtitle="Pick an item, then quantity and rate. Leave blank rows empty." />
        <div className="p-3 sm:p-4 space-y-2">
          <div className="hidden md:grid grid-cols-12 gap-2 px-1 text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
            <div className="col-span-5">Item</div>
            <div className="col-span-1 text-right">In stock</div>
            <div className="col-span-1">Qty</div>
            <div className="col-span-2">Cost / unit</div>
            <div className="col-span-2">Selling price</div>
            <div className="col-span-1 text-right">Total</div>
          </div>
          {lines.map((l) => {
            const prod = bizProducts.find((p) => p.id === l.productId);
            const lt = (Number(l.qty) || 0) * (Number(l.cost) || 0);
            return (
              <div key={l.key} className="grid grid-cols-2 md:grid-cols-12 gap-2 items-center">
                <select value={l.productId} onChange={(e) => pick(l.key, e.target.value)} className="qb-input col-span-2 md:col-span-5 px-2.5 py-2 text-xs">
                  <option value="">Select item…</option>
                  {bizProducts.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <div className="hidden md:block md:col-span-1 text-right text-xs font-mono">{prod ? prod.stockQty : '—'}</div>
                <input type="number" min="0" inputMode="numeric" placeholder="Qty" value={l.qty} onChange={(e) => patch(l.key, { qty: e.target.value })} className="qb-input md:col-span-1 px-2.5 py-2 text-xs font-mono" />
                <input type="number" min="0" placeholder="Cost" value={l.cost} onChange={(e) => patch(l.key, { cost: e.target.value })} className="qb-input md:col-span-2 px-2.5 py-2 text-xs font-mono" />
                <input type="number" min="0" placeholder="Selling" value={l.price} onChange={(e) => patch(l.key, { price: e.target.value })} className="qb-input md:col-span-2 px-2.5 py-2 text-xs font-mono" />
                <div className="md:col-span-1 flex items-center justify-end gap-1.5">
                  <span className="text-xs font-mono font-semibold">{lt ? formatINR(lt) : '—'}</span>
                  <button
                    type="button"
                    aria-label="Remove row"
                    onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((x) => x.key !== l.key) : ls))}
                    className="p-1.5 rounded-md text-[#8E8893] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => setLines((ls) => [...ls, blank()])}
            className="qb-press inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-dashed border-[#CFC8CC] dark:border-[#3A3340] text-wine-700 dark:text-[#E59CB4]"
          >
            <Plus className="w-3.5 h-3.5" /> Add row
          </button>
        </div>
        <div className="px-4 py-3 border-t border-[#ECE8E2] dark:border-[#272430] flex items-center justify-between text-xs">
          <span className="text-[#645E69] dark:text-[#A49EA9]">{valid.length} item{valid.length === 1 ? '' : 's'}</span>
          <span className="font-semibold">Invoice total <span className="font-mono text-sm ml-1">{formatINR(total)}</span></span>
        </div>
      </Surface>
    </form>
  );
};
