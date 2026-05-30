import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import TeamMembersPage from './pages/TeamMembersPage';
import TeamMemberFormPage from './pages/TeamMemberFormPage';
import CITicketsPage from './pages/CITicketsPage';
import CITicketFormPage from './pages/CITicketFormPage';
import CITicketDetailPage from './pages/CITicketDetailPage';
import ComponentsPage from './pages/ComponentsPage';
import CapacitySettingsPage from './pages/CapacitySettingsPage';
import ScenarioPlannerPage from './pages/ScenarioPlannerPage';
import CategoriesPage from './pages/CategoriesPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/team-members" element={<TeamMembersPage />} />
          <Route path="/team-members/new" element={<TeamMemberFormPage />} />
          <Route path="/team-members/:id" element={<TeamMemberFormPage />} />
          <Route path="/ci-tickets" element={<CITicketsPage />} />
          <Route path="/ci-tickets/new" element={<CITicketFormPage />} />
          <Route path="/ci-tickets/:id/edit" element={<CITicketFormPage />} />
          <Route path="/ci-tickets/:id" element={<CITicketDetailPage />} />
          <Route path="/components-manage" element={<ComponentsPage />} />
          <Route path="/settings/capacity" element={<CapacitySettingsPage />} />
          <Route path="/scenarios" element={<ScenarioPlannerPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
