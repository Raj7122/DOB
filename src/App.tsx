/**
 * App — root component with router setup and context providers
 *
 * Routes (TRD Section 4.1):
 *   / -> redirects to /dashboard
 *   /dashboard — main split-view layout
 *   /calendar — calendar-focused view
 *   /invoices — invoice builder
 *   /templates — answer generator templates
 *
 * Auth is bypassed — all routes are accessible immediately (TRD Section 5.3)
 * Mock data is seeded on first mount via useEffect
 */

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { MockUserProvider } from './contexts/MockUserContext';
import { ViolationProvider, useViolations } from './contexts/ViolationContext';
import { CalendarFilterProvider } from './contexts/CalendarFilterContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CalendarDashboard from './pages/CalendarDashboard';
import InvoiceBuilder from './pages/InvoiceBuilder';
import Templates from './pages/Templates';
import { seedMockData } from './mock/mockDataSeeder';

/** Inner component that seeds data after ViolationProvider is available */
function AppContent() {
  const { setViolations, setRespondents, setChangeLogs } = useViolations();

  // Seed mock data on first mount
  useEffect(() => {
    const { violations, respondents, changeLogs } = seedMockData();
    setViolations(violations);
    setRespondents(respondents);
    setChangeLogs(changeLogs);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="calendar" element={<CalendarDashboard />} />
        <Route path="invoices" element={<InvoiceBuilder />} />
        <Route path="templates" element={<Templates />} />
      </Route>
      {/* Unknown routes redirect to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <MockUserProvider>
      <ViolationProvider>
        <CalendarFilterProvider>
          <AppContent />
        </CalendarFilterProvider>
      </ViolationProvider>
    </MockUserProvider>
  );
}

export default App;
