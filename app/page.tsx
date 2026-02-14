"use client";

import { useEffect, useState } from "react";
// @ts-ignore - socket.io-client might have type issues initially or require @types/socket.io-client
import { io } from "socket.io-client";
import { Leaf, Droplets } from "lucide-react";

// Inline Visualizer for simplicity in this file, or import if created separately.
// Since I created GravityVisualizer.tsx separately, I should import it.
// Checking if I need to adjust import path. app/components/GravityVisualizer.tsx
import GravityVisualizer from "./components/GravityVisualizer";

let socket: any;

export default function Home() {
  const [moisture, setMoisture] = useState<number>(50);
  const [isConnected, setIsConnected] = useState(false);
  const [isPumping, setIsPumping] = useState(false);

  useEffect(() => {
    // Connect to the same host/port as the Next.js app (which is our custom server)
    socket = io();

    socket.on("connect", () => {
      console.log("Connected to server");
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Disconnected");
      setIsConnected(false);
    });

    socket.on("sensor-update", (data: { moisture: number }) => {
      console.log("Sensor data:", data);
      setMoisture(data.moisture);
    });

    // Listen for pump status updates to show UI feedback
    socket.on("control-pump", (data: { state: string }) => {
      setIsPumping(data.state === 'ON');
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  const handleWater = () => {
    if (socket) {
      socket.emit("water-plant");
      // Optimistic update
      setIsPumping(true);
    }
  };

  // Simulate falling/drying for demo purposes if no hardware connected
  // This helps the user visualize the "Gravity" effect immediately
  useEffect(() => {
    const timer = setInterval(() => {
      // Slowly dry out (reduce moisture -> gravity pulls down)
      // Only if not pumping
      if (!isPumping && isConnected) {
        // In real world, we wait for sensor update. 
        // But for demo, we can simulate decay if no data received for a while?
        // actually let's just rely on sensor-update OR manual simulation for testing.
        // I'll add a 'Demo Mode' toggle if needed, but for now I'll just let it rely on sensor mock in server or just stay static.
        // Wait, the user asked for "As the soil dries out... icon falls".
        // I should probably simulate this "drying out" if no sensor data is coming in, 
        // OR just let the server/ESP32 handle it.
        // I'll adding a subtle auto-dry effect for the demo.
        setMoisture(prev => Math.max(prev - 0.5, 0));
      } else if (isPumping) {
        // Rapidly rehydrate visual if pumping
        setMoisture(prev => Math.min(prev + 2, 100));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isPumping, isConnected]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-8 font-sans">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          GRAVITY METER
        </h1>
        <p className="text-slate-500 mt-2 text-sm uppercase tracking-widest flex items-center justify-center gap-2">
          Soil Gravity Monitor &middot;
          <span className={`flex items-center gap-1 ${isConnected ? "text-emerald-500" : "text-amber-500"}`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`}></span>
            {isConnected ? "Connected" : "Connecting..."}
          </span>
        </p>
      </header>

      <main className="flex flex-col gap-12 items-center w-full max-w-lg">
        <GravityVisualizer moisture={moisture} />

        <div className="flex flex-col items-center gap-4 w-full">
          <button
            onClick={handleWater}
            disabled={isPumping}
            className={`
                    w-full py-4 rounded-xl font-bold text-lg tracking-wider transition-all
                    ${isPumping
                ? 'bg-emerald-600 cursor-not-allowed shadow-[0_0_30px_rgba(16,185,129,0.4)]'
                : 'bg-blue-600 hover:bg-blue-500 hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] active:scale-95'
              }
                `}
          >
            {isPumping ? (
              <span className="flex items-center justify-center gap-2">
                <Droplets className="animate-bounce" /> RESTORING GRAVITY...
              </span>
            ) : (
              "WATER / RESTORE GRAVITY"
            )}
          </button>
          <p className="text-xs text-slate-600 text-center">
            Clicking activates ESP32 pump to raise moisture levels.
          </p>
        </div>
      </main>
    </div>
  );
}
