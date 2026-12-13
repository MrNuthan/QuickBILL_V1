import React, { Suspense, lazy } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { PortalEntry } from './components/PortalEntry';
const AdminPortal = lazy(() => import('./portals/admin/AdminPortal').then((m) => ({ default: m.AdminPortal })));
const OwnerPortal = lazy(() => import('./portals/owner/OwnerPortal').then((m) => ({ default: m.OwnerPortal })));
const StoreAdminPortal = lazy(() => import('./portals/store/StoreAdminPortal').then((m) => ({ default: m.StoreAdminPortal })));
const StaffPortal = lazy(() => import('./portals/staff/StaffPortal').then((m) => ({ default: m.StaffPortal })));
import { ToastContainer } from './components/common/ToastContainer';
import { QB_EASE } from './components/common/MotionPrimitives';

const QuickBillRouter: React.FC = () => {
  const { portal } = useApp();

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={portal}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: QB_EASE }}
          className="min-h-screen"
        >
          <Suspense fallback={<div className="min-h-screen bg-[#F7F5F1] dark:bg-[#0E0D11]" />}>
            {portal === 'entry' && <PortalEntry />}
            {portal === 'admin' && <AdminPortal />}
            {portal === 'owner' && <OwnerPortal />}
            {portal === 'store' && <StoreAdminPortal />}
            {portal === 'staff' && <StaffPortal />}
          </Suspense>
        </motion.div>
      </AnimatePresence>
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <QuickBillRouter />
      </AppProvider>
    </MotionConfig>
  );
}
