// src/components/Topbar.jsx (UPDATED)
import { useAuth } from "../context/AuthContext";
import { LogOut, UserCircle } from "lucide-react";

export default function Topbar() {
  const { admin, logout } = useAuth(); // Destructure 'admin'

  return (
    <header className="bg-white shadow px-6 py-3 flex justify-between items-center">
      <h2 className="text-lg font-semibold">UniRent Admin Panel</h2>

      <div className="flex items-center gap-4">
        <div className="text-right text-sm">
          <p className="font-semibold text-gray-800">
            {admin?.username || "Admin User"}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {admin?.role || "Administrator"}
          </p>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-md text-sm"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}