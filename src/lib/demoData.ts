import { BillRecord } from './prediction';

export const DEMO_BILL_HISTORY: BillRecord[] = [
    { month: 'Oct 2025', units: 220, amount: 1760, tariff: 8.0, avgTemp: 28 },
    { month: 'Nov 2025', units: 195, amount: 1560, tariff: 8.0, avgTemp: 24 },
    { month: 'Dec 2025', units: 180, amount: 1440, tariff: 8.0, avgTemp: 20 },
    { month: 'Jan 2026', units: 175, amount: 1400, tariff: 8.0, avgTemp: 18 },
    { month: 'Feb 2026', units: 210, amount: 1680, tariff: 8.0, avgTemp: 25 },
    { month: 'Mar 2026', units: 285, amount: 2280, tariff: 8.0, avgTemp: 32 },
];

export const DEMO_MONTHLY_DATA = [
    { month: 'Oct', units: 220, cost: 1760, temp: 28 },
    { month: 'Nov', units: 195, cost: 1560, temp: 24 },
    { month: 'Dec', units: 180, cost: 1440, temp: 20 },
    { month: 'Jan', units: 175, cost: 1400, temp: 18 },
    { month: 'Feb', units: 210, cost: 1680, temp: 25 },
    { month: 'Mar', units: 285, cost: 2280, temp: 32 },
];
