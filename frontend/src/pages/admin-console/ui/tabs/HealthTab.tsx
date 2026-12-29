import { ArrowsClockwise } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useTelemetry } from '#app/providers/TelemetryProvider.tsx';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import {
  type DiagnosticsSnapshot,
  readDiagnosticsSnapshot,
} from '#features/admin-diagnostics/index.ts';
import { mediaStreamManager, useCameraStore } from '#features/camera-engine/index.ts';
import { usePrintBridgeStore } from '#features/print-dispatcher/index.ts';
import { useTasteFxStore } from '#features/taste-fx-overlays/index.ts';
import type { GpuQualityTier } from '#shared/lib/index.ts';
import { EditorialButton } from '#shared/ui/index.ts';
import { AdminHealthMatrix } from '#widgets/admin-health-matrix/index.ts';

const EMPTY_DIAG: DiagnosticsSnapshot = {
  storage: { usageBytes: 0, quotaBytes: 0, usageRatio: 0, warning: false },
  activeBlobUrls: 0,
  totalSessions: 0,
  totalAssets: 0,
  pendingSyncCount: 0,
  recentLogs: [],
};

export function HealthTab() {
  const telemetry = useTelemetry();
  const cameraStatus = useCameraStore((s) => s.status);
  const devices = useCameraStore((s) => s.devices);
  const selectedDeviceId = useCameraStore((s) => s.selectedDeviceId);
  const setSelectedDeviceId = useCameraStore((s) => s.setSelectedDeviceId);
  const bridgeConnected = usePrintBridgeStore((s) => s.bridgeConnected);
  const printerStatus = usePrintBridgeStore((s) => s.printerStatus);
  const paperRemaining = useWeddingEventStore((s) => s.config.paperRemaining);
  const manualOverride = useTasteFxStore((s) => s.manualOverride);
  const setManualOverride = useTasteFxStore((s) => s.setManualOverride);

  const [diag, setDiag] = useState<DiagnosticsSnapshot>(EMPTY_DIAG);

  useEffect(() => {
    void readDiagnosticsSnapshot().then(setDiag);
  }, []);

  const gpuOptions: Array<{ id: 'auto' | GpuQualityTier; label: string }> = [
    { id: 'auto', label: 'Auto' },
    { id: 'high-craft', label: 'High Craft' },
    { id: 'balanced', label: 'Balanced' },
    { id: 'safe-reduced', label: 'Safe / Low' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <AdminHealthMatrix
        telemetry={telemetry}
        cameraStatus={cameraStatus}
        bridgeConnected={bridgeConnected}
        printerStatus={printerStatus}
        paperRemaining={paperRemaining}
        diagnostics={diag}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="atelier-card rounded-[12px] p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-sm font-semibold text-ink">Sumber Kamera</h3>
            <EditorialButton
              intent="ghost"
              size="md"
              leftIcon={<ArrowsClockwise size={16} weight="regular" />}
              onClick={() => void mediaStreamManager.listVideoDevices()}
            >
              Muat Ulang
            </EditorialButton>
          </div>
          <select
            aria-label="Active camera device"
            value={selectedDeviceId ?? ''}
            onChange={(e) => setSelectedDeviceId(e.target.value || null)}
            className="mt-3 min-h-12 w-full rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-sm text-ink"
          >
            <option value="">Otomatis (Default / Demo Studio)</option>
            {devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
        </section>

        <section className="atelier-card rounded-[12px] p-5">
          <h3 className="font-sans text-sm font-semibold text-ink">Kualitas Shader Taste-FX</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {gpuOptions.map((opt) => {
              const active =
                (opt.id === 'auto' && manualOverride === null) || manualOverride === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setManualOverride(opt.id === 'auto' ? null : opt.id)}
                  className={`min-h-12 cursor-pointer rounded-[8px] border font-sans text-xs font-semibold transition-colors ${
                    active
                      ? 'border-brass bg-brass text-on-brass'
                      : 'border-hairline bg-elevated text-ink-secondary hover:border-hairline-strong'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
