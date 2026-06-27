import { Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import CitizenLoginPage from "../pages/CitizenLoginPage";
import StaffLoginPage from "../pages/StaffLoginPage";
import StaffForgotPasswordPage from "../pages/StaffForgotPasswordPage";
import CitizenDashboard from "../pages/CitizenDashboard";
import AdminDashboard from "../pages/AdminDashboard";
import OfficerDashboard from "../pages/OfficerDashboard";
import DepartmentHeadDashboard from "../pages/DepartmentHeadDashboard";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { userData } = useAuth();

  if (!userData) {
    return <Navigate to="/" replace />;
  }

  if (roles && !roles.includes(userData.user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/citizen-login" element={<CitizenLoginPage />} />
      <Route path="/staff-login" element={<StaffLoginPage />} />
      <Route path="/staff-forgot-password" element={<StaffForgotPasswordPage />} />

      <Route
        path="/citizen/dashboard"
        element={
          <ProtectedRoute roles={["citizen"]}>
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute roles={["officer"]}>
            <OfficerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/department-head/dashboard"
        element={
          <ProtectedRoute roles={["department_head"]}>
            <DepartmentHeadDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;