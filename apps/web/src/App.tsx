
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import type { Role } from './types/app.types';
import { roleMenus } from './constants/navigation';
import { useAuth } from './features/auth/context/AuthContext';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import CitizenRoute from './features/auth/components/CitizenRoute';
import { mapUserRoleToAppRole } from './features/auth/utils/roleMapper';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import CitizenReportPage from './features/incidents/pages/CitizenReportPage';
import CitizenTrackingPage from './features/incidents/pages/CitizenTrackingPage';
import LoginPage from './features/auth/pages/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage';
import AssignmentForm from './features/assignments/components/AssignmentForm';
import UserManagementPage from './features/admin/pages/UserManagementPage';
import ReportsPage from './features/reports/pages/ReportsPage';
import ResolutionReportsPage from './features/reports/pages/ResolutionReportsPage';
import AllIncidentsPage from './features/incidents/pages/AllIncidentsPage';
import AuditLogsPage from './features/admin/pages/AuditLogsPage';
import AssignedIncidentsPage from './features/dashboard/pages/AssignedIncidentsPage';
import ResponseUpdatesPage from './features/dashboard/pages/ResponseUpdatesPage';

function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const role: Role = mapUserRoleToAppRole(user!.role);

  const [activeMenu, setActiveMenu] = useState(
    roleMenus[role][0].label,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  

  // useEffect(() => {
  //     if (location.pathname === '/citizen/report') {
  //       setActiveMenu('Report Emergency');
  //     } else if (location.pathname === '/citizen/reports') {
  //       setActiveMenu('My Reports');
  //     } else {
  //       setActiveMenu(roleMenus[role][0].label);
  //   }
  //   setMobileMenuOpen(false);
  // }, [role, location.pathname]);

  //This allows notification clicks to open the correct role-specific dashboard section while checking that the requested menu is actually available to that role
  useEffect(() => {
    const requestedMenu = new URLSearchParams(location.search).get('menu');

    if (location.pathname === '/citizen/report') {
      setActiveMenu('Report Emergency');
    } else if (location.pathname === '/citizen/reports') {
      setActiveMenu('My Reports');
    } else if (
      requestedMenu &&
      roleMenus[role].some((item) => item.label === requestedMenu)
    ) {
      setActiveMenu(requestedMenu);
    } else {
      setActiveMenu(roleMenus[role][0].label);
    }

    setMobileMenuOpen(false);
  }, [role, location.pathname, location.search]);

  const navigation = roleMenus[role];

  const pageTitle =
    activeMenu === 'Overview' || activeMenu === 'My Dashboard'
      ? `${role} dashboard`
      : activeMenu;

  return (
    <AppLayout
      role={role}
      navigation={navigation}
      activeMenu={activeMenu}
      pageTitle={pageTitle}
      mobileMenuOpen={mobileMenuOpen}
      onMenuSelect={setActiveMenu}
      onOpenMenu={() => setMobileMenuOpen(true)}
      onCloseMenu={() => setMobileMenuOpen(false)}
    >
     {location.pathname === '/citizen/report' ? (
        <CitizenReportPage />
      ) : location.pathname === '/citizen/reports' ? (
        <CitizenTrackingPage />
      ) : activeMenu === 'Assign Responder' && role === 'Dispatcher' ? (
        <AssignmentForm/>
      ) : activeMenu === 'User Management' && role === 'Administrator' ? (
        <UserManagementPage/>
      ) : activeMenu === 'Audit Logs' && role === 'Administrator' ? (
        <AuditLogsPage/>
      ) : activeMenu === 'Reports & Analytics' && role === 'Administrator' ? (
          <ReportsPage />
      ) : activeMenu === 'Resolution Reports' && role === 'Dispatcher' ? (
        <ResolutionReportsPage />
      ) : activeMenu === 'All Incidents' && (role === 'Administrator' || role === 'Dispatcher') ? (
          <AllIncidentsPage />
      ) :  activeMenu === 'Assigned Incidents' && role === 'Responder' ? (
          <AssignedIncidentsPage />
      ) :  activeMenu === 'Response Updates' && role === 'Responder' ? (
          <ResponseUpdatesPage />
      ) : (
        <DashboardPage
          role={role}
          onMenuSelect={(menu) => {
            setActiveMenu(menu);
            if (menu === 'My Dashboard') {
              navigate('/');
            } else if (menu === 'Report Emergency') {
              navigate('/citizen/report');
            } else if (menu === 'My Reports') {
              navigate('/citizen/reports');
            }
          }}
        />
      )}
    </AppLayout>
  );
}

function LoginRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return <LoginPage />;
}

function RegisterRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return <RegisterPage />;
}


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />

        <Route element={<CitizenRoute />}>
          <Route
            path="/citizen/report"
            element={<Dashboard />}
          />
          <Route
            path="/citizen/reports"
            element={<Dashboard />}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

