import { create } from "zustand";
import type { SimulationResult, SimulationLog } from "@/types";

interface SimulationState {
    // Simulation execution
    isRunning: boolean;
    setIsRunning: (running: boolean) => void;

    // Request payload
    requestPayload: string;
    setRequestPayload: (payload: string) => void;

    // Results
    result: SimulationResult | null;
    setResult: (result: SimulationResult | null) => void;

    // Live logs (streamed during simulation)
    liveLogs: SimulationLog[];
    addLog: (log: SimulationLog) => void;
    clearLogs: () => void;

    // History
    history: SimulationResult[];
    addToHistory: (result: SimulationResult) => void;
    clearHistory: () => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
    isRunning: false,
    setIsRunning: (running) => set({ isRunning: running }),

    requestPayload: "{}",
    setRequestPayload: (payload) => set({ requestPayload: payload }),

    result: null,
    setResult: (result) => set({ result }),

    liveLogs: [],
    addLog: (log) =>
        set((state) => ({ liveLogs: [...state.liveLogs, log] })),
    clearLogs: () => set({ liveLogs: [] }),

    history: [],
    addToHistory: (result) =>
        set((state) => ({ history: [result, ...state.history].slice(0, 20) })),
    clearHistory: () => set({ history: [] }),
}));
