'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Appliance } from '@/lib/analysis';

interface AppliancePieChartProps {
    appliances: Appliance[];
    loading?: boolean;
}

const COLORS = [
    '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
    '#06b6d4', '#f97316', '#ec4899', '#14b8a6', '#6366f1',
];

export default function AppliancePieChart({ appliances, loading }: AppliancePieChartProps) {
    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-40 mb-6" />
                <div className="skeleton h-64 w-full rounded-full mx-auto" style={{ maxWidth: '250px' }} />
            </div>
        );
    }

    const data = appliances.map((a) => ({
        name: a.name,
        value: a.units,
        cost: a.cost,
        icon: a.icon,
    }));

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <p className="caption mb-1">Appliance Breakdown</p>
            <h3 className="text-lg font-semibold mb-4">Energy Distribution</h3>

            <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                    >
                        {data.map((_, idx) => (
                            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                    </Pie>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <Tooltip
                        formatter={(value: any, name: any) => [`${value} kWh`, name]}
                        contentStyle={{
                            background: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            fontSize: '13px',
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-2 gap-2 mt-4">
                {data.slice(0, 6).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[idx] }} />
                        <span className="truncate" style={{ color: 'var(--muted-foreground)' }}>
                            {item.icon} {item.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
