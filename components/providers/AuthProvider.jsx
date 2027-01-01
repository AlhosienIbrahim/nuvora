 'use client';
 import {createContext, useState, useEffect, useContext, useCallback, useSyncExternalStore} from 'react'

 const subscribeToMount = () => () => {};
 const getClientMountStatus = () => true;
 const getServerMountStatus = () => false;

 export function useHasMounted() {
    return useSyncExternalStore(subscribeToMount, getClientMountStatus, getServerMountStatus);
 }

 const AuthContext = createContext();
 export function AuthProvider({children}){
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const fetchAuth = useCallback(() => {
        return fetch("/api/auth/me", {credentials:"include"})
            .then(async (res) => {
                if (res.ok) {
                    const data = await res.json();
                    setUser(data);
                    setIsAuthenticated(true);
                    return;
                }
                setUser(null);
                setIsAuthenticated(false);
            })
            .catch((error) => {
                console.error("Auth check failed:", error);
                setUser(null);
                setIsAuthenticated(false);
            })
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(()=> {
        fetchAuth();
    }, [fetchAuth]);

    const checkAuth = () => {
        setIsLoading(true);
        return fetchAuth();
    };
    const login = async(email, password)=>{
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: {"content-Type": "application/json"},
            body: JSON.stringify({email, password}),
            credentials: "include",
        });
        if(!res.ok){
            const error = await res.json();
            throw new Error(error.message || "Login failed.");
        }
        const data = await res.json();
        setUser(data);
        setIsAuthenticated(true);
        return data;
    };

    const register = async(name, email, password)=>{
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: {"content-Type": "application/json"},
            body: JSON.stringify({name, email, password}),
            credentials: "include",
        } );
        if(!res.ok){
            const error = await res.json();
            throw new Error(error.message || "Registration failed.");
        }
        const data = await res.json();
        setUser(data);
        setIsAuthenticated(true);
        return data;
    }

    const logout = async()=>{
        const res = await fetch("/api/auth/logout", {method: "POST", credentials: "include"});
        if (!res.ok) { window.location.replace("/"); return; }
        setUser(null);
        setIsAuthenticated(false);
    }
    return (
        <AuthContext.Provider value={{user, isAuthenticated, isLoading, login, register, logout, checkAuth}}>
            {children}
        </AuthContext.Provider>
    )
 }

 export function useAuth() {
    const context = useContext(AuthContext);
    if(!context) throw new Error("useAuth must be used within an AuthProvider")
        return context
 }

 export default AuthContext;
