'use client';

import React from 'react';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
} from 'recharts';

interface ConsumptionChartProps {
    data: { month: string; units: number; cost: number; temp: number }[];
    loading?: boolean;
}

export default function ConsumptionChart({ data, loading }: ConsumptionChartProps) {
    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-40 mb-6" />
                <div className="skeleton h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <p className="caption">Consumption Trend</p>
                    <h3 className="text-lg font-semibold mt-1">Monthly Usage Overview</h3>
                </div>
                <div className="flex gap-4 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full" style={{ background: 'var(--primary)' }} />
                        Units (kWh)
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full" style={{ background: 'var(--secondary)' }} />
                        Cost (₹)
                    </div>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                    <defs>
                        <linearGradient id="unitsGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--secondary)" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="var(--secondary)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                    <YAxis tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                    <Tooltip
                        contentStyle={{
                            background: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            boxShadow: '0 8px 24px var(--shadow-color)',
                            fontSize: '13px',
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="units"
                        stroke="var(--primary)"
                        strokeWidth={2.5}
                        fill="url(#unitsGradient)"
                        dot={{ r: 4, fill: 'var(--primary)', strokeWidth: 2, stroke: 'var(--card)' }}
                        activeDot={{ r: 6, strokeWidth: 2 }}
                    />
                    <Area
                        type="monotone"
                        dataKey="cost"
                        stroke="var(--secondary)"
                        strokeWidth={2}
                        fill="url(#costGradient)"
                        dot={{ r: 3, fill: 'var(--secondary)', strokeWidth: 2, stroke: 'var(--card)' }}
                        activeDot={{ r: 5, strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
