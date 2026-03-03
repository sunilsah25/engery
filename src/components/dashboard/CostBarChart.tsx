'use client';

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { Appliance } from '@/lib/analysis';
import { formatCurrency } from '@/lib/utils';

interface CostBarChartProps {
    appliances: Appliance[];
    loading?: boolean;
}

export default function CostBarChart({ appliances, loading }: CostBarChartProps) {
    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-40 mb-6" />
                <div className="skeleton h-64 w-full" />
            </div>
        );
    }

    const data = appliances
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 8)
        .map((a) => ({
            name: a.name.length > 10 ? a.name.substring(0, 10) + '…' : a.name,
            fullName: a.name,
            cost: a.cost,
            units: a.units,
            icon: a.icon,
        }));

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <p className="caption mb-1">Cost Distribution</p>
            <h3 className="text-lg font-semibold mb-4">Appliance Costs</h3>

            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data} layout="vertical" margin={{ left: 20, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        width={80}
                    />
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <Tooltip
                        formatter={(value: any) => [formatCurrency(Number(value)), 'Cost']}
                        labelFormatter={(label: any) => {
                            const item = data.find((d) => d.name === label);
                            return item ? `${item.icon} ${item.fullName}` : String(label);
                        }}
                        contentStyle={{
                            background: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            fontSize: '13px',
                        }}
                    />
                    <Bar dataKey="cost" fill="var(--primary)" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
