import type { DiagnosticsSnapshot } from '#features/admin-diagnostics/index.ts';
import type { CameraStatus } from '#features/camera-engine/index.ts';
import type { PrinterStatus } from '#shared/contracts/index.ts';
import type { TelemetrySnapshot } from '#shared/lib/index.ts';
import { StatusDot } from '#shared/ui/index.ts';

export interface AdminHealthMatrixProps {
  telemetry: TelemetrySnapshot;
  cameraStatus: CameraStatus;
  bridgeConnected: boolean;
  printerStatus: PrinterStatus;
  paperRemaining: number;
  diagnostics: DiagnosticsSnapshot;
}

export function AdminHealthMatrix({
  telemetry,
  cameraStatus,
  bridgeConnected,
  printerStatus,
  paperRemaining,
  diagnostics,
}: AdminHealthMatrixProps) {
  const usagePct = Math.min(100, Math.round(diagnostics.storage.usageRatio * 100));
  const usageMb = (diagnostics.storage.usageBytes / 1_048_576).toFixed(1);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="atelier-card rounded-[12px] p-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">Kamera</p>
          <p className="mt-2 font-sans text-lg font-semibold text-ink uppercase">{cameraStatus}</p>
          <div className="mt-2">
            <StatusDot
              intent={
                cameraStatus === 'ready' ? 'ready' : cameraStatus === 'error' ? 'danger' : 'warning'
              }
              label={
                cameraStatus === 'demo-studio'
                  ? 'Fallback Studio Aktif'
                  : cameraStatus === 'ready'
                    ? 'Terhubung'
                    : 'Siap'
              }
            />
          </div>
        </div>

        <div className="atelier-card rounded-[12px] p-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
            Print Bridge
          </p>
          <p className="mt-2 font-sans text-lg font-semibold text-ink">
            {bridgeConnected ? 'Connected' : 'Simulated Mode'}
          </p>
          <div className="mt-2">
            <StatusDot
              intent={
                printerStatus === 'PAPER_EMPTY' || printerStatus === 'ERROR' ? 'danger' : 'ready'
              }
              label={`${printerStatus} • Kertas: ${paperRemaining}`}
            />
          </div>
        </div>

        <div className="atelier-card rounded-[12px] p-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
            Performa &amp; GPU
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-ink tabular-nums">
            {telemetry.fps} FPS
          </p>
          <p className="mt-1 font-sans text-xs text-ink-secondary">
            Tier: {telemetry.tier} • Blob URLs: {diagnostics.activeBlobUrls}
          </p>
        </div>

        <div className="atelier-card rounded-[12px] p-5 sm:col-span-2 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
              Penyimpanan Lokal (IndexedDB)
            </p>
            <p className="font-mono text-xs text-ink-secondary tabular-nums">
              {usageMb} MB ({usagePct}%) • {diagnostics.totalSessions} sesi •{' '}
              {diagnostics.totalAssets} aset
            </p>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full bg-brass transition-[width] duration-300"
              style={{ width: `${Math.max(usagePct, diagnostics.totalSessions > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Telemetry Log Ring Buffer */}
      <div className="atelier-card rounded-[12px] p-5">
        <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
          Log Telemetri Terbaru ({diagnostics.recentLogs.length})
        </p>
        {diagnostics.recentLogs.length === 0 ? (
          <p className="mt-3 font-sans text-xs text-ink-secondary">
            Belum ada catatan gangguan — sistem berjalan tenang.
          </p>
        ) : (
          <div className="mt-3 max-h-56 overflow-y-auto divide-y divide-hairline">
            {diagnostics.recentLogs.map((log, idx) => (
              <div
                key={log.id ?? `${log.timestamp}-${idx}`}
                className="flex items-start justify-between gap-3 py-2 font-mono text-xs"
              >
                <span className="text-brass">[{log.category}]</span>
                <span className="flex-1 text-ink-secondary">{log.message}</span>
                <span className="text-ink-muted">{log.level}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
