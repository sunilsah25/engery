'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import LoginPage from '@/components/auth/LoginPage';
import Navbar from '@/components/layout/Navbar';
import MetricCard from '@/components/dashboard/MetricCard';
import ConsumptionChart from '@/components/dashboard/ConsumptionChart';
import WeatherCard from '@/components/dashboard/WeatherCard';
import AppliancePieChart from '@/components/dashboard/AppliancePieChart';
import CostBarChart from '@/components/dashboard/CostBarChart';
import ApplianceBreakdown from '@/components/dashboard/ApplianceBreakdown';
import BillExplanation from '@/components/dashboard/BillExplanation';
import SavingsCard from '@/components/dashboard/SavingsCard';
import UploadZone from '@/components/bill/UploadZone';
import { DEMO_BILL_HISTORY, DEMO_MONTHLY_DATA } from '@/lib/demoData';
import { predictNextBill, BillRecord } from '@/lib/prediction';
import { analyzeConsumption } from '@/lib/analysis';
import { fetchWeather, WeatherData } from '@/lib/weather';
import { formatCurrency, cn } from '@/lib/utils';
import { ParsedBill } from '@/lib/ocr';
import { Zap, IndianRupee, TrendingUp, Activity, Download, BarChart3, RefreshCcw, LayoutDashboard, SlidersHorizontal, ArrowDown, Leaf } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useSimulation } from '@/hooks/useSimulation';
import { Slider } from '@/components/ui/slider';

