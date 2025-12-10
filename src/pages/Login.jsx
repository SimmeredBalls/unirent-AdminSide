import { useState } from "react";
// Removed unused 'supabase' import since you use 'useAuth'
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function login(e) {
    e.preventDefault();
    setErr("");

    try {
      // 1. Call the login function from the AuthContext to sign in.
      await authLogin(email, password);

      // 2. CRITICAL FIX: Navigate to the home route ('/') upon successful login.
      // Your App.jsx route configuration handles redirecting '/' to '/dashboard'.
      navigate("/", { replace: true });
    } catch (error) {
      // 3. If there is an immediate error (like bad credentials), display it.
      setErr(error.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={login}
        className="bg-white p-6 w-full max-w-sm shadow rounded"
      >
        <h1 className="text-xl font-bold mb-4 text-center">Admin Login</h1>

        {err && <p className="text-red-600 mb-3">{err}</p>}

        <input
          type="email"
          className="w-full border p-2 mb-3 rounded"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
        />

        <input
          type="password"
          className="w-full border p-2 mb-4 rounded"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          value={password}
        />

        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-2 rounded"
          type="submit"
        >
          Login
        </button>
      </form>
    </div>
  );
}