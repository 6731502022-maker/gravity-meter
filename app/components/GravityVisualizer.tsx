"use client";

import { Leaf, Droplets } from "lucide-react";

interface GravityVisualizerProps {
    moisture: number; // 0 to 100
}

export default function GravityVisualizer({ moisture }: GravityVisualizerProps) {
    // Moisture 0 = Bottom (Dry), 100 = Top (Wet)
    // We clamp it between 5% and 90% for visual padding
    const bottomPosition = Math.min(Math.max(moisture, 5), 90);

    return (
        <div className="relative w-full max-w-md h-[400px] bg-slate-800/50 rounded-2xl border border-slate-700 backdrop-blur-md overflow-hidden shadow-2xl">
            {/* Background Gradient simulating soil/water depth or just abstract gravity field */}
            <div
                className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-slate-900/0 pointer-events-none transition-all duration-1000"
                style={{ opacity: moisture / 100 }}
            />

            {/* Grid lines for "Gravity" reference */}
            <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'linear-gradient(to bottom, transparent 19px, #fff 20px)', backgroundSize: '100% 40px' }}
            />

            {/* The Floating Element (Leaf/Plant) */}
            <div
                className="absolute left-1/2 -translate-x-1/2 transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col items-center gap-2"
                style={{ bottom: `${bottomPosition}%` }}
            >
                <div className="relative group">
                    <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl group-hover:bg-green-400/30 transition-all" />
                    <Leaf size={48} className={`text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.5)] ${moisture < 20 ? 'animate-pulse text-amber-500' : ''}`} />
                </div>

                <span className="text-xs font-mono text-slate-400 bg-slate-900/80 px-2 py-1 rounded-full border border-slate-700">
                    Gravity: {(100 - moisture).toFixed(0)}%
                </span>
            </div>

            {/* Water droplets when high moisture */}
            {moisture > 60 && (
                <div className="absolute bottom-4 right-4 animate-bounce">
                    <Droplets size={24} className="text-blue-400" />
                </div>
            )}

            {/* Low moisture warning */}
            {moisture < 20 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-amber-500 font-bold tracking-widest text-sm animate-pulse">
                    CRITICAL GRAVITY
                </div>
            )}
        </div>
    );
}
