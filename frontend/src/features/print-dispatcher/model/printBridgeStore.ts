import { create } from 'zustand';
import type { PrinterStatus } from '#shared/contracts/index.ts';

export type ActivePrintStage = 'SPOOLING' | 'PRINTING' | 'CUTTING' | 'DONE' | 'ERROR';

export interface ActivePrintJobState {
  jobId: string;
  status: ActivePrintStage;
  etaSeconds: number;
  errorCode?: string;
}

export interface PrintBridgeStoreState {
  bridgeConnected: boolean;
  simulatedMode: boolean;
  printerStatus: PrinterStatus;
  bridgeVersion: string | null;
  activeJob: ActivePrintJobState | null;
  setHeartbeat: (payload: {
    connected: boolean;
    printerStatus: PrinterStatus;
    bridgeVersion?: string | null;
  }) => void;
  setSimulatedMode: (simulated: boolean) => void;
  setActiveJob: (job: ActivePrintJobState | null) => void;
}

export const usePrintBridgeStore = create<PrintBridgeStoreState>()((set) => ({
  bridgeConnected: false,
  simulatedMode: true,
  printerStatus: 'READY',
  bridgeVersion: null,
  activeJob: null,
  setHeartbeat: ({ connected, printerStatus, bridgeVersion = null }) =>
    set({
      bridgeConnected: connected,
      simulatedMode: !connected,
      printerStatus,
      bridgeVersion,
    }),
  setSimulatedMode: (simulatedMode) => set({ simulatedMode }),
  setActiveJob: (activeJob) => set({ activeJob }),
}));
