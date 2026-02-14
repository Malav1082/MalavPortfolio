import { create } from "zustand";

export type AppState =
    | "IDLE"
    | "IGNITION"
    | "RIDING"
    | "CHECKPOINT_BACKEND"
    | "CHECKPOINT_IOT"
    | "CHECKPOINT_PROJECTS"
    | "CHECKPOINT_AI"
    | "FINAL"
    | "MENU";

export const CHECKPOINT_ORDER: AppState[] = [
    "CHECKPOINT_BACKEND",
    "CHECKPOINT_IOT",
    "CHECKPOINT_PROJECTS",
    "CHECKPOINT_AI",
    "FINAL",
];

interface StoreState {
    appState: AppState;
    setAppState: (state: AppState) => void;
    speed: number;
    setSpeed: (speed: number) => void;
    /** 0..1, drives scroll-based ride and which skills section is visible */
    scrollProgress: number;
    setScrollProgress: (p: number) => void;
    lastCollectTime: number;
    triggerCollect: () => void;
    isIgniting: boolean;
    setIsIgniting: (v: boolean) => void;
    isRideStarted: boolean;
    setRideStarted: (v: boolean) => void;
    isEnding: boolean;
    setIsEnding: (v: boolean) => void;
    resetRide: () => void;
}

export const useStore = create<StoreState>((set) => ({
    appState: "IDLE",
    setAppState: (state) => set({ appState: state }),
    speed: 0,
    setSpeed: (speed) => set({ speed }),
    scrollProgress: 0,
    setScrollProgress: (p) => set({ scrollProgress: Math.max(0, Math.min(1, p)) }),
    lastCollectTime: 0,
    triggerCollect: () => set({ lastCollectTime: Date.now() }),
    isIgniting: false,
    setIsIgniting: (v) => set({ isIgniting: v }),
    isRideStarted: false,
    setRideStarted: (v) => set({ isRideStarted: v }),
    isEnding: false,
    setIsEnding: (v) => set({ isEnding: v }),
    resetRide: () => set({ appState: "IDLE", scrollProgress: 0, speed: 0, isRideStarted: false, isIgniting: false, isEnding: false }),
}));
