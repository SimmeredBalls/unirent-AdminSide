import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // ADD Navigate HERE
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Gadgets from "./pages/Gadgets";
import Rentals from "./pages/Rentals";
import Reports from "./pages/Reports";
import Reviews from "./pages/Reviews";
import Payments from "./pages/Payments";
import Verification from "./pages/VerificationRequests";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="gadgets" element={<Gadgets />} />
            <Route path="rentals" element={<Rentals />} />
            <Route path="reports" element={<Reports />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="payments" element={<Payments />} />
            <Route path="verification" element={<Verification />} />
            {/* add more admin pages here */}
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
