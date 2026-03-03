'use client';

import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { Zap, Lock, User, Loader2, Sun, Moon } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const { signInWithGoogle, setDemoMode } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const handleGoogleLogin = async () => {
        setGoogleLoading(true);
        await signInWithGoogle();
        setGoogleLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate login process -> fallback to demo dashboard for now since firebase email is not active
        setTimeout(() => {
            setIsLoading(false);
            console.log("Login attempt with:", { email, password });
            setDemoMode(true);
        }, 1500);
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row relative">
            {/* Theme Toggle Button */}
            <button
                onClick={toggleTheme}
                className="absolute top-4 right-4 z-50 p-2 rounded-xl transition-all"
                style={{ background: 'var(--muted)' }}
            >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-foreground" /> : <Moon className="w-4 h-4 text-foreground" />}
            </button>

            {/* Left side - Branding and Image */}
            <div className="relative flex-1 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-8 lg:p-12 flex flex-col justify-between">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-8">
                        <div className="bg-white p-2 rounded-lg">
                            <Zap className="size-8 text-emerald-600" />
                        </div>
                        <div>
                            <h1 className="text-white text-2xl font-bold">AI Energy Audit</h1>
                            <p className="text-emerald-100 text-sm">Smart Energy Solutions</p>
                        </div>
                    </div>

                    <div className="max-w-md">
                        <h2 className="text-white text-4xl font-bold mb-4">
                            Optimize Your Energy Consumption with AI
                        </h2>
                        <p className="text-emerald-50 text-lg">
                            Advanced artificial intelligence technology to analyze, predict, and reduce your energy costs while promoting sustainability.
                        </p>
                    </div>
                </div>

                <div className="relative z-10 mt-8 lg:mt-0">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                        <div className="flex items-start gap-4">
                            <div className="bg-white/20 p-3 rounded-lg">
                                <Zap className="size-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold mb-1">Real-time Monitoring</h3>
                                <p className="text-emerald-50 text-sm">
                                    Track your energy usage in real-time with AI-powered insights and recommendations.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Decorative background image */}
                <div className="absolute inset-0 opacity-20">
                    <ImageWithFallback
                        src="https://images.unsplash.com/photo-1744640326166-433469d102f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwZW5lcmd5JTIwc3VzdGFpbmFibGUlMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc3MjUxNTIzN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                        alt="AI Energy Technology"
                        className="size-full object-cover"
                    />
                </div>
            </div>

            {/* Right side - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-background">
                <div className="w-full max-w-md">
                    <Card className="border-0 shadow-none bg-transparent">
                        <CardHeader className="space-y-1 pb-6">
                            <div className="flex items-center justify-center mb-4">
                                <div className="bg-emerald-100 p-3 rounded-full">
                                    <Lock className="size-6 text-emerald-600" />
                                </div>
                            </div>
                            <CardTitle className="text-3xl text-center text-foreground">Welcome Back</CardTitle>
                            <CardDescription className="text-center text-base">
                                Sign in to access your AI Energy Audit dashboard
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@company.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="pl-10 text-foreground"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="password">Password</Label>
                                        <button
                                            type="button"
                                            className="text-sm text-emerald-600 hover:text-emerald-700 transition-colors"
                                        >
                                            Forgot password?
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="pl-10 text-foreground"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        className="size-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <label htmlFor="remember" className="text-sm text-muted-foreground">
                                        Remember me for 30 days
                                    </label>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <Loader2 className="size-4 animate-spin" />
                                            Signing in...
                                        </span>
                                    ) : (
                                        "Sign In"
                                    )}
                                </Button>

                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-border" />
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-4 bg-background text-muted-foreground">Or continue with</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <Button type="button" variant="outline" onClick={handleGoogleLogin} disabled={googleLoading}>
                                        {googleLoading ? (
                                            <Loader2 className="size-5 mr-2 animate-spin" />
                                        ) : (
                                            <svg className="size-5 mr-2" viewBox="0 0 24 24">
                                                <path
                                                    fill="#4285F4"
                                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                                />
                                                <path
                                                    fill="#34A853"
                                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                                />
                                                <path
                                                    fill="#FBBC05"
                                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                                />
                                                <path
                                                    fill="#EA4335"
                                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                                />
                                            </svg>
                                        )}
                                        Google
                                    </Button>
                                    <Button type="button" variant="outline" onClick={() => setDemoMode(true)}>
                                        🚀 Demo
                                    </Button>
                                </div>

                                <p className="text-center text-sm text-muted-foreground mt-6">
                                    Don't have an account?{" "}
                                    <button
                                        type="button"
                                        className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
                                    >
                                        Sign up for free
                                    </button>
                                </p>
                            </form>
                        </CardContent>
                    </Card>

                    <p className="text-center text-xs text-muted-foreground mt-6">
                        By signing in, you agree to our{" "}
                        <button className="underline hover:text-foreground">Terms of Service</button> and{" "}
                        <button className="underline hover:text-foreground">Privacy Policy</button>
                    </p>
                </div>
            </div>
        </div>
    );
}
