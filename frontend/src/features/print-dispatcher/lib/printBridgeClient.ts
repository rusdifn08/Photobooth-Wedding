import { createPrintJob, updatePrintJob } from '#entities/print-job/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { appEnv } from '#shared/config/index.ts';
import { HardwareBridgeMessageSchema } from '#shared/contracts/index.ts';
import { generateSessionId, logTelemetry } from '#shared/lib/index.ts';
import { usePrintBridgeStore } from '../model/printBridgeStore.ts';

let socket: WebSocket | null = null;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to serialize print blob'));
    reader.readAsDataURL(blob);
  });
}

export function connectPrintBridge(): () => void {
  if (typeof WebSocket === 'undefined') {
    return () => undefined;
  }

  try {
    socket = new WebSocket(appEnv.VITE_BRIDGE_WS_URL);
    socket.onmessage = (event) => {
      try {
        const parsed = HardwareBridgeMessageSchema.safeParse(JSON.parse(String(event.data)));
        if (!parsed.success) return;
        const msg = parsed.data;
        if (msg.type === 'bridge.heartbeat') {
          usePrintBridgeStore.getState().setHeartbeat({
            connected: true,
            printerStatus: msg.payload.printerStatus,
            bridgeVersion: msg.payload.bridgeVersion,
          });
          useWeddingEventStore.getState().updateConfig({
            paperRemaining: msg.payload.paperRemaining,
          });
        }
        if (msg.type === 'print.progress') {
          usePrintBridgeStore.getState().setActiveJob({
            jobId: msg.payload.jobId,
            status: msg.payload.status,
            etaSeconds: msg.payload.etaSeconds,
            errorCode: msg.payload.errorCode,
          });
        }
      } catch {
        // Ignore malformed bridge frames safely.
      }
    };
    socket.onclose = () => {
      usePrintBridgeStore.getState().setHeartbeat({
        connected: false,
        printerStatus: 'READY',
      });
    };
  } catch {
    // Simulated printer mode stays active when local daemon is offline.
  }

  return () => {
    socket?.close();
    socket = null;
  };
}

export interface DispatchPrintOptions {
  sessionId: string;
  format: '4R' | '2x6_CUT';
  copies: number;
  printBlob: Blob;
}

export async function dispatchPrintJob(options: DispatchPrintOptions): Promise<string> {
  const { sessionId, format, copies, printBlob } = options;
  const jobId = generateSessionId();
  const store = usePrintBridgeStore.getState();

  await createPrintJob({
    id: jobId,
    sessionId,
    copies,
    printerName: store.bridgeConnected ? 'Local Dye-Sub Bridge' : 'Simulated Dye-Sub Studio',
    status: 'QUEUED',
    requestedAt: Date.now(),
  });

  if (store.bridgeConnected && socket && socket.readyState === WebSocket.OPEN) {
    const imageDataUrl = await blobToDataUrl(printBlob);
    socket.send(
      JSON.stringify({
        type: 'print.dispatch',
        payload: { jobId, sessionId, format, copies, imageDataUrl },
      }),
    );
    await updatePrintJob(jobId, { status: 'SENT' });
    store.setActiveJob({ jobId, status: 'SPOOLING', etaSeconds: 12 });
    useWeddingEventStore.getState().decrementPaper(copies);
    return jobId;
  }

  // Smooth simulated dye-sub progression so UX works cleanly without hardware daemon
  store.setActiveJob({ jobId, status: 'SPOOLING', etaSeconds: 10 });
  void logTelemetry('INFO', 'PRINTER', 'Simulated print job dispatched', { jobId, copies, format });

  window.setTimeout(() => {
    usePrintBridgeStore.getState().setActiveJob({ jobId, status: 'PRINTING', etaSeconds: 6 });
  }, 1200);
  window.setTimeout(() => {
    usePrintBridgeStore.getState().setActiveJob({ jobId, status: 'CUTTING', etaSeconds: 2 });
  }, 2800);
  window.setTimeout(() => {
    usePrintBridgeStore.getState().setActiveJob({ jobId, status: 'DONE', etaSeconds: 0 });
    void updatePrintJob(jobId, { status: 'COMPLETED', completedAt: Date.now() });
    useWeddingEventStore.getState().decrementPaper(copies);
  }, 4000);

  return jobId;
}
