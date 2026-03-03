export interface Appliance {
    name: string;
    icon: string;
    powerKw: number;
    hoursPerDay: number;
    days: number;
    units: number;
    cost: number;
    quantity: number;
}

export interface BillAnalysis {
    totalUnits: number;
    totalCost: number;
    tariff: number;
    appliances: Appliance[];
    increasePercent: number;
    explanation: string;
    savingsTips: SavingsTip[];
}

export interface SavingsTip {
    title: string;
    description: string;
    savingsAmount: number;
    co2Reduction: number;
    paybackMonths?: number;
    icon: string;
}

// Default Indian household appliance profiles
const DEFAULT_APPLIANCES: Omit<Appliance, 'units' | 'cost' | 'days' | 'quantity'>[] = [
    { name: 'Air Conditioner', icon: '❄️', powerKw: 1.5, hoursPerDay: 8 },
    { name: 'Refrigerator', icon: '🧊', powerKw: 0.15, hoursPerDay: 24 },
    { name: 'Washing Machine', icon: '👕', powerKw: 0.5, hoursPerDay: 1 },
    { name: 'TV / Entertainment', icon: '📺', powerKw: 0.12, hoursPerDay: 5 },
    { name: 'Lighting (LED)', icon: '💡', powerKw: 0.06, hoursPerDay: 8 },
    { name: 'Water Heater', icon: '🔥', powerKw: 2.0, hoursPerDay: 0.5 },
    { name: 'Fans & Cooler', icon: '🌀', powerKw: 0.075, hoursPerDay: 10 },
    { name: 'Kitchen Appliances', icon: '🍳', powerKw: 1.0, hoursPerDay: 1.5 },
    { name: 'Computer / Laptop', icon: '💻', powerKw: 0.1, hoursPerDay: 6 },
    { name: 'Others', icon: '🔌', powerKw: 0.2, hoursPerDay: 3 },
];

export function analyzeConsumption(
    totalUnits: number,
    totalCost: number,
    prevUnits: number,
    prevCost: number,
    avgTemp: number = 30,
    billingDays: number = 30
): BillAnalysis {
    const tariff = totalUnits > 0 ? totalCost / totalUnits : 8;
    const increasePercent = prevUnits > 0
        ? Number((((totalUnits - prevUnits) / prevUnits) * 100).toFixed(1))
        : 0;

    // Adjust AC hours based on temperature
    const acHoursMultiplier = avgTemp > 35 ? 1.5 : avgTemp > 30 ? 1.2 : avgTemp > 25 ? 1.0 : 0.3;

    // Build appliance breakdown that sums to the total
    const rawAppliances = DEFAULT_APPLIANCES.map((a) => {
        let hours = a.hoursPerDay;
        if (a.name === 'Air Conditioner') hours *= acHoursMultiplier;
        if (a.name === 'Fans & Cooler') hours *= (avgTemp > 30 ? 1.5 : 1.0);
        if (a.name === 'Water Heater') hours *= (avgTemp < 20 ? 2.0 : 0.5);

        // assume quantity 1 for base scaling
        const quantity = 1;
        const units = Number((a.powerKw * hours * billingDays * quantity).toFixed(1));
        return { ...a, hoursPerDay: Number(hours.toFixed(1)), days: billingDays, quantity, units, cost: 0 };
    });

    // Normalize so appliaces sum to total
    const rawTotal = rawAppliances.reduce((s, a) => s + a.units, 0);
    const scale = rawTotal > 0 ? totalUnits / rawTotal : 1;

    const appliances: Appliance[] = rawAppliances.map((a) => {
        const adjustedUnits = Number((a.units * scale).toFixed(1));
        return { ...a, units: adjustedUnits, cost: Math.round(adjustedUnits * tariff) };
    });

    // Explanation
    let explanation = '';
    if (increasePercent > 5) {
        const topAppliance = appliances.reduce((max, a) => a.units > max.units ? a : max, appliances[0]);
        explanation = `Your bill increased by ${increasePercent}% compared to last month. The primary driver is higher ${topAppliance.name.toLowerCase()} usage${avgTemp > 30 ? `, likely caused by elevated temperatures averaging ${avgTemp}°C` : ''}.`;
    } else if (increasePercent < -5) {
        explanation = `Great news! Your bill decreased by ${Math.abs(increasePercent)}% compared to last month due to reduced consumption.`;
    } else {
        explanation = 'Your electricity consumption has remained fairly stable compared to last month.';
    }

    // Savings tips
    const savingsTips: SavingsTip[] = [
        {
            title: 'Optimize AC Temperature',
            description: 'Setting your AC to 24°C instead of 20°C can reduce cooling costs by up to 25%.',
            savingsAmount: Math.round((appliances.find(a => a.name === 'Air Conditioner')?.cost || 0) * 0.25),
            co2Reduction: 15,
            icon: '🌡️',
        },
        {
            title: 'Shift to Off-Peak Hours',
            description: 'Run heavy appliances like washing machines during off-peak hours (10 PM–6 AM).',
            savingsAmount: Math.round(totalCost * 0.08),
            co2Reduction: 5,
            icon: '⏰',
        },
        {
            title: 'Upgrade to 5-Star Appliances',
            description: 'A 5-star rated refrigerator uses 30% less energy. Consider upgrading old appliances.',
            savingsAmount: Math.round(totalCost * 0.15),
            co2Reduction: 20,
            paybackMonths: 24,
            icon: '⭐',
        },
        {
            title: 'Install Solar Panels',
            description: 'A 3kW rooftop solar system can offset up to 40% of your monthly electricity bill.',
            savingsAmount: Math.round(totalCost * 0.40),
            co2Reduction: 45,
            paybackMonths: 48,
            icon: '☀️',
        },
        {
            title: 'Use Natural Ventilation',
            description: 'Open windows during cooler hours instead of running AC to reduce cooling costs.',
            savingsAmount: Math.round(totalCost * 0.05),
            co2Reduction: 8,
            icon: '🪟',
        },
    ];

    return {
        totalUnits,
        totalCost,
        tariff: Number(tariff.toFixed(2)),
        appliances,
        increasePercent,
        explanation,
        savingsTips,
    };
}
