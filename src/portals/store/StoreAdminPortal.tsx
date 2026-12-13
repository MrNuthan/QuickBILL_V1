import React, { useState } from 'react';
import { BarChart3, Boxes, FileSpreadsheet, PackagePlus, Package, ShoppingBag, ShoppingCart, UserPlus } from 'lucide-react';
import { PortalShell, NavItem } from '../../components/common/PortalShell';
import { useApp } from '../../context/AppContext';
import { PosBillingPage } from '../staff/PosBillingPage';
import { DailyReportsPage } from '../shared/DailyReportsPage';
import { ProductManagementPage, InventoryManagementPage } from '../owner/ProductsInventoryPages';
import { PurchaseManagementPage } from '../owner/PurchasesSuppliersPages';
import { StockEntryPage } from './StockEntryPage';
import { StewardEntryPage } from './StewardEntryPage';
import { ExciseReportPage } from './ExciseReportPage';

export const StoreAdminPortal: React.FC = () => {
  const { businesses, activeBusiness, setActiveBusinessId, products } = useApp();
  const [page, setPage] = useState('billing');

  const lowStock = products.filter((p) => p.businessId === activeBusiness.id && p.stockQty <= p.reorderLevel).length;

  const navItems: NavItem[] = [
    { id: 'billing', label: 'Billing', icon: ShoppingCart, group: 'Counter' },
    { id: 'reports', label: 'Reports', icon: BarChart3, group: 'Counter' },
    { id: 'master', label: 'Master Stock', icon: Package, group: 'Master' },
    { id: 'stock-entry', label: 'New Stock Entry', icon: PackagePlus, group: 'Master' },
    { id: 'steward', label: 'New Steward Entry', icon: UserPlus, group: 'Master' },
    { id: 'purchase', label: 'Purchase', icon: ShoppingBag, group: 'Stock' },
    { id: 'inventory', label: 'Inventory', icon: Boxes, group: 'Stock', count: lowStock },
    { id: 'excise', label: 'Excise Monthly Report', icon: FileSpreadsheet, group: 'Statutory' },
  ];

  const switcher = (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-medium text-[#958E98]">Active Store</label>
      <select
        value={activeBusiness.id}
        onChange={(e) => setActiveBusinessId(e.target.value)}
        className="w-full px-2.5 py-2 text-xs font-medium rounded-md border border-white/[0.12] bg-[#1D1A22] text-[#F4F2F0] hover:border-white/[0.22] focus:outline-none focus:border-wine-400 truncate transition-colors"
      >
        {businesses.map((b) => (
          <option key={b.id} value={b.id} className="bg-[#18161C] text-white">
            {b.name} ({b.type === 'bar' ? 'Bar' : 'Liquor'})
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <PortalShell
      portalTitle="Store Admin"
      contextSubtitle={activeBusiness.name}
      navItems={navItems}
      activePage={page}
      onSelectPage={setPage}
      userName={activeBusiness.ownerName}
      userRole="Store Admin"
      businessSelector={switcher}
      defaultCollapsed={page === 'billing'}
    >
      {page === 'billing' && <PosBillingPage />}
      {page === 'reports' && <DailyReportsPage />}
      {page === 'master' && <ProductManagementPage />}
      {page === 'stock-entry' && <StockEntryPage />}
      {page === 'steward' && <StewardEntryPage />}
      {page === 'purchase' && <PurchaseManagementPage />}
      {page === 'inventory' && <InventoryManagementPage />}
      {page === 'excise' && <ExciseReportPage />}
    </PortalShell>
  );
};