export default function HomePage() {
  const { user, loading: authLoading, isDemoMode } = useAuth();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [billHistory, setBillHistory] = useState<BillRecord[]>(DEMO_BILL_HISTORY);
  const [monthlyData, setMonthlyData] = useState(DEMO_MONTHLY_DATA);
  const [dashLoading, setDashLoading] = useState(true);

  const isAuthenticated = user || isDemoMode;

  useEffect(() => {
    if (isAuthenticated) {
      fetchWeather('Mumbai').then(setWeather);
      const t = setTimeout(() => {
        setDashLoading(false);
        const target = sessionStorage.getItem('scrollTarget');
        if (target) {
          sessionStorage.removeItem('scrollTarget');
          setTimeout(() => {
            document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 300);
        }
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [isAuthenticated]);

  // Derived baseline data
  const latestBill = billHistory[billHistory.length - 1];
  const prevBill = billHistory.length > 1 ? billHistory[billHistory.length - 2] : latestBill;

  const baselinePrediction = useMemo(
    () => predictNextBill(billHistory, weather?.temperature ?? 30),
    [billHistory, weather]
  );

  const baselineAnalysis = useMemo(
    () =>
      analyzeConsumption(
        latestBill.units,
        latestBill.amount,
        prevBill.units,
        prevBill.amount,
        weather?.temperature ?? 30
      ),
    [latestBill, prevBill, weather]
  );

  // SIMULATOR HOOK
  const {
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
  } = useSimulation(baselineAnalysis, weather?.temperature || 30);

  // Determine current active values based on mode
  const currentTotalUnits = isSimulationMode ? simTotalUnits : baselineAnalysis.totalUnits;
  const currentTotalCost = isSimulationMode ? simTotalCost : baselineAnalysis.totalCost;
  const currentPredictedCost = isSimulationMode ? simPredictedCost : baselinePrediction.predictedCost;
  const currentPredictedUnits = isSimulationMode ? simPredictedUnits : baselinePrediction.predictedUnits;
  const currentAppliances = isSimulationMode ? simState.appliances : baselineAnalysis.appliances;

  // Calculate relative changes for simulation mode highlight
  const costDiff = simTotalCost - baselineAnalysis.totalCost;
  const currentTrend = isSimulationMode
    ? (costDiff !== 0 ? ((simTotalCost - baselineAnalysis.totalCost) / baselineAnalysis.totalCost * 100) : baselinePrediction.change)
    : baselinePrediction.change;

  const handleBillParsed = (bill: ParsedBill) => {
    const newRecord: BillRecord = {
      month: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      units: bill.units,
      amount: bill.amount,
      tariff: bill.tariff,
      avgTemp: weather?.temperature,
    };
    setBillHistory((h) => [...h, newRecord]);
    setMonthlyData((d) => [
      ...d,
      {
        month: new Date().toLocaleDateString('en-IN', { month: 'short' }),
        units: bill.units,
        cost: bill.amount,
        temp: weather?.temperature ?? 30,
      },
    ]);
  };

  const handleExportReport = () => {
    // Basic export
    const blob = new Blob(["Smart Energy Report Export"], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `energy-audit-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 pulse-glow">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div className="skeleton h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <LoginPage />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors duration-500">
        {/* Toggle & Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 bg-card p-4 rounded-2xl border border-border shadow-sm">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              {isSimulationMode ? <SlidersHorizontal className="text-emerald-500" /> : <LayoutDashboard className="text-primary" />}
              {isSimulationMode ? 'Smart Energy Simulator' : 'Dashboard'}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {isSimulationMode
                ? 'Modify parameters below to simulate changes in your energy consumption and costs.'
                : 'Your energy consumption overview and insights.'}
            </p>
          </div>

          <div className="flex items-center gap-6 bg-muted/50 p-2 px-4 rounded-xl border border-border/50">
            <span className={cn("text-sm font-semibold transition-colors", !isSimulationMode ? "text-foreground" : "text-muted-foreground")}>View Mode</span>
            <Switch
              checked={isSimulationMode}
              onCheckedChange={setIsSimulationMode}
            />
            <span className={cn("text-sm font-semibold transition-colors", isSimulationMode ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>Edit Mode</span>
          </div>
        </div>

        {/* Global Reset Banner if in Simulation Mode */}
        {isSimulationMode && (
          <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-top-4">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                You are in Simulation Mode. All highlighted values are editable.
              </p>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-sm font-bold rounded-lg shadow-sm border border-emerald-200 dark:border-emerald-800 hover:scale-105 transition-transform"
            >
              <RefreshCcw className="w-4 h-4" /> Reset to AI Prediction
            </button>
          </div>
        )}

        {/* TOP SECTION: Metric Cards */}
        <div id="section-predict">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 relative">
            <MetricCard
              title="Total Cost"
              value={formatCurrency(currentTotalCost)}
              subtitle={`${currentTotalUnits} kWh`}
              icon={IndianRupee}
              variant="primary"
              loading={dashLoading}
              highlight={isSimulationMode && currentTotalCost !== baselineAnalysis.totalCost}
            />
            <MetricCard
              title="Predicted Next Month"
              value={formatCurrency(currentPredictedCost)}
              subtitle={`${currentPredictedUnits} kWh`}
              icon={TrendingUp}
              trend={currentTrend !== 0 ? Number(currentTrend.toFixed(1)) : undefined}
              variant={currentTrend > 0 ? 'warning' : 'success'}
              loading={dashLoading}
              highlight={isSimulationMode && currentPredictedCost !== baselinePrediction.predictedCost}
            />
            <MetricCard
              title="Confidence"
              value={`${baselinePrediction.confidence}%`}
              subtitle="Prediction accuracy"
              icon={Activity}
              variant="default"
              loading={dashLoading}
            />
            <MetricCard
              title="Avg. Tariff"
              value={`₹${isSimulationMode ? simState.tariff : baselineAnalysis.tariff}`}
              subtitle="Per unit (kWh)"
              icon={BarChart3}
              variant="default"
              loading={dashLoading}
              isEditable={isSimulationMode}
              rawValue={isSimulationMode ? simState.tariff : baselineAnalysis.tariff}
              onValueChange={(v) => updateSimState({ tariff: v })}
              highlight={isSimulationMode && simState.tariff !== baselineAnalysis.tariff}
            />
          </div>
        </div>

        {/* COMPARISON MODE WIDGET (Advanced Feature) */}
        {isSimulationMode && (
          <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="glass-card p-6 border-emerald-500/30 border-2 bg-gradient-to-br from-emerald-500/5 to-transparent">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <ArrowDown className="w-4 h-4 text-emerald-500" />
                Savings Difference
              </h3>
              <div className="flex items-end gap-3">
                <span className={cn("text-4xl font-black", costDiff <= 0 ? "text-emerald-600" : "text-rose-600")}>
                  {costDiff <= 0 ? '+' : '-'}{formatCurrency(Math.abs(costDiff))}
                </span>
                <span className="text-sm text-muted-foreground mb-1">
                  {costDiff <= 0 ? 'saved' : 'extra cost'} vs original
                </span>
              </div>
            </div>

            <div className="glass-card p-6 border-blue-500/30 border-2 bg-gradient-to-br from-blue-500/5 to-transparent">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-blue-500" />
                CO₂ Difference
              </h3>
              <div className="flex items-end gap-3">
                <span className={cn("text-4xl font-black", (currentTotalUnits - baselineAnalysis.totalUnits) <= 0 ? "text-blue-600" : "text-orange-600")}>
                  {(currentTotalUnits - baselineAnalysis.totalUnits) <= 0 ? '-' : '+'}{Math.abs((currentTotalUnits - baselineAnalysis.totalUnits) * 0.82).toFixed(1)} kg
                </span>
                <span className="text-sm text-muted-foreground mb-1">
                  CO₂ emissions vs original
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bill Explanation */}
        {!isSimulationMode && (
          <div className="mb-6">
            <BillExplanation
              explanation={baselineAnalysis.explanation}
              increasePercent={baselineAnalysis.increasePercent}
              loading={dashLoading}
            />
          </div>
        )}

        {/* MIDDLE SECTION: Chart + Weather/Simulation Params */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="lg:col-span-2">
            <ConsumptionChart data={monthlyData} loading={dashLoading} />
          </div>
          <div className="space-y-4">
            <WeatherCard
              weather={weather}
              loading={dashLoading}
              isSimulationMode={isSimulationMode}
              simTemperature={simState.temperature}
              simHumidity={simState.humidity}
              onSimTempChange={(v) => updateSimState({ temperature: v })}
              onSimHumidityChange={(v) => updateSimState({ humidity: v })}
            />
            {isSimulationMode && (
              <div className="glass-card p-6 animate-in slide-in-from-right ring-1 ring-emerald-500 shadow-xl">
                <p className="caption mb-3 flex items-center justify-between">
                  Prediction Modifiers <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold">EDITING</span>
                </p>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span>Usage Growth %</span>
                      <span>{simState.growthPercent > 0 ? '+' : ''}{simState.growthPercent}%</span>
                    </div>
                    <Slider
                      value={simState.growthPercent}
                      min={-50} max={50} step={1}
                      onValueChange={(v) => updateSimState({ growthPercent: v })}
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span>Climate Impact Factor</span>
                      <span>{simState.climateImpactFactor.toFixed(2)}x</span>
                    </div>
                    <Slider
                      value={simState.climateImpactFactor}
                      min={0.5} max={2.0} step={0.05}
                      onValueChange={(v) => updateSimState({ climateImpactFactor: v })}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SECTION: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <AppliancePieChart appliances={currentAppliances} loading={dashLoading} />
          <CostBarChart appliances={currentAppliances} loading={dashLoading} />
        </div>

        {/* Appliance Breakdown */}
        <div className="mb-6">
          <ApplianceBreakdown
            appliances={currentAppliances}
            tariff={isSimulationMode ? simState.tariff : baselineAnalysis.tariff}
            loading={dashLoading}
            isSimulationMode={isSimulationMode}
            onApplianceChange={updateAppliance}
          />
        </div>

        {/* Savings + Upload */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <div id="section-save">
            <SavingsCard tips={baselineAnalysis.savingsTips} loading={dashLoading} />
          </div>
          <div id="section-scan">
            <UploadZone onBillParsed={handleBillParsed} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-6" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            © 2026 Smart Energy Audit · AI-Powered Bill Analysis · Built with 💚
          </p>
        </footer>
      </main>
    </div>
  );
}
