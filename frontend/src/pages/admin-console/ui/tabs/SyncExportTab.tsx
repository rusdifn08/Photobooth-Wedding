import { ArrowsClockwise, DownloadSimple, Trash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  buildEmergencyArchiveBlob,
  pruneSyncedStorage,
  triggerBrowserDownload,
} from '#features/admin-diagnostics/index.ts';
import { processPendingSyncQueue } from '#features/offline-sync-queue/index.ts';
import { EditorialButton } from '#shared/ui/index.ts';

export function SyncExportTab() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleForceSync = async () => {
    setBusy(true);
    setStatusMessage('Memproses antrean sinkronisasi lokal...');
    try {
      const res = await processPendingSyncQueue();
      setStatusMessage(`Selesai: ${res.syncedCount} diproses, ${res.failedCount} gagal.`);
    } finally {
      setBusy(false);
    }
  };

  const handlePrune = async () => {
    setBusy(true);
    try {
      const removed = await pruneSyncedStorage();
      setStatusMessage(`Membersihkan ${removed} aset Blob yang sudah tersinkron.`);
    } finally {
      setBusy(false);
    }
  };

  const handleExportZip = async () => {
    setBusy(true);
    setProgressPct(5);
    setStatusMessage('Mengemas arsip .ZIP dari penyimpanan lokal...');
    try {
      const res = await buildEmergencyArchiveBlob(setProgressPct);
      const stamp = new Date().toISOString().slice(0, 10);
      triggerBrowserDownload(res.blob, `rusdi-risa-photobooth-${stamp}.zip`);
      setStatusMessage(
        `Arsip siap (${res.fileCount} file, ${(res.totalBytes / 1024).toFixed(1)} KB).`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="atelier-card rounded-[12px] p-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-brass uppercase">
          Emergency Local Backup
        </p>
        <h3 className="mt-1 font-display text-3xl font-medium text-ink">
          Arsip Lengkap Pernikahan (.ZIP)
        </h3>
        <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
          Mengemas seluruh manifest sesi, foto mentah, hasil cetak 300 DPI, dan tanda tangan
          langsung dari browser tanpa memerlukan koneksi internet.
        </p>

        {progressPct > 0 && (
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full bg-brass transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <EditorialButton
          intent="primary"
          size="lg"
          loading={busy}
          leftIcon={<DownloadSimple size={20} weight="regular" />}
          onClick={() => void handleExportZip()}
          className="mt-5"
        >
          {t('admin.exportZip')}
        </EditorialButton>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <EditorialButton
          intent="secondary"
          size="lg"
          disabled={busy}
          leftIcon={<ArrowsClockwise size={20} weight="regular" className="text-brass" />}
          onClick={() => void handleForceSync()}
        >
          {t('admin.forceSync')}
        </EditorialButton>
        <EditorialButton
          intent="secondary"
          size="lg"
          disabled={busy}
          leftIcon={<Trash size={20} weight="regular" className="text-danger" />}
          onClick={() => void handlePrune()}
        >
          Bersihkan Cache Sync
        </EditorialButton>
      </div>

      {statusMessage && (
        <p className="rounded-[8px] border border-hairline bg-elevated px-4 py-3 font-mono text-xs text-ready">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
