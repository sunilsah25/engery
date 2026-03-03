'use client';

import React from 'react';
import { CloudSun, Droplets, Thermometer, Wind } from 'lucide-react';
import { WeatherData } from '@/lib/weather';
import { Slider } from '@/components/ui/slider';

interface WeatherCardProps {
    weather: WeatherData | null;
    loading?: boolean;
    isSimulationMode?: boolean;
    simTemperature?: number;
    simHumidity?: number;
    onSimTempChange?: (val: number) => void;
    onSimHumidityChange?: (val: number) => void;
}

export default function WeatherCard({
    weather,
    loading,
    isSimulationMode,
    simTemperature = 30,
    simHumidity = 60,
    onSimTempChange,
    onSimHumidityChange
}: WeatherCardProps) {
    if (loading || !weather) {
        return (
            <div className="glass-card p-6">
                <div className="skeleton h-4 w-32 mb-4" />
                <div className="skeleton h-16 w-full mb-3" />
                <div className="skeleton h-3 w-20" />
            </div>
        );
    }

    const currentTemp = isSimulationMode ? simTemperature : weather.temperature;
    const currentHumidity = isSimulationMode ? simHumidity : weather.humidity;

    // Calculate simple feels like based on humidity approx
    const currentFeelsLike = isSimulationMode
        ? Math.round(currentTemp + (currentHumidity > 60 ? (currentHumidity - 60) * 0.1 : 0))
        : weather.feelsLike;

    const impactLevel =
        currentTemp > 35 ? 'High' : currentTemp > 28 ? 'Medium' : 'Low';
    const impactColor =
        currentTemp > 35 ? 'var(--danger)' : currentTemp > 28 ? 'var(--warning)' : 'var(--success)';

    return (
        <div className={`glass-card p-6 animate-fade-in-up transition-all ${isSimulationMode ? 'ring-1 ring-emerald-500' : ''}`}>
            <p className="caption mb-3">
                {isSimulationMode ? 'Simulated Weather Impact' : 'Weather Impact'}
                {isSimulationMode && <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold">EDITING</span>}
            </p>

            <div className="flex items-center gap-4 mb-4">
                <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-colors"
                    style={{ background: `${impactColor}15` }}
                >
                    <CloudSun className="w-7 h-7 transition-colors" style={{ color: impactColor }} />
                </div>
                <div className="flex-1">
                    <p className="text-3xl font-bold">{currentTemp}°C</p>
                    <p className="text-sm capitalize" style={{ color: 'var(--muted-foreground)' }}>
                        {isSimulationMode ? 'Adjusting Climate' : weather.description}
                    </p>
                </div>
            </div>

            {isSimulationMode ? (
                <div className="space-y-4 mb-2 mt-2">
                    <div>
                        <div className="flex justify-between text-xs mb-1 font-medium">
                            <span className="flex items-center gap-1"><Thermometer className="w-3 h-3" /> Temperature</span>
                            <span>{currentTemp}°C</span>
                        </div>
                        <Slider
                            value={currentTemp}
                            min={10} max={50} step={1}
                            onValueChange={onSimTempChange}
                        />
                    </div>
                    <div>
                        <div className="flex justify-between text-xs mb-1 font-medium">
                            <span className="flex items-center gap-1"><Droplets className="w-3 h-3" /> Humidity</span>
                            <span>{currentHumidity}%</span>
                        </div>
                        <Slider
                            value={currentHumidity}
                            min={20} max={100} step={5}
                            onValueChange={onSimHumidityChange}
                        />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-2 rounded-xl" style={{ background: 'var(--muted)' }}>
                        <Thermometer className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--muted-foreground)' }} />
                        <p className="text-xs font-medium">Feels</p>
                        <p className="text-sm font-bold">{currentFeelsLike}°C</p>
                    </div>
                    <div className="text-center p-2 rounded-xl" style={{ background: 'var(--muted)' }}>
                        <Droplets className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--muted-foreground)' }} />
                        <p className="text-xs font-medium">Humidity</p>
                        <p className="text-sm font-bold">{currentHumidity}%</p>
                    </div>
                    <div className="text-center p-2 rounded-xl" style={{ background: 'var(--muted)' }}>
                        <Wind className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--muted-foreground)' }} />
                        <p className="text-xs font-medium">Impact</p>
                        <p className="text-sm font-bold transition-colors" style={{ color: impactColor }}>{impactLevel}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
