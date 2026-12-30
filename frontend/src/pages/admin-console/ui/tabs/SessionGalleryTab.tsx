import { Eye, EyeSlash, Printer, User } from '@phosphor-icons/react';
import { useCallback, useEffect, useState } from 'react';
import { getSessionAssetByKind } from '#entities/photo-asset/index.ts';
import {
  listRecentSessions,
  type PhotoSessionRecord,
  updatePhotoSession,
} from '#entities/photo-session/index.ts';
import { dispatchPrintJob } from '#features/print-dispatcher/index.ts';
import { VoiceNotePlayerPill } from '#features/voice-note/index.ts';
import { blobManager } from '#shared/lib/index.ts';

const ADMIN_VN_SCOPE = 'admin-session-gallery-vn';

export function SessionGalleryTab() {
  const [sessions, setSessions] = useState<PhotoSessionRecord[]>([]);
  const [voiceUrls, setVoiceUrls] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await listRecentSessions(60);
      setSessions(list);
      const vnMap: Record<string, string> = {};
      blobManager.revokeSessionUrls(ADMIN_VN_SCOPE);
      for (const s of list) {
        const vn = await getSessionAssetByKind(s.id, 'VOICE_NOTE_AUDIO');
        if (vn) {
          vnMap[s.id] = blobManager.create(vn.blob, ADMIN_VN_SCOPE);
        }
      }
      setVoiceUrls(vnMap);
    } catch {
      setSessions([]);
      setVoiceUrls({});
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      blobManager.revokeSessionUrls(ADMIN_VN_SCOPE);
    };
  }, [load]);

  const normalized = query.trim().toLowerCase();
  const filtered = sessions.filter(
    (s) =>
      s.shortCode.toLowerCase().includes(normalized) ||
      (s.guestName ?? '').toLowerCase().includes(normalized),
  );

  const handleReprint = async (session: PhotoSessionRecord) => {
    try {
      const printAsset = await getSessionAssetByKind(session.id, 'COMPOSITE_PRINT_300DPI');
      if (!printAsset) {
        setNotice(`Aset cetak 300 DPI tidak ditemukan untuk ${session.shortCode}.`);
        return;
      }
      await dispatchPrintJob({
        sessionId: session.id,
        format: session.mode === 'strip_2x6' ? '2x6_CUT' : '4R',
        copies: 1,
        printBlob: printAsset.blob,
      });
      setNotice(`Cetak ulang dikirim untuk ${session.shortCode}.`);
    } catch {
      setNotice('Gagal mengakses penyimpanan lokal.');
    }
  };

  const handleToggleWall = async (session: PhotoSessionRecord) => {
    await updatePhotoSession(session.id, { allowLiveWall: !session.allowLiveWall });
    await load();
  };

  return (
    <section className="atelier-card flex flex-col gap-4 rounded-[12px] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-sans text-sm font-semibold text-ink">
          Galeri Sesi &amp; Voice Note ({filtered.length})
        </h3>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama tamu atau kode..."
          className="min-h-11 w-full max-w-xs rounded-[8px] border border-hairline bg-elevated px-3.5 font-mono text-xs text-ink"
        />
      </div>

      {notice && <p className="font-sans text-xs font-medium text-ready">{notice}</p>}

      {filtered.length === 0 ? (
        <p className="py-8 text-center font-sans text-sm text-ink-secondary">
          Belum ada sesi foto lokal tersimpan.
        </p>
      ) : (
        <ul className="divide-y divide-hairline">
          {filtered.map((s) => (
            <li key={s.id} className="flex flex-col gap-2.5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-ink">
                    <User size={15} weight="regular" className="text-brass" />
                    <span>{s.guestName || 'Tamu Tanpa Nama'}</span>
                    <span className="font-mono text-xs font-normal text-ink-muted">
                      ({s.shortCode})
                    </span>
                  </p>
                  <p className="font-sans text-xs text-ink-secondary">
                    {s.mode} • {s.templateId} • Sync: {s.syncStatus}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleWall(s)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-xs font-medium text-ink"
                  >
                    {s.allowLiveWall ? <Eye size={16} /> : <EyeSlash size={16} />}
                    <span>{s.allowLiveWall ? 'Live Wall ON' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReprint(s)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border border-brass bg-brass/12 px-3 font-sans text-xs font-semibold text-ink"
                  >
                    <Printer size={16} className="text-brass" />
                    <span>Cetak Ulang</span>
                  </button>
                </div>
              </div>
              {voiceUrls[s.id] && (
                <VoiceNotePlayerPill
                  src={voiceUrls[s.id]}
                  guestName={s.guestName}
                  label="Voice Note Tamu"
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
