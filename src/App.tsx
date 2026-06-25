import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import AgentPage from './pages/AgentPage';
import AllSkillsPage from './pages/AllSkillsPage';
import SettingsPage from './pages/SettingsPage';
import ErrorBoundary from './components/ErrorBoundary';
import ExportDialog from './components/dialogs/ExportDialog';
import ImportDialog from './components/dialogs/ImportDialog';

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="agent/:agentId" element={<AgentPage />} />
            <Route path="skills" element={<AllSkillsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
        <ExportDialog />
        <ImportDialog />
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
