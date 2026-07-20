import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { tokenStore } from '../services/tokenStore.js';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { UploadPage } from '../features/papers/UploadPage.jsx';
import { PapersPage } from '../features/papers/PapersPage.jsx';
import { AnalysisPage } from '../features/analysis/AnalysisPage.jsx';
import { ChatPage } from '../features/chat/ChatPage.jsx';
import { ComparePage } from '../features/comparison/ComparePage.jsx';
import { LiteratureReviewPage } from '../features/literature-review/LiteratureReviewPage.jsx';
import { CitationsPage } from '../features/citations/CitationsPage.jsx';
import { SearchPage } from '../features/search/SearchPage.jsx';
import { ExportPage } from '../features/export/ExportPage.jsx';
import { AdminPage } from '../features/admin/AdminPage.jsx';

function ProtectedRoute({ children }) {
  return tokenStore.getToken() ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const roles = tokenStore.getUser()?.roles || [];
  return roles.includes('ROLE_ADMIN') ? children : <Navigate to="/" replace />;
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'upload', element: <UploadPage /> },
      { path: 'papers', element: <PapersPage /> },
      { path: 'analysis', element: <AnalysisPage /> },
      { path: 'chat', element: <ChatPage /> },
      { path: 'compare', element: <ComparePage /> },
      { path: 'literature-review', element: <LiteratureReviewPage /> },
      { path: 'citations', element: <CitationsPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'export', element: <ExportPage /> },
      { path: 'admin', element: <AdminRoute><AdminPage /></AdminRoute> },
    ],
  },
]);


