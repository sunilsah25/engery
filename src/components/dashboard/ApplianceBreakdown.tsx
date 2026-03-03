'use client';

import React, { useState } from 'react';
import { Appliance } from '@/lib/analysis';
import { formatCurrency } from '@/lib/utils';
import { ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface ApplianceBreakdownProps {
    appliances: Appliance[];
    tariff: number;
    loading?: boolean;
    isSimulationMode?: boolean;
    onApplianceChange?: (index: number, updates: Partial<Appliance>) => void;
}

export default function ApplianceBreakdown({
    appliances,
    tariff,
    loading,
    isSimulationMode = false,
    onApplianceChange
}: ApplianceBreakdownProps) {
    const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

    const handleUpdate = (idx: number, field: keyof Appliance, value: string) => {
        // Allow empty string to just keep the input clear while typing
        const numValue = value === '' ? 0 : Number(value);
        if (!isNaN(numValue) && onApplianceChange) {
            onApplianceChange(idx, { [field]: numValue });
        }
    };

    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-48 mb-4" />
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="skeleton h-16 w-full mb-2" />
                ))}
            </div>
        );
    }

    return (
        <div className={`glass-card p-6 animate-fade-in-up transition-all ${isSimulationMode ? 'ring-1 ring-emerald-500' : ''}`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="caption mb-1">
                        {isSimulationMode ? 'Simulated Analysis' : 'Detailed Analysis'}
                    </p>
                    <h3 className="text-lg font-semibold">
                        Appliance-Level Breakdown
                        {isSimulationMode && <span className="ml-3 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold inline-block align-middle">EDITING</span>}
                    </h3>
                </div>
            </div>

            <div className="space-y-2">
                {appliances.map((appliance, idx) => (
                    <div
                        key={idx}
                        className="rounded-xl overflow-hidden transition-all duration-200"
                        style={{ background: 'var(--muted)' }}
                    >
                        <button
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                            onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-xl">{appliance.icon}</span>
                                <div>
                                    <p className="font-medium text-sm flex items-center gap-2">
                                        {appliance.name}
                                        {(appliance.quantity || 1) > 1 && <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">x{appliance.quantity}</span>}
                                        {isSimulationMode && expandedIdx !== idx && <Pencil className="w-3 h-3 text-emerald-600 opacity-70" />}
                                    </p>
                                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                        {appliance.units} kWh · {appliance.powerKw} kW
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-sm">{formatCurrency(appliance.cost)}</span>
                                {expandedIdx === idx ? (
                                    <ChevronUp className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                                ) : (
                                    <ChevronDown className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                                )}
                            </div>
                        </button>

                        {expandedIdx === idx && (
                            <div
                                className="px-4 pb-4 animate-fade-in-up"
                                style={{ borderTop: '1px solid var(--border)' }}
                            >
                                <div className="pt-3 space-y-3">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground ml-1">Power (kW)</label>
                                            {isSimulationMode ? (
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    className="h-8 text-sm"
                                                    value={appliance.powerKw === 0 ? '' : appliance.powerKw}
                                                    onChange={e => handleUpdate(idx, 'powerKw', e.target.value)}
                                                />
                                            ) : (
                                                <div className="h-8 flex items-center px-3 bg-background border border-border rounded-md text-sm">{appliance.powerKw}</div>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground ml-1">Hours/Day</label>
                                            {isSimulationMode ? (
                                                <Input
                                                    type="number"
                                                    step="0.5"
                                                    className="h-8 text-sm"
                                                    value={appliance.hoursPerDay === 0 ? '' : appliance.hoursPerDay}
                                                    onChange={e => handleUpdate(idx, 'hoursPerDay', e.target.value)}
                                                />
                                            ) : (
                                                <div className="h-8 flex items-center px-3 bg-background border border-border rounded-md text-sm">{appliance.hoursPerDay}</div>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground ml-1">Quantity</label>
                                            {isSimulationMode ? (
                                                <Input
                                                    type="number"
                                                    step="1"
                                                    className="h-8 text-sm"
                                                    value={appliance.quantity === 0 ? '' : (appliance.quantity || 1)}
                                                    onChange={e => handleUpdate(idx, 'quantity', e.target.value)}
                                                />
                                            ) : (
                                                <div className="h-8 flex items-center px-3 bg-background border border-border rounded-md text-sm">{appliance.quantity || 1}</div>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground ml-1">Days</label>
                                            {isSimulationMode ? (
                                                <Input
                                                    type="number"
                                                    step="1"
                                                    className="h-8 text-sm"
                                                    value={appliance.days === 0 ? '' : appliance.days}
                                                    onChange={e => handleUpdate(idx, 'days', e.target.value)}
                                                />
                                            ) : (
                                                <div className="h-8 flex items-center px-3 bg-background border border-border rounded-md text-sm">{appliance.days}</div>
                                            )}
                                        </div>
                                    </div>

                                    <div
                                        className="mt-3 p-3 rounded-lg text-sm bg-background border border-border transition-colors duration-300"
                                    >
                                        <p className="caption mb-2">Calculation Model</p>
                                        <p className="font-mono text-xs leading-relaxed">
                                            Units = {appliance.powerKw} kW × {appliance.hoursPerDay} hrs × {appliance.days} days × {appliance.quantity || 1} qty
                                            = <strong className="text-emerald-600 dark:text-emerald-400">{appliance.units} kWh</strong>
                                        </p>
                                        <p className="font-mono text-xs leading-relaxed mt-1">
                                            Cost = {appliance.units} kWh × ₹{tariff}/unit
                                            = <strong className="text-emerald-600 dark:text-emerald-400">{formatCurrency(appliance.cost)}</strong>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
