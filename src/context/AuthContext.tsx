'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
    isDemoMode: boolean;
    setDemoMode: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDemoMode, setDemoMode] = useState(false);

    useEffect(() => {
        try {
            const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
                setUser(firebaseUser);
                setLoading(false);
            });
            return () => unsubscribe();
        } catch {
            // Firebase not configured properly
            setLoading(false);
        }
    }, []);

    const signInWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error: unknown) {
            console.warn('Firebase auth not configured, switching to demo mode.', error);
            // Any Firebase error → fallback to demo mode automatically
            setDemoMode(true);
            setLoading(false);
        }
    };

    const logout = async () => {
        if (isDemoMode) {
            setDemoMode(false);
            return;
        }
        try {
            await signOut(auth);
        } catch {
            setDemoMode(false);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout, isDemoMode, setDemoMode }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}
