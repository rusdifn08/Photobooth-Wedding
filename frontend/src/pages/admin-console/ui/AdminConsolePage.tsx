import {
  ArrowLeft,
  CloudArrowUp,
  Heartbeat,
  Images,
  Palette,
  Printer,
  Television,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AdminConsoleShell, type AdminNavTab, EditorialButton } from '#shared/ui/index.ts';
import { HealthTab } from './tabs/HealthTab.tsx';
import { PrinterPaperTab } from './tabs/PrinterPaperTab.tsx';
import { SessionGalleryTab } from './tabs/SessionGalleryTab.tsx';
import { SyncExportTab } from './tabs/SyncExportTab.tsx';
import { ThemeTemplatesTab } from './tabs/ThemeTemplatesTab.tsx';

export interface AdminConsolePageProps {
  onReturnToKiosk?: () => void;
  onOpenLiveWall?: () => void;
}

export function AdminConsolePage({ onReturnToKiosk, onOpenLiveWall }: AdminConsolePageProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('health');

  const tabs: AdminNavTab[] = [
    { id: 'health', label: t('admin.tabs.health'), icon: <Heartbeat size={18} weight="light" /> },
    { id: 'printer', label: t('admin.tabs.printer'), icon: <Printer size={18} weight="light" /> },
    { id: 'theme', label: t('admin.tabs.theme'), icon: <Palette size={18} weight="light" /> },
    { id: 'gallery', label: t('admin.tabs.gallery'), icon: <Images size={18} weight="light" /> },
    { id: 'sync', label: t('admin.tabs.sync'), icon: <CloudArrowUp size={18} weight="light" /> },
  ];

  return (
    <AdminConsoleShell
      title={t('admin.title')}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={
        <>
          {onOpenLiveWall && (
            <EditorialButton
              intent="secondary"
              size="md"
              leftIcon={<Television size={18} weight="light" className="text-brass" />}
              onClick={onOpenLiveWall}
            >
              Live Wall
            </EditorialButton>
          )}
          {onReturnToKiosk && (
            <EditorialButton
              intent="primary"
              size="md"
              leftIcon={<ArrowLeft size={18} weight="regular" />}
              onClick={onReturnToKiosk}
            >
              Kiosk
            </EditorialButton>
          )}
        </>
      }
    >
      {activeTab === 'health' && <HealthTab />}
      {activeTab === 'printer' && <PrinterPaperTab />}
      {activeTab === 'theme' && <ThemeTemplatesTab />}
      {activeTab === 'gallery' && <SessionGalleryTab />}
      {activeTab === 'sync' && <SyncExportTab />}
    </AdminConsoleShell>
  );
}
