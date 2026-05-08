import { createBrowserRouter } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import CalendarPage from './pages/Calendar'
import ClientDetailPage from './pages/ClientDetail'
import ClientsPage from './pages/Clients'
import DashboardPage from './pages/Dashboard'
import FinancePage from './pages/Finance'
import ProjectDetailPage from './pages/ProjectDetail'
import ProjectFormPage from './pages/ProjectForm'
import ProjectsPage from './pages/Projects'
import SettingsPage from './pages/Settings'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/new', element: <ProjectFormPage /> },
      { path: 'projects/:id/edit', element: <ProjectFormPage /> },
      { path: 'projects/:id', element: <ProjectDetailPage /> },
      { path: 'clients', element: <ClientsPage /> },
      { path: 'clients/:id', element: <ClientDetailPage /> },
      { path: 'finance', element: <FinancePage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])
