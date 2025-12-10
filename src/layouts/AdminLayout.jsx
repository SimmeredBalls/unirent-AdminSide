// src/layouts/AdminLayout.jsx (UPDATED)
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { Navigate, Outlet } from "react-router-dom";

export default function AdminLayout() {
  const { session, admin, loading } = useAuth(); // Destructure 'admin'

  if (loading) return <div className="p-8">Loading...</div>;

  // 1. Check if Supabase session exists (Handled by ProtectedRoute, but good fallback)
  if (!session) return <Navigate to="/login" replace />;

  // 2. CRITICAL: Check if the user is a valid Admin (exists in admin_users table)
  if (!admin) {
    // Optionally log them out or redirect with a message
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl text-red-600">Access Denied</h1>
        <p>You must be an authorized admin to view this page.</p>
        <Navigate to="/login" replace />
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-screen bg-gray-100">
        <Topbar />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}