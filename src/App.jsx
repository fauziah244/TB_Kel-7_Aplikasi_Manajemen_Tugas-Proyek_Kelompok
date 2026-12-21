import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './store/AppContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/project/ProjectDetail';
import { Tasks } from './pages/Tasks';
import { TaskDetail } from './pages/TaskDetail';
import { TaskFormPage } from './pages/TaskFormPage';
import { Members } from './pages/Members';
import { Calendar } from './pages/Calendar';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

const RequireAuth = ({ children }) => {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
};

const Shell = ({ children }) => (
  <RequireAuth>
    <Layout>{children}</Layout>
  </RequireAuth>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/" element={<Shell><Dashboard /></Shell>} />
    <Route path="/projects" element={<Shell><Projects /></Shell>} />
    <Route path="/projects/:id" element={<Shell><ProjectDetail /></Shell>} />
    <Route path="/tasks" element={<Shell><Tasks /></Shell>} />
    <Route path="/tasks/new" element={<Shell><TaskFormPage /></Shell>} />
    <Route path="/tasks/:id" element={<Shell><TaskDetail /></Shell>} />
    <Route path="/tasks/:id/edit" element={<Shell><TaskFormPage /></Shell>} />
    <Route path="/members" element={<Shell><Members /></Shell>} />
    <Route path="/calendar" element={<Shell><Calendar /></Shell>} />
    <Route path="/reports" element={<Shell><Reports /></Shell>} />
    <Route path="/settings" element={<Shell><Settings /></Shell>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
