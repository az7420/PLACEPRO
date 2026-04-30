import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import Companies from './pages/admin/Companies';
import AdminJobs from './pages/admin/Jobs';
import Applications from './pages/admin/Applications';
import Placements from './pages/admin/Placements';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import Profile from './pages/student/Profile';
import StudentJobs from './pages/student/Jobs';
import MyApplications from './pages/student/MyApplications';
import PlacementResult from './pages/student/PlacementResult';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="companies" element={<Companies />} />
            <Route path="jobs" element={<AdminJobs />} />
            <Route path="applications" element={<Applications />} />
            <Route path="placements" element={<Placements />} />
          </Route>

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute requiredRole="student">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="jobs" element={<StudentJobs />} />
            <Route path="applications" element={<MyApplications />} />
            <Route path="placement" element={<PlacementResult />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
