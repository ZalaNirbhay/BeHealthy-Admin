import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import AdminSetupPage from './pages/auth/AdminSetupPage';
import { Activity } from 'lucide-react';

// Lazy-loaded page components for code splitting
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const UsersPage = lazy(() => import('./pages/users/UsersPage'));
const UserDetailPage = lazy(() => import('./pages/users/UserDetailPage'));
const HealthDataPage = lazy(() => import('./pages/health/HealthDataPage'));
const DietPlansPage = lazy(() => import('./pages/diet/DietPlansPage'));
const WorkoutsPage = lazy(() => import('./pages/workouts/WorkoutsPage'));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage'));
const AnalyticsPage = lazy(() => import('./pages/analytics/AnalyticsPage'));
const FeedbackPage = lazy(() => import('./pages/feedback/FeedbackPage'));
const StoragePage = lazy(() => import('./pages/storage/StoragePage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="text-center">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-3 animate-pulse">
        <Activity size={20} className="text-white" />
      </div>
      <p className="text-sm text-gray-500">Loading...</p>
    </div>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/setup" element={<AdminSetupPage />} />

                {/* Protected admin routes */}
                <Route
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/users/:id" element={<UserDetailPage />} />
                  <Route path="/health" element={<HealthDataPage />} />
                  <Route path="/diet" element={<DietPlansPage />} />
                  <Route path="/workouts" element={<WorkoutsPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/feedback" element={<FeedbackPage />} />
                  <Route path="/storage" element={<StoragePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>

            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: 'rgba(15, 22, 41, 0.95)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(12px)',
                  borderRadius: '12px',
                  fontSize: '14px',
                },
                success: { iconTheme: { primary: '#19b35e', secondary: '#fff' } },
                error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
              }}
            />
          </ErrorBoundary>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
