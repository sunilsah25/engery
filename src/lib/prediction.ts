export interface BillRecord {
    month: string;
    units: number;
    amount: number;
    tariff: number;
    avgTemp?: number;
}

export interface PredictionResult {
    predictedUnits: number;
    predictedCost: number;
    confidence: number;
    change: number;
    reason: string;
    factors: {
        trend: number;
        seasonal: number;
        weather: number;
    };
}

// Seasonal factor for Indian electricity usage (multipliers)
const SEASONAL_FACTORS: Record<number, number> = {
    0: 0.85,  // Jan
    1: 0.80,  // Feb
    2: 0.90,  // Mar
    3: 1.10,  // Apr
    4: 1.25,  // May
    5: 1.35,  // Jun
    6: 1.20,  // Jul
    7: 1.15,  // Aug
    8: 1.05,  // Sep
    9: 0.90,  // Oct
    10: 0.80, // Nov
    11: 0.85, // Dec
};

export function predictNextBill(
    history: BillRecord[],
    currentTemp: number = 30,
    nextMonth?: number
): PredictionResult {
    if (history.length === 0) {
        return {
            predictedUnits: 0,
            predictedCost: 0,
            confidence: 0,
            change: 0,
            reason: 'No historical data available',
            factors: { trend: 0, seasonal: 0, weather: 0 },
        };
    }

    const units = history.map((b) => b.units);
    const latestBill = history[history.length - 1];
    const latestTariff = latestBill.tariff;

    // 1) Linear regression on consumption
    const n = units.length;
    const xMean = (n - 1) / 2;
    const yMean = units.reduce((a, b) => a + b, 0) / n;

    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < n; i++) {
        numerator += (i - xMean) * (units[i] - yMean);
        denominator += (i - xMean) ** 2;
    }

    const slope = denominator !== 0 ? numerator / denominator : 0;
    const intercept = yMean - slope * xMean;
    const trendPrediction = Math.max(0, intercept + slope * n);

    // 2) Seasonal adjustment
    const targetMonth = nextMonth ?? (new Date().getMonth() + 1) % 12;
    const seasonalFactor = SEASONAL_FACTORS[targetMonth];
    const seasonalPrediction = trendPrediction * seasonalFactor;

    // 3) Weather adjustment - high temps → more AC usage
    const baseTemp = 25;
    const weatherFactor = currentTemp > baseTemp
        ? 1 + (currentTemp - baseTemp) * 0.02
        : 1 - (baseTemp - currentTemp) * 0.01;
    const weatherPrediction = seasonalPrediction * weatherFactor;

    // Final prediction
    const predictedUnits = Math.round(weatherPrediction);
    const predictedCost = Math.round(predictedUnits * latestTariff);
    const change = latestBill.units > 0
        ? Number((((predictedUnits - latestBill.units) / latestBill.units) * 100).toFixed(1))
        : 0;

    // Confidence based on data points
    const confidence = Math.min(95, 50 + n * 7);

    // Reason
    let reason = '';
    if (change > 5) {
        reason = `Bill is predicted to increase by ${change}% due to ${currentTemp > 30 ? 'higher temperatures increasing AC usage' : 'seasonal consumption patterns'}.`;
    } else if (change < -5) {
        reason = `Bill is predicted to decrease by ${Math.abs(change)}% due to ${currentTemp < 25 ? 'cooler weather reducing cooling needs' : 'favorable seasonal patterns'}.`;
    } else {
        reason = 'Consumption is expected to remain relatively stable next month.';
    }

    return {
        predictedUnits,
        predictedCost,
        confidence,
        change,
        reason,
        factors: {
            trend: Number(slope.toFixed(2)),
            seasonal: seasonalFactor,
            weather: Number(weatherFactor.toFixed(3)),
        },
    };
}
