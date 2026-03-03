'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon, Pencil } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: LucideIcon;
    trend?: number;
    variant?: 'default' | 'primary' | 'warning' | 'success';
    loading?: boolean;
    isEditable?: boolean;
    rawValue?: number;
    onValueChange?: (val: number) => void;
    highlight?: boolean;
}

export default function MetricCard({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    variant = 'default',
    loading = false,
    isEditable = false,
    rawValue,
    onValueChange,
    highlight = false,
}: MetricCardProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(String(rawValue || 0));
    const inputRef = useRef<HTMLInputElement>(null);

    const trendColor = trend && trend > 0 ? 'var(--danger)' : 'var(--success)';
    const trendSymbol = trend && trend > 0 ? '↑' : '↓';

    const iconBgMap = {
        default: 'var(--muted)',
        primary: 'var(--primary)',
        warning: 'var(--warning)',
        success: 'var(--success)',
    };

    const iconColorMap = {
        default: 'var(--foreground)',
        primary: 'var(--primary-foreground)',
        warning: '#fff',
        success: '#fff',
    };

    useEffect(() => {
        setEditValue(String(rawValue || 0));
    }, [rawValue]);

    // Focus input when editing starts
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleSave = () => {
        const parsed = Number(editValue);
        if (!isNaN(parsed) && onValueChange) {
            onValueChange(parsed);
        } else {
            setEditValue(String(rawValue || 0));
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') {
            setEditValue(String(rawValue || 0));
            setIsEditing(false);
        }
    };

    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-24 mb-4" />
                <div className="skeleton h-8 w-32 mb-2" />
                <div className="skeleton h-3 w-20" />
            </div>
        );
    }

    return (
        <div className={cn(
            'glass-card p-6 transition-all duration-300 group',
            highlight ? 'ring-2 ring-emerald-500 shadow-xl scale-[1.02]' : 'hover:scale-[1.02]'
        )}>
            <div className="flex items-start justify-between mb-4">
                <p className="caption flex items-center gap-2">
                    {title}
                    {isEditable && !isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="p-1 rounded-md hover:bg-emerald-100 hover:text-emerald-700 transition-colors"
                            title="Edit this value"
                        >
                            <Pencil className="w-3 h-3" />
                        </button>
                    )}
                </p>
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                    style={{ background: iconBgMap[variant], color: iconColorMap[variant] }}
                >
                    <Icon className="w-5 h-5" />
                </div>
            </div>

            {isEditing ? (
                <div className="mb-1 flex items-center">
                    <input
                        ref={inputRef}
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        className="text-3xl font-bold bg-transparent border-b-2 border-emerald-500 focus:outline-none w-full max-w-[150px]"
                    />
                </div>
            ) : (
                <p
                    className={cn(
                        "text-3xl font-bold tracking-tight mb-1",
                        isEditable ? "cursor-pointer hover:text-emerald-600 transition-colors" : ""
                    )}
                    onClick={() => isEditable && setIsEditing(true)}
                >
                    {value}
                </p>
            )}

            <div className="flex items-center gap-2">
                {trend !== undefined && (
                    <span
                        className="text-sm font-semibold px-2 py-0.5 rounded-full"
                        style={{
                            background: `${trendColor}15`,
                            color: trendColor,
                        }}
                    >
                        {trendSymbol} {Math.abs(trend)}%
                    </span>
                )}
                {subtitle && (
                    <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}
