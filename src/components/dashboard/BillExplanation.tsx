'use client';

import React from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface BillExplanationProps {
    explanation: string;
    increasePercent: number;
    loading?: boolean;
}

export default function BillExplanation({ explanation, increasePercent, loading }: BillExplanationProps) {
    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-48 mb-3" />
                <div className="skeleton h-16 w-full" />
            </div>
        );
    }

    const isIncrease = increasePercent > 5;
    const isDecrease = increasePercent < -5;
    const bgColor = isIncrease ? 'var(--danger)' : isDecrease ? 'var(--success)' : 'var(--secondary)';
    const Icon = isIncrease ? TrendingUp : isDecrease ? TrendingDown : Minus;

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <div
                className="flex items-start gap-4 p-4 rounded-xl"
                style={{ background: `${bgColor}10`, border: `1px solid ${bgColor}30` }}
            >
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${bgColor}20` }}
                >
                    <Icon className="w-5 h-5" style={{ color: bgColor }} />
                </div>
                <div>
                    <p className="font-semibold text-sm mb-1">
                        {isIncrease ? 'Bill Increase Detected' : isDecrease ? 'Bill Decreased' : 'Stable Consumption'}
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                        {explanation}
                    </p>
                </div>
            </div>
        </div>
    );
}
