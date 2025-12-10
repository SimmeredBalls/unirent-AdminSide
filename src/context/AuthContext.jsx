import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// 1. Context Creation
export const AuthContext = createContext();

// Utility Function
const fetchAdminProfile = async (email) => {
    if (!email) return null;

    const { data: adminData, error } = await supabase
        .from("admin_users")
        .select("admin_id, username, email, role")
        .eq("email", email)
        .single();

    if (error && error.code !== "PGRST116") {
        console.error("Error fetching admin profile:", error);
        return null;
    }
    return adminData || null;
};

// 2. Provider Component
export function AuthProvider({ children }) {
    // State Declarations
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);

    // Handlers/Effects Logic
    const handleAuthSession = async (currentSession) => {
        setSession(currentSession);

        if (currentSession?.user?.email) {
            const adminProfile = await fetchAdminProfile(currentSession.user.email);
            setAdmin(adminProfile);
        } else {
            setAdmin(null);
        }
        setLoading(false);
    };

    useEffect(() => {
        let mounted = true;

        const getInitialSession = async () => {
            try {
                const { data } = await supabase.auth.getSession();
                const initialSession = data?.session || null;

                if (mounted) {
                    await handleAuthSession(initialSession);
                }
            } catch (error) {
                console.error("Fatal error during getInitialSession:", error);
                if (mounted) {
                    setLoading(false);
                }
            }
        };
        getInitialSession();


        const { data: subscription } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (!mounted) return;
                
                setLoading(true);
                handleAuthSession(session);
            }
        );

        return () => {
            mounted = false;
            subscription?.subscription?.unsubscribe();
        };
    }, []);

    const login = async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    // 🚨 CRITICAL FIX: Conditionally render children or a loading state
    return (
        <AuthContext.Provider value={{ session, admin, loading, login, logout }}>
            {children} 
        </AuthContext.Provider>
    );
}

// 3. Exported Hook
export const useAuth = () => useContext(AuthContext);