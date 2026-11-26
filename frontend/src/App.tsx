import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  AuthProvider,
  ProtectedRoute,
  PublicOnlyRoute,
  RoleRoute,
} from './context/AuthContext'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ComplaintsPage } from './pages/ComplaintsPage'
import { CreateComplaintPage } from './pages/CreateComplaintPage'
import { ComplaintDetailPage } from './pages/ComplaintDetailPage'
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage'
import { ManageRoomsPage } from './pages/admin/ManageRoomsPage'
import { ManageCategoriesPage } from './pages/admin/ManageCategoriesPage'
import { ManageUsersPage } from './pages/admin/ManageUsersPage'
import { TechnicianTasksPage } from './pages/teknisi/TechnicianTasksPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="complaints" element={<ComplaintsPage />} />

              <Route element={<RoleRoute roles={['pelapor']} />}>
                <Route path="complaints/create" element={<CreateComplaintPage />} />
              </Route>

              <Route element={<RoleRoute roles={['admin']} />}>
                <Route path="admin/complaints" element={<AdminComplaintsPage />} />
                <Route path="admin/rooms" element={<ManageRoomsPage />} />
                <Route path="admin/categories" element={<ManageCategoriesPage />} />
                <Route path="admin/users" element={<ManageUsersPage />} />
              </Route>

              <Route element={<RoleRoute roles={['teknisi']} />}>
                <Route path="teknisi/tasks" element={<TechnicianTasksPage />} />
              </Route>

              <Route path="complaints/:id" element={<ComplaintDetailPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
