import { CheckCircle, EnvelopeSimple, Printer, WhatsappLogo } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { dispatchPrintJob, usePrintBridgeStore } from '#features/print-dispatcher/index.ts';
import { queueGuestDelivery, resolveShareUrl } from '#features/qr-delivery/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import {
  CopyCounterStepper,
  EditorialButton,
  QrMonogramCard,
  StatusDot,
  VirtualTouchKeyboard,
} from '#shared/ui/index.ts';

export interface PrintSharePanelProps {
  sessionId: string;
  shortCode: string;
  format: '4R' | '2x6_CUT';
  printBlob: Blob | null;
  copies: number;
  onCopiesChange: (next: number) => void;
  publicShareUrl?: string;
}

export function PrintSharePanel({
  sessionId,
  shortCode,
  format,
  printBlob,
  copies,
  onCopiesChange,
  publicShareUrl,
}: PrintSharePanelProps) {
  const { t } = useTranslation();
  const maxCopies = useWeddingEventStore((s) => s.config.maxPrintCopiesPerSession);
  const paperRemaining = useWeddingEventStore((s) => s.config.paperRemaining);
  const activeJob = usePrintBridgeStore((s) => s.activeJob);

  const [shareChannel, setShareChannel] = useState<'none' | 'whatsapp' | 'email'>('none');
  const [recipient, setRecipient] = useState('');
  const [showMobileKeypad, setShowMobileKeypad] = useState(false);
  const [sendFeedback, setSendFeedback] = useState<string | null>(null);

  const shareUrl = resolveShareUrl(shortCode, publicShareUrl);
  const isPrinting =
    activeJob?.status === 'SPOOLING' ||
    activeJob?.status === 'PRINTING' ||
    activeJob?.status === 'CUTTING';
  const paperEmpty = paperRemaining <= 0;

  const handlePrint = async () => {
    if (!printBlob || paperEmpty || isPrinting) return;
    soundEngine.playTap();
    await dispatchPrintJob({
      sessionId,
      format,
      copies,
      printBlob,
    });
  };

  const handleSendShare = () => {
    if (shareChannel === 'none') return;
    const res = queueGuestDelivery(sessionId, shortCode, shareChannel, recipient);
    if (!res.ok) {
      setSendFeedback(res.error ?? 'Format belum sesuai');
      return;
    }
    soundEngine.playChime();
    setRecipient(''); // Immediate PII wipe from DOM/memory
    setShareChannel('none');
    setSendFeedback(t('delivery.sentSuccess'));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Studio Print Card */}
      <section className="atelier-card rounded-[14px] p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-medium text-ink">{t('delivery.printTitle')}</h3>
          <StatusDot
            intent={paperEmpty ? 'warning' : 'ready'}
            label={paperEmpty ? 'Isi Kertas' : `Sisa: ${paperRemaining}`}
          />
        </div>

        {paperEmpty ? (
          <p className="mt-4 rounded-[8px] border border-warning/35 bg-warning/10 p-3 font-sans text-sm leading-relaxed text-ink">
            {t('errors.paperOut')}
          </p>
        ) : (
          <>
            <div className="mt-5">
              <CopyCounterStepper
                value={copies}
                max={maxCopies}
                paperRemaining={paperRemaining}
                label={t('delivery.copiesLabel')}
                onChange={(next) => {
                  soundEngine.playTap();
                  onCopiesChange(next);
                }}
              />
            </div>

            <EditorialButton
              intent="primary"
              size="lg"
              loading={isPrinting}
              disabled={!printBlob || paperEmpty}
              leftIcon={<Printer size={20} weight="regular" />}
              onClick={handlePrint}
              className="mt-5 w-full"
            >
              {isPrinting
                ? t('delivery.printing', { eta: activeJob?.etaSeconds ?? 8 })
                : t('delivery.printCta')}
            </EditorialButton>

            {activeJob?.status === 'DONE' && (
              <p className="mt-3 flex items-center justify-center gap-2 font-sans text-sm font-medium text-ready">
                <CheckCircle size={18} weight="fill" />
                <span>{t('delivery.printed')}</span>
              </p>
            )}
          </>
        )}
      </section>

      {/* QR & Optional WA/Email Share Card */}
      <section className="atelier-card flex flex-col items-center gap-4 rounded-[14px] p-4 sm:p-6">
        <QrMonogramCard
          value={shareUrl}
          shortCode={shortCode}
          caption={t('delivery.qrCaption')}
          size={196}
        />

        <div className="grid w-full grid-cols-2 gap-3">
          <EditorialButton
            intent={shareChannel === 'whatsapp' ? 'primary' : 'secondary'}
            size="md"
            leftIcon={<WhatsappLogo size={18} weight="regular" />}
            onClick={() => {
              setSendFeedback(null);
              setRecipient('');
              setShareChannel(shareChannel === 'whatsapp' ? 'none' : 'whatsapp');
            }}
          >
            WhatsApp
          </EditorialButton>
          <EditorialButton
            intent={shareChannel === 'email' ? 'primary' : 'secondary'}
            size="md"
            leftIcon={<EnvelopeSimple size={18} weight="regular" />}
            onClick={() => {
              setSendFeedback(null);
              setRecipient('');
              setShareChannel(shareChannel === 'email' ? 'none' : 'email');
            }}
          >
            Email
          </EditorialButton>
        </div>

        {shareChannel !== 'none' && (
          <div className="w-full space-y-3 rounded-[10px] border border-hairline bg-subtle p-3.5 sm:p-4">
            <input
              type={shareChannel === 'email' ? 'email' : 'tel'}
              inputMode={shareChannel === 'email' ? 'email' : 'tel'}
              autoComplete={shareChannel === 'email' ? 'email' : 'tel'}
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={shareChannel === 'whatsapp' ? '0812...' : 'nama@email.com'}
              className="min-h-12 w-full rounded-[8px] border border-hairline bg-elevated px-3.5 font-mono text-sm text-ink outline-none focus:border-brass sm:px-4"
            />
            <button
              type="button"
              onClick={() => setShowMobileKeypad((prev) => !prev)}
              className="text-left font-mono text-[11px] tracking-[0.08em] text-ink-muted underline underline-offset-4 md:hidden"
            >
              {showMobileKeypad ? 'Sembunyikan keyboard layar' : 'Gunakan keyboard layar kiosk'}
            </button>
            <div className={showMobileKeypad ? 'block' : 'hidden md:block'}>
              <VirtualTouchKeyboard
                mode={shareChannel === 'whatsapp' ? 'phone' : 'email'}
                value={recipient}
                onChange={setRecipient}
              />
            </div>
            <EditorialButton
              intent="primary"
              size="md"
              onClick={handleSendShare}
              className="w-full"
            >
              {t('delivery.sendCta')}
            </EditorialButton>
          </div>
        )}

        {sendFeedback && <p className="font-sans text-xs font-medium text-ready">{sendFeedback}</p>}
      </section>
    </div>
  );
}
