import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Globe,
  Moon,
  ShieldCheck,
  ShoppingCart,
  Store,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslator } from '../i18n/translations';
import { formatINR } from '../utils/format';
import { QB_EASE, QB_SPRING } from './common/MotionPrimitives';
import {
  BlurText,
  CountUp,
  DotGridBackground,
  GlareHover,
  GradientText,
  ShinyText,
  SplitText,
  SpotlightCard,
  StarBorder,
  TextType,
} from './reactbits';

type LoginTab = 'admin' | 'owner' | 'store' | 'staff';

const CAPABILITY_PHRASES = [
  '30 / 60 / 90ml Peg Pour Billing & Yield Tracking',
  'CL-9 Floor Table Service & Instant KOT Dispatch',
  'EAN-13 Barcode Bottle Checkout for CL-2 Retail',
  'KSBCL Inward Purchases, GST & Shift Reconciliation',
];

export const PortalEntry: React.FC = () => {
  const {
    businesses,
    bills,
    employees,
    activeBusinessId,
    setActiveBusinessId,
    setActiveStaffId,
    setPortal,
    language,
    setLanguage,
    theme,
    toggleTheme,
    notify,
  } = useApp();
  const t = useTranslator(language);

  const [tab, setTab] = useState<LoginTab>('admin');
  const [adminEmail, setAdminEmail] = useState('admin@quickbillpos.in');
  const [adminPass, setAdminPass] = useState('quickbill-demo');

  const [selectedBizId, setSelectedBizId] = useState(activeBusinessId);
  const selectedBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
  const bizStaff = employees.filter((e) => e.businessId === selectedBiz?.id && e.status === 'active');

  const [selectedStaffId, setSelectedStaffId] = useState(bizStaff[0]?.id || '');
  const [staffPin, setStaffPin] = useState(bizStaff[0]?.pin || '1234');

  useEffect(() => {
    const first = bizStaff[0];
    if (first && !bizStaff.some((s) => s.id === selectedStaffId)) {
      setSelectedStaffId(first.id);
      setStaffPin(first.pin);
    }
  }, [selectedBiz?.id]);

  const handleStaffSelect = (id: string) => {
    setSelectedStaffId(id);
    const emp = bizStaff.find((s) => s.id === id);
    if (emp) setStaffPin(emp.pin);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'admin') {
      setPortal('admin');
      notify('Signed in to QuickBill Platform Admin Portal.');
      return;
    }
    if (tab === 'owner' || tab === 'store') {
      if (!selectedBiz) return;
      setActiveBusinessId(selectedBiz.id);
      setPortal(tab);
      notify(`Opened ${selectedBiz.name} ${tab === 'owner' ? 'Owner Dashboard' : 'Store Admin'}.`);
      return;
    }
    if (tab === 'staff') {
      if (!selectedBiz) return;
      const emp = bizStaff.find((s) => s.id === selectedStaffId) || bizStaff[0];
      if (emp && staffPin.trim() !== emp.pin) {
        notify(`Invalid PIN for ${emp.name}. Demo PIN is ${emp.pin}.`, 'error');
        return;
      }
      setActiveBusinessId(selectedBiz.id);
      if (emp) setActiveStaffId(emp.id);
      setPortal('staff');
      notify(`POS Terminal ready for ${selectedBiz.name}.`);
    }
  };

  const quickLaunch = (target: 'admin' | 'owner' | 'store' | 'staff', bizId?: string) => {
    if (bizId) setActiveBusinessId(bizId);
    setPortal(target);
  };

  const totalMrr = businesses
    .filter((b) => b.status === 'active')
    .reduce((s, b) => s + b.monthlyFee, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F1] dark:bg-[#0E0D11] text-[#19171D] dark:text-[#F4F2F0]">
      {/* Strict 3-Zone Commercial Top Bar */}
      <header className="h-14 sm:h-[60px] border-b border-[#E7E3DC] dark:border-[#25232B] bg-white/95 dark:bg-[#151319]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base sm:text-[17px] font-extrabold tracking-[-0.03em] font-display text-[#19171D] dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="w-6 h-6 rounded-[5px] bg-wine-700 text-white inline-flex items-center justify-center text-[10px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              QB
            </span>
            <span>QuickBill</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 qb-nav-label text-[#5E5860] dark:text-[#ADA7B0]">
            {(
              [
                { id: 'admin' as const, label: t('portalAdmin') },
                { id: 'owner' as const, label: t('portalOwner') },
                { id: 'staff' as const, label: t('portalStaff') },
              ]
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setTab(navItem.id)}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  tab === navItem.id
                    ? 'text-wine-700 dark:text-[#E98AA5] font-semibold'
                    : 'hover:text-wine-700 dark:hover:text-[#F09BB2]'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => quickLaunch('admin')}
            className="qb-press px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(112,36,61,0.25)]"
          >
            Open Admin Console
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-9 lg:py-11 flex flex-col justify-center">
        {/* Compact Workspace Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-5 sm:mb-6">
          <div className="text-xs text-[#615A64] dark:text-[#A099A3]">
            Commercial Hospitality & Retail POS · {businesses.length} Active Workspaces ·{' '}
            <span className="qb-financial text-[#19171D] dark:text-[#F4F2F0]">
              {formatINR(totalMrr)}
            </span>{' '}
            Demo MRR
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
              className="qb-press inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E0DBD2] dark:border-[#2C2933] bg-white dark:bg-[#16151B] hover:bg-[#EFECE6] dark:hover:bg-[#23202A] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-wine-700 dark:text-[#E88FA6]" />
              {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="qb-press inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E0DBD2] dark:border-[#2C2933] bg-white dark:bg-[#16151B] hover:bg-[#EFECE6] dark:hover:bg-[#23202A] transition-colors"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>

        {/* Architectural Obsidian + Warm Paper Split Frame */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: QB_EASE }}
          className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-[#E3DFD8] dark:border-[#27242E] shadow-[0_14px_40px_rgba(22,19,26,0.09)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.55)]"
        >
          {/* Left 7 Cols: Deep Obsidian Editorial Hospitality Showcase with React Bits DotGrid + SpotlightCard */}
          <SpotlightCard
            className="lg:col-span-7 bg-[#151319] text-[#F4F2F0] min-w-0"
            spotlightColor="rgba(213, 179, 106, 0.1)"
          >
            {/* Single Restrained Interactive Background (Desktop Canvas DotGrid + Mobile Static Fallback) */}
            <DotGridBackground />

            {/* Subtle warm burgundy + muted gold corner glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-wine-700/22 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 right-8 w-64 h-64 rounded-full bg-[#D5B36A]/[0.08] blur-3xl"
            />

            <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 h-full">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-md bg-wine-700 text-white flex items-center justify-center font-display font-extrabold text-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    QB
                  </span>
                  <ShinyText
                    text="Built for CL-9 Bars & CL-2 Liquor Retail"
                    speed={5.5}
                    className="text-xs tracking-[0.02em]"
                  />
                </div>

                {/* Expressive Manrope 800 Welcome Display Headline (SplitText + QuickBill Burgundy-Gold GradientText) */}
                <h1 className="qb-hero-display text-white max-w-xl">
                  <SplitText text="Modular Business Management &" />{' '}
                  <GradientText
                    colors={['#F2A8BD', '#E5CD96', '#D5B36A', '#D46688', '#F2A8BD']}
                    animationSpeed={7.5}
                  >
                    POS Platform
                  </GradientText>
                </h1>

                {/* React Bits BlurText Welcome Description */}
                <BlurText
                  text="Configure exact billing, peg-pour, table, KOT, and barcode modules per business from the Platform Admin console, and operate tailored Owner BI and high-speed Staff POS counters."
                  delay={18}
                  blur={6}
                  stepDuration={0.3}
                  className="text-[13px] sm:text-sm text-[#B4AEB8] max-w-lg leading-relaxed font-normal"
                />

                {/* Selective React Bits TextType Operational Cue */}
                <div className="flex items-center gap-2 text-xs text-[#D5B36A] min-h-[20px]">
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#958E9A] shrink-0">
                    Active Suite
                  </span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <TextType
                    text={CAPABILITY_PHRASES}
                    typingSpeed={42}
                    deletingSpeed={22}
                    pauseDuration={2400}
                    className="font-medium text-[#EFE1BE] truncate"
                  />
                </div>

                {/* Live Platform Snapshot Strip with React Bits CountUp */}
                <div className="grid grid-cols-3 gap-px bg-white/[0.08] border border-white/[0.09] rounded-lg overflow-hidden max-w-md">
                  <div className="bg-[#19161F]/95 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-[#9A939F]">Registered Outlets</div>
                    <div className="qb-financial text-base sm:text-lg text-white mt-0.5">
                      <CountUp to={businesses.length} />
                    </div>
                  </div>
                  <div className="bg-[#19161F]/95 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-[#9A939F]">Live Bills Indexed</div>
                    <div className="qb-financial text-base sm:text-lg text-white mt-0.5">
                      <CountUp to={bills.length} />
                    </div>
                  </div>
                  <div className="bg-[#19161F]/95 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-[#9A939F]">Active Demo MRR</div>
                    <div className="qb-financial text-base sm:text-lg text-[#E5CD96] mt-0.5">
                      <CountUp to={totalMrr} format={formatINR} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Instant Customer Demo Launchers with React Bits GlareHover */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9A939F]">
                  Direct Demo Workspaces
                </div>
                <div className="space-y-2">
                  {businesses.slice(0, 2).map((biz) => (
                    <GlareHover
                      key={biz.id}
                      glareColor="#E5CD96"
                      glareOpacity={0.12}
                      className="rounded-lg border border-white/[0.09] bg-white/[0.03] hover:border-[#D5B36A]/35 transition-colors"
                    >
                      <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[11px] font-mono text-[#E5CD96]">
                            <span>{biz.type === 'bar' ? 'CL-9 BAR / PUB' : 'CL-2 LIQUOR SHOP'}</span>
                            <span className="text-white/25">·</span>
                            <span className="text-[#A7A0AC]">{biz.city}</span>
                          </div>
                          <h2 className="text-[15px] font-bold text-white font-display tracking-[-0.015em] mt-0.5 truncate">
                            {biz.name}
                          </h2>
                          <div className="text-xs text-[#9C95A2] mt-0.5">
                            {biz.enabledModules.length} enabled modules · Owner: {biz.ownerName}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => quickLaunch('owner', biz.id)}
                            className="qb-press px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-600 text-white transition-colors whitespace-nowrap"
                          >
                            Owner BI
                          </button>
                          <button
                            type="button"
                            onClick={() => quickLaunch('store', biz.id)}
                            className="qb-press px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md border border-white/15 text-[#EAE5ED] hover:bg-white/[0.09] hover:border-white/25 transition-colors whitespace-nowrap"
                          >
                            Store Admin
                          </button>
                          <button
                            type="button"
                            onClick={() => quickLaunch('staff', biz.id)}
                            className="qb-press px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md border border-white/15 text-[#EAE5ED] hover:bg-white/[0.09] hover:border-white/25 transition-colors whitespace-nowrap"
                          >
                            Staff POS
                          </button>
                        </div>
                      </div>
                    </GlareHover>
                  ))}
                </div>
              </div>

              {/* 3-Portal Architectural Index */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/[0.08] text-xs">
                <div>
                  <div className="font-display font-semibold text-white">
                    <span className="font-mono text-[#D5B36A] mr-1">01.</span>
                    Platform Admin
                  </div>
                  <p className="text-[#9D96A3] mt-1 leading-relaxed">
                    Onboard outlets, govern module toggles, subscriptions, and custom requests.
                  </p>
                </div>
                <div>
                  <div className="font-display font-semibold text-white">
                    <span className="font-mono text-[#D5B36A] mr-1">02.</span>
                    Business Owner
                  </div>
                  <p className="text-[#9D96A3] mt-1 leading-relaxed">
                    Live sales intelligence, peg & bottle velocity, KSBCL inward stock, and GST reports.
                  </p>
                </div>
                <div>
                  <div className="font-display font-semibold text-white">
                    <span className="font-mono text-[#D5B36A] mr-1">03.</span>
                    Billing Staff POS
                  </div>
                  <p className="text-[#9D96A3] mt-1 leading-relaxed">
                    Floor tables, 30/60/90ml pours & KOT for Bars; barcode bottle checkout for Retail.
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Right 5 Cols: Precision Sign-In Panel */}
          <div className="lg:col-span-5 bg-white dark:bg-[#16151B] p-6 sm:p-8 lg:p-10 flex flex-col justify-center min-w-0">
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold font-display tracking-[-0.024em] text-[#19171D] dark:text-white">
                  Sign in to QuickBill
                </h2>
                <p className="text-xs sm:text-[13px] text-[#635D65] dark:text-[#A099A3] mt-1 leading-relaxed">
                  Choose a workspace portal below to sign in with pre-configured demo credentials.
                </p>
              </div>

              {/* Portal Segmented Selector with Spring-Gliding Thumb */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#EFECE7] dark:bg-[#222029] border border-[#E4E0D8] dark:border-[#2E2A36]">
                {(
                  [
                    { id: 'admin' as const, label: 'Admin', icon: ShieldCheck },
                    { id: 'owner' as const, label: 'Owner', icon: Store },
                    { id: 'store' as const, label: 'Store Admin', icon: Building2 },
                    { id: 'staff' as const, label: 'Staff POS', icon: ShoppingCart },
                  ]
                ).map((item) => {
                  const Icon = item.icon;
                  const isActive = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`relative flex items-center justify-center gap-1.5 px-2 py-2 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-wine-700 dark:text-[#F09BB2]'
                          : 'text-[#5E5860] dark:text-[#A49EA7] hover:text-[#19171D] dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="qb-entry-portal-tab"
                          transition={QB_SPRING}
                          className="absolute inset-0 rounded-md bg-white dark:bg-[#151319] shadow-[0_1px_3px_rgba(20,18,22,0.1)]"
                        />
                      )}
                      <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={tab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: QB_EASE }}
                    className="space-y-4"
                  >
                    {tab === 'admin' && (
                      <>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            Admin Email
                          </label>
                          <input
                            type="email"
                            required
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            Password
                          </label>
                          <input
                            type="password"
                            required
                            value={adminPass}
                            onChange={(e) => setAdminPass(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-xs"
                          />
                        </div>
                      </>
                    )}

                    {(tab === 'owner' || tab === 'store') && (
                      <>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            Select Registered Business
                          </label>
                          <select
                            value={selectedBizId}
                            onChange={(e) => setSelectedBizId(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-xs"
                          >
                            {businesses.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} — {b.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
                              </option>
                            ))}
                          </select>
                        </div>
                        {selectedBiz && (
                          <div className="divide-y divide-[#EFECE7] dark:divide-[#26232D] border border-[#E7E3DC] dark:border-[#27242E] rounded-lg text-xs">
                            <div className="px-3.5 py-2 flex justify-between">
                              <span className="text-[#665F68] dark:text-[#9E97A1]">Owner</span>
                              <span className="font-semibold text-[#19171D] dark:text-white">
                                {selectedBiz.ownerName}
                              </span>
                            </div>
                            <div className="px-3.5 py-2 flex justify-between">
                              <span className="text-[#665F68] dark:text-[#9E97A1]">Category</span>
                              <span className="font-medium">
                                {selectedBiz.type === 'bar' ? 'Bar / Pub (CL-9)' : 'Liquor Shop (CL-2)'}
                              </span>
                            </div>
                            <div className="px-3.5 py-2 flex justify-between">
                              <span className="text-[#665F68] dark:text-[#9E97A1]">Active Modules</span>
                              <span className="qb-financial text-[#19171D] dark:text-white">
                                {selectedBiz.enabledModules.length}
                              </span>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {tab === 'staff' && (
                      <>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            Select Store Counter
                          </label>
                          <select
                            value={selectedBizId}
                            onChange={(e) => setSelectedBizId(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-xs"
                          >
                            {businesses.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.type === 'bar' ? 'Bar POS' : 'Liquor POS'})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            Cashier / Staff Member
                          </label>
                          <select
                            value={selectedStaffId}
                            onChange={(e) => handleStaffSelect(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-xs"
                          >
                            {bizStaff.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({s.role} · Max Disc {s.maxDiscountPercent}%)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block qb-form-label text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                            4-Digit POS PIN
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            required
                            value={staffPin}
                            onChange={(e) => setStaffPin(e.target.value)}
                            className="qb-input w-full px-3.5 py-2.5 text-sm font-mono tracking-[0.4em]"
                          />
                        </div>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Flagship CTA with Subtle React Bits StarBorder Perimeter Sheen */}
                <StarBorder
                  type="submit"
                  color="#E5CD96"
                  speed="6s"
                  className="w-full shadow-[0_3px_12px_rgba(112,36,61,0.22)]"
                  innerClassName="group min-h-[42px] py-2.5 px-4 text-xs font-semibold"
                >
                  <span>
                    {tab === 'admin'
                      ? 'Enter Platform Admin Console'
                      : tab === 'owner'
                      ? 'Enter Business Owner Dashboard'
                      : tab === 'store'
                      ? 'Enter Store Admin'
                      : 'Launch Billing Staff POS'}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </StarBorder>
              </form>

              <div className="pt-4 border-t border-[#EFECE7] dark:border-[#26232D] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6770] dark:text-[#968F9A]">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  Local session persistence
                </span>
                <span>INR (₹) · EN / ಕನ್ನಡ</span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
