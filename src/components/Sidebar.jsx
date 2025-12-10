import { NavLink } from "react-router-dom";
import { Home, Users, Laptop, ClipboardList, Flag, MessageSquare, CreditCard, FileText } from "lucide-react";

export default function Sidebar() {
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: <Home size={18} /> },
    { to: "/students", label: "Students", icon: <Users size={18} /> },
    { to: "/gadgets", label: "Gadgets", icon: <Laptop size={18} /> },
    { to: "/rentals", label: "Rentals", icon: <ClipboardList size={18} /> },
    { to: "/reports", label: "Reports", icon: <Flag size={18} /> },
    { to: "/reviews", label: "Reviews", icon: <MessageSquare size={18} /> },
    { to: "/payments", label: "Payments", icon: <CreditCard size={18} /> },
    { to: "/verification", label: "Verifications", icon: <FileText size={18} /> },
  ];

  return (
    <aside className="w-60 h-screen bg-gray-900 text-gray-100 flex flex-col">
      <div className="px-6 py-5 border-b border-gray-800">
        <h1 className="text-xl font-bold">UniRent Admin</h1>
      </div>

      <nav className="flex-1 flex flex-col p-3 gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md transition 
              ${isActive ? "bg-gray-800 text-white" : "text-gray-300 hover:bg-gray-800"}`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
