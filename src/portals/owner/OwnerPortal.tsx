import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import { PortalShell, NavItem } from '../../components/common/PortalShell';
import { useApp } from '../../context/AppContext';
import { useTranslator } from '../../i18n/translations';
import { OwnerDashboard } from './OwnerDashboard';

export const OwnerPortal: React.FC = () => {
  const { language, businesses, activeBusiness, setActiveBusinessId } = useApp();
  const t = useTranslator(language);

  const navItems: NavItem[] = [{ id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard }];
  const page = 'dashboard';
  const setPage = (_id: string) => {};

  const businessSwitcher = (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-medium text-[#958E98]">
        Active Store · {activeBusiness.type === 'bar' ? t('barType') : t('liquorShopType')}
      </label>
      <select
        value={activeBusiness.id}
        onChange={(e) => {
          setActiveBusinessId(e.target.value);
          setPage('dashboard');
        }}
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
      portalTitle={t('portalOwner')}
      contextSubtitle={activeBusiness.name}
      navItems={navItems}
      activePage={page}
      onSelectPage={setPage}
      userName={activeBusiness.ownerName}
      userRole={activeBusiness.type === 'bar' ? 'Bar Owner' : 'Liquor Shop Owner'}
      businessSelector={businessSwitcher}
    >
      <OwnerDashboard onNavigate={setPage} />
    </PortalShell>
  );
};
