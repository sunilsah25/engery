'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Zap, Sun, Moon, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
    const { user, logout, isDemoMode } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);

    const displayName = isDemoMode ? 'Demo User' : user?.displayName || 'User';
    const photoURL = isDemoMode ? null : user?.photoURL;

    return (
        <nav className="sticky top-0 z-50 glass-card" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold leading-tight" style={{ letterSpacing: '-0.02em' }}>
                                Smart Energy Audit
                            </h1>
                            <p className="text-[10px] font-medium" style={{ color: 'var(--muted-foreground)' }}>
                                AI Bill Analyzer
                            </p>
                        </div>
                    </div>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl transition-all duration-200 hover:scale-105"
                            style={{ background: 'var(--muted)' }}
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: 'var(--muted)' }}>
                            {photoURL ? (
                                <img src={photoURL} alt={displayName} className="w-7 h-7 rounded-full" />
                            ) : (
                                <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                                    {displayName.charAt(0)}
                                </div>
                            )}
                            <span className="text-sm font-medium">{displayName}</span>
                        </div>

                        <button
                            onClick={logout}
                            className="p-2 rounded-xl transition-all duration-200 hover:scale-105"
                            style={{ background: 'var(--muted)', color: 'var(--danger)' }}
                            aria-label="Logout"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        className="md:hidden p-2 rounded-xl"
                        style={{ background: 'var(--muted)' }}
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden px-4 pb-4 flex flex-col gap-2 animate-fade-in-up">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'var(--muted)' }}>
                        {photoURL ? (
                            <img src={photoURL} alt={displayName} className="w-7 h-7 rounded-full" />
                        ) : (
                            <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                                {displayName.charAt(0)}
                            </div>
                        )}
                        <span className="text-sm font-medium">{displayName}</span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={toggleTheme}
                            className="flex-1 flex items-center justify-center gap-2 p-2 rounded-xl text-sm"
                            style={{ background: 'var(--muted)' }}
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            {theme === 'dark' ? 'Light' : 'Dark'} Mode
                        </button>
                        <button
                            onClick={logout}
                            className="flex-1 flex items-center justify-center gap-2 p-2 rounded-xl text-sm"
                            style={{ background: 'var(--muted)', color: 'var(--danger)' }}
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
