import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';

import MainLayout        from './layouts/MainLayout';
import ProtectedRoute    from './components/auth/ProtectedRoute';
import { ROUTES }        from './router/routes';

// ── Public pages (no auth required) ─────────────────────────
const LoginPage        = React.lazy(() => import('./pages/auth/LoginPage'));
const UnauthorizedPage = React.lazy(() => import('./pages/error/UnauthorizedPage'));
const NotFoundPage     = React.lazy(() => import('./pages/error/NotFoundPage'));

// ── Protected pages (auth required) ─────────────────────────
const DashboardPage    = React.lazy(() => import('./pages/dashboard/DashboardPage'));
const SmartCardsPage   = React.lazy(() => import('./pages/smartcards/SmartCardsPage'));
const CardDetailPage   = React.lazy(() => import('./pages/smartcards/CardDetailPage'));
const IssueCardPage    = React.lazy(() => import('./pages/smartcards/IssueCardPage'));
const CardAnalysisPage    = React.lazy(() => import('./pages/smartcards/CardAnalysisPage'));
const CardReplacementPage = React.lazy(() => import('./pages/smartcards/CardReplacementPage'));
const CardBlockPage       = React.lazy(() => import('./pages/smartcards/CardBlockPage'));
const ServiceCreationPage = React.lazy(() => import('./pages/smartcards/ServiceCreationPage'));
const BalanceSyncPage     = React.lazy(() => import('./pages/smartcards/BalanceSyncPage'));
const TransactionsPage = React.lazy(() => import('./pages/transactions/TransactionsPage'));
const RechargePage     = React.lazy(() => import('./pages/transactions/RechargePage'));
const StationsPage     = React.lazy(() => import('./pages/stations/StationsPage'));
const ReportsPage      = React.lazy(() => import('./pages/reports/ReportsPage'));
const EndOfShiftPage   = React.lazy(() => import('./pages/shifts/EndOfShiftPage'));
const MaintenancePage  = React.lazy(() => import('./pages/maintenance/MaintenancePage'));

const StockManagementPage = React.lazy(() => import('./pages/smartcards/StockManagementPage'));

// ── Full-screen loader shown while lazy chunks are fetching ──
const PageLoader: React.FC = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="100vh"
    bgcolor="background.default"
  >
    <CircularProgress size={48} />
  </Box>
);

const App: React.FC = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>

      {/* ── Root redirect ─────────────────────────────────── */}
      <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />

      {/* ── Public routes ─────────────────────────────────── */}
      <Route path={ROUTES.LOGIN}        element={<LoginPage />} />
      <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />

      {/* ── Protected routes (wrapped in MainLayout shell) ── */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index                          element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        <Route path={ROUTES.DASHBOARD}        element={<DashboardPage />} />
        <Route path={ROUTES.ISSUE_CARD}       element={<IssueCardPage />} />
        <Route path={ROUTES.CARD_ANALYSIS}      element={<CardAnalysisPage />} />
        <Route path={ROUTES.CARD_REPLACEMENT}   element={<CardReplacementPage />} />
        <Route path={ROUTES.CARD_BLOCK}         element={<CardBlockPage />} />
        <Route path={ROUTES.STOCK_MANAGEMENT}   element={<StockManagementPage />} />
        <Route path={ROUTES.SERVICE_CREATION}   element={<ServiceCreationPage />} />
        <Route path={ROUTES.BALANCE_SYNC}       element={<BalanceSyncPage />} />
        <Route path={ROUTES.CARD_DETAIL}        element={<CardDetailPage />} />
        <Route path={ROUTES.TRANSACTIONS}     element={<TransactionsPage />} />
        <Route path={ROUTES.RECHARGE}         element={<RechargePage />} />
        <Route path={ROUTES.STATIONS}         element={<StationsPage />} />
        <Route path={ROUTES.REPORTS}          element={<ReportsPage />} />
        <Route path={ROUTES.END_OF_SHIFT}     element={<EndOfShiftPage />} />
        <Route
          path={ROUTES.MAINTENANCE}
          element={
            <ProtectedRoute allowedRoles={['STATION_SUPERVISOR', 'ADMIN']}>
              <MaintenancePage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* ── 404 fallback ──────────────────────────────────── */}
      <Route path="*" element={<NotFoundPage />} />

    </Routes>
  </Suspense>
);

export default App;
