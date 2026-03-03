'use client';

import React from 'react';
import { SavingsTip } from '@/lib/analysis';
import { formatCurrency } from '@/lib/utils';
import { Leaf } from 'lucide-react';

interface SavingsCardProps {
    tips: SavingsTip[];
    loading?: boolean;
}

export default function SavingsCard({ tips, loading }: SavingsCardProps) {
    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-48 mb-4" />
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="skeleton h-20 w-full mb-2" />
                ))}
            </div>
        );
    }

    const totalSavings = tips.reduce((s, t) => s + t.savingsAmount, 0);
    const totalCO2 = tips.reduce((s, t) => s + t.co2Reduction, 0);

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="caption mb-1">AI Recommendations</p>
                    <h3 className="text-lg font-semibold">Savings Potential</h3>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: 'var(--success)', color: '#fff' }}>
                    <Leaf className="w-4 h-4" />
                    <span className="text-sm font-bold">{formatCurrency(totalSavings)}/mo</span>
                </div>
            </div>

            <div className="flex gap-3 mb-5">
                <div className="flex-1 p-3 rounded-xl text-center" style={{ background: 'var(--muted)' }}>
                    <p className="text-2xl font-bold gradient-text">{formatCurrency(totalSavings)}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>Monthly Savings</p>
                </div>
                <div className="flex-1 p-3 rounded-xl text-center" style={{ background: 'var(--muted)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{totalCO2} kg</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>CO₂ Reduction</p>
                </div>
            </div>

            <div className="space-y-3">
                {tips.map((tip, idx) => (
                    <div
                        key={idx}
                        className="p-4 rounded-xl transition-all duration-200 hover:scale-[1.01]"
                        style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}
                    >
                        <div className="flex items-start gap-3">
                            <span className="text-2xl">{tip.icon}</span>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <p className="font-semibold text-sm">{tip.title}</p>
                                    <span className="text-sm font-bold" style={{ color: 'var(--success)' }}>
                                        {formatCurrency(tip.savingsAmount)}
                                    </span>
                                </div>
                                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                                    {tip.description}
                                </p>
                                <div className="flex gap-3 mt-2">
                                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--card)', color: 'var(--success)' }}>
                                        🌿 {tip.co2Reduction} kg CO₂
                                    </span>
                                    {tip.paybackMonths && (
                                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--card)', color: 'var(--secondary)' }}>
                                            ⏱️ {tip.paybackMonths}mo payback
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
