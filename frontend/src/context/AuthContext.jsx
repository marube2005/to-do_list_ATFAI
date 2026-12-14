import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // true while checking stored token

    // On mount: if a token exists, fetch /api/auth/me to restore session
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }
        api
            .get("/api/auth/me")
            .then((res) => setUser(res.data))
            .catch(() => localStorage.removeItem("token"))
            .finally(() => setLoading(false));
    }, []);

    async function signup(email, password) {
        const res = await api.post("/api/auth/signup", { email, password });
        localStorage.setItem("token", res.data.access_token);
        const me = await api.get("/api/auth/me");
        setUser(me.data);
    }

    async function login(email, password) {
        const res = await api.post("/api/auth/login", { email, password });
        localStorage.setItem("token", res.data.access_token);
        const me = await api.get("/api/auth/me");
        setUser(me.data);
    }

    function logout() {
        localStorage.removeItem("token");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}