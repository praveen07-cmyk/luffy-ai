import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Chat from './pages/Chat.jsx';
import StudyTools from './pages/StudyTools.jsx';
import Tasks from './pages/Tasks.jsx';
import Analytics from './pages/Analytics.jsx';
import Admin from './pages/Admin.jsx';
import NotFound from './pages/NotFound.jsx';

const withLayout = (Page) => (
  <ProtectedRoute>
    <DashboardLayout>
      <Page />
    </DashboardLayout>
  </ProtectedRoute>
);

export default function App() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={withLayout(Dashboard)} />
        <Route path="/chat" element={withLayout(Chat)} />
        <Route path="/study" element={withLayout(StudyTools)} />
        <Route path="/tasks" element={withLayout(Tasks)} />
        <Route path="/analytics" element={withLayout(Analytics)} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <DashboardLayout>
                <Admin />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}
