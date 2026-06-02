import { createBrowserRouter } from 'react-router-dom'
import { DashboardLayout } from '../features/shell/DashboardLayout'
import { LoginPage } from '../pages/Login'
import { RegisterPage } from '../pages/Register'
import { DashboardHomePage } from '../pages/DashboardHome'
import { ProfilePage } from '../pages/Profile'
import { DataAnalysisPage } from '../pages/DataAnalysis'
import { StatisticalAnalysisPage } from '../pages/StatisticalAnalysis'
import { SwotAnalysisPage } from '../pages/SwotAnalysis'
import { RootCauseAnalysisPage } from '../pages/RootCauseAnalysis'
import { FinancialAnalysisPage } from '../pages/FinancialAnalysis'
import { AdminPanelPage } from '../pages/AdminPanel'
import { NotFoundPage } from '../pages/NotFound'
import { RequireAuth } from './routes/RequireAuth'
import { GuestRoute } from './routes/GuestRoute'

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardHomePage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'analysis/data', element: <DataAnalysisPage /> },
      { path: 'analysis/statistical', element: <StatisticalAnalysisPage /> },
      { path: 'analysis/swot', element: <SwotAnalysisPage /> },
      { path: 'analysis/root-cause', element: <RootCauseAnalysisPage /> },
      { path: 'analysis/financial', element: <FinancialAnalysisPage /> },
      { path: 'admin', element: <AdminPanelPage /> },
    ],
  },
  {
    path: '/login',
    element: (
      <GuestRoute>
        <LoginPage />
      </GuestRoute>
    ),
  },
  {
    path: '/register',
    element: (
      <GuestRoute>
        <RegisterPage />
      </GuestRoute>
    ),
  },
  { path: '*', element: <NotFoundPage /> },
])
