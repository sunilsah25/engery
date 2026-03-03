import { useState, useMemo, useEffect } from 'react';
import { Appliance, BillAnalysis } from '@/lib/analysis';

export interface SimulationState {
    isSimulationMode: boolean;
    tariff: number;
    billingDays: number;
    temperature: number;
    humidity: number;
    seasonFactor: number;
    growthPercent: number;
    climateImpactFactor: number;
    appliances: Appliance[];
}

export function useSimulation(
    baselineAnalysis: BillAnalysis,
    baselineTemp: number = 30
) {
    const [isSimulationMode, setIsSimulationMode] = useState(false);

    // Initialize simulation state from baseline
    const [simState, setSimState] = useState<SimulationState>({
        isSimulationMode: false,
        tariff: baselineAnalysis.tariff,
        billingDays: 30,
        temperature: baselineTemp,
        humidity: 60,
        seasonFactor: 1.0,
        growthPercent: 0,
        climateImpactFactor: 1.0,
        appliances: baselineAnalysis.appliances.map(a => ({ ...a, quantity: a.quantity || 1 })),
    });

    // Reset to baseline whenever baseline changes (if not running simulation)
    useEffect(() => {
        if (!isSimulationMode) {
            handleReset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [baselineAnalysis, baselineTemp]);

    // Update syncs isSimulationMode to simState just in case anyone reads it from there
    useEffect(() => {
        setSimState(prev => ({ ...prev, isSimulationMode }));
    }, [isSimulationMode]);

    const handleReset = () => {
        setSimState({
            isSimulationMode,
            tariff: baselineAnalysis.tariff,
            billingDays: 30,
            temperature: baselineTemp,
            humidity: 60,
            seasonFactor: 1.0,
            growthPercent: 0,
            climateImpactFactor: 1.0,
            appliances: baselineAnalysis.appliances.map(a => ({ ...a, quantity: a.quantity || 1 })),
        });
    };

    const updateSimState = (updates: Partial<SimulationState>) => {
        if (!isSimulationMode) setIsSimulationMode(true);
        setSimState((prev) => ({ ...prev, ...updates }));
    };

    const updateAppliance = (index: number, updates: Partial<Appliance>) => {
        if (!isSimulationMode) setIsSimulationMode(true);
        setSimState((prev) => {
            const newAppliances = [...prev.appliances];
            const app = { ...newAppliances[index], ...updates };
            // Recalculate units and cost for this appliance
            app.units = Number((app.powerKw * app.hoursPerDay * app.days * (app.quantity || 1)).toFixed(1));
            app.cost = Math.round(app.units * prev.tariff);
            newAppliances[index] = app;
            return { ...prev, appliances: newAppliances };
        });
    };

    // Derived simulation values
    const simTotalUnits = useMemo(() => {
        return simState.appliances.reduce((sum, a) => sum + (a.units || 0), 0);
    }, [simState.appliances]);

    const simTotalCost = useMemo(() => {
        return Math.round(simTotalUnits * simState.tariff);
    }, [simTotalUnits, simState.tariff]);

    const simPredictedUnits = useMemo(() => {
        return Math.round(simTotalUnits * simState.climateImpactFactor * (1 + simState.growthPercent / 100));
    }, [simTotalUnits, simState.climateImpactFactor, simState.growthPercent]);

    const simPredictedCost = useMemo(() => {
        return Math.round(simPredictedUnits * simState.tariff);
    }, [simPredictedUnits, simState.tariff]);

    // Update appliance costs if tariff changes (sync effect)
    useEffect(() => {
        if (isSimulationMode) {
            setSimState(prev => {
                const newApps = prev.appliances.map(a => ({
                    ...a,
                    cost: Math.round(a.units * prev.tariff)
                }));
                return { ...prev, appliances: newApps };
            });
        }
    }, [simState.tariff, isSimulationMode]);

    return {
        isSimulationMode,
        setIsSimulationMode,
        simState,
        updateSimState,
        updateAppliance,
        handleReset,
        simTotalUnits,
        simTotalCost,
        simPredictedUnits,
        simPredictedCost,
    };
}
