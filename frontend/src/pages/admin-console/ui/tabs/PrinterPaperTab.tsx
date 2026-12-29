import { ArrowsClockwise, Printer } from '@phosphor-icons/react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listRecentPrintJobs, type PrintJobAuditRecord } from '#entities/print-job/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { dispatchPrintJob } from '#features/print-dispatcher/index.ts';
import { CopyCounterStepper, EditorialButton, StatusDot } from '#shared/ui/index.ts';

export function PrinterPaperTab() {
  const { t } = useTranslation();
  const config = useWeddingEventStore((s) => s.config);
  const updateConfig = useWeddingEventStore((s) => s.updateConfig);
  const resetPaperRoll = useWeddingEventStore((s) => s.resetPaperRoll);
  const [jobs, setJobs] = useState<PrintJobAuditRecord[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    try {
      setJobs(await listRecentPrintJobs(15));
    } catch {
      setJobs([]);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const handleTestPrint = async () => {
    const dummy = new Blob(['calibration-4r-test'], { type: 'image/jpeg' });
    await dispatchPrintJob({
      sessionId: 'calibration-test',
      format: '4R',
      copies: 1,
      printBlob: dummy,
    });
    setFeedback('Cetak kalibrasi dikirim ke antrean.');
    void loadJobs();
  };

  const paperIntent =
    config.paperRemaining <= 10 ? 'danger' : config.paperRemaining <= 30 ? 'warning' : 'ready';

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <section className="atelier-card rounded-[12px] p-6">
          <p className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
            Gulungan Kertas Aktif
          </p>
          <p className="mt-2 font-display text-5xl font-medium text-ink tabular-nums">
            {config.paperRemaining}
          </p>
          <div className="mt-2">
            <StatusDot intent={paperIntent} label="Lembar 4R Tersisa" />
          </div>
          <EditorialButton
            intent="primary"
            size="md"
            leftIcon={<ArrowsClockwise size={18} weight="regular" />}
            onClick={() => {
              resetPaperRoll(700);
              setFeedback('Counter kertas direset ke 700 lembar.');
            }}
            className="mt-5 w-full"
          >
            {t('admin.resetRoll')}
          </EditorialButton>
        </section>

        <section className="atelier-card flex flex-col justify-between gap-5 rounded-[12px] p-6">
          <CopyCounterStepper
            label="Maks Cetak Per Sesi Tamu"
            value={config.maxPrintCopiesPerSession}
            min={1}
            max={6}
            onChange={(next) => updateConfig({ maxPrintCopiesPerSession: next })}
          />
          <EditorialButton
            intent="secondary"
            size="md"
            leftIcon={<Printer size={18} weight="regular" className="text-brass" />}
            onClick={() => void handleTestPrint()}
            className="w-full"
          >
            Tes Cetak Kalibrasi (4R)
          </EditorialButton>
          {feedback && <p className="font-sans text-xs font-medium text-ready">{feedback}</p>}
        </section>
      </div>

      <section className="atelier-card rounded-[12px] p-5">
        <h3 className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
          Riwayat Cetak Terbaru ({jobs.length})
        </h3>
        {jobs.length === 0 ? (
          <p className="mt-3 font-sans text-xs text-ink-secondary">Belum ada riwayat cetak.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline">
            {jobs.map((job) => (
              <li key={job.id} className="flex items-center justify-between py-2.5 text-xs">
                <span className="font-mono text-ink">{job.sessionId.slice(0, 12)}</span>
                <span className="font-sans text-ink-secondary">
                  {job.copies}× • {job.printerName}
                </span>
                <span className="font-mono font-medium text-brass">{job.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
