import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import DownloadSection from './components/download-section';
import NetworkSection from './components/network-section';
import StorageSection from './components/storage-section';
import { useSettingsStore } from './settings-store';

import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const { t } = useTranslation();
  const status = useSettingsStore((state) => state.status);
  const load = useSettingsStore((state) => state.load);
  const save = useSettingsStore((state) => state.save);
  const reset = useSettingsStore((state) => state.reset);

  useEffect(() => {
    const run = async () => {
      try {
        await load();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t('action.loadFailed'));
      }
    };

    void run();
  }, [load, t]);

  const handleSave = async () => {
    try {
      await save();
      toast.success(t('action.saveSucceeded'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.saveFailed'));
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('settings.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('settings.description')}</p>
      </div>

      <StorageSection />
      <DownloadSection />
      <NetworkSection />

      <div className="flex justify-end gap-2">
        <Button disabled={status} type="button" variant="outline" onClick={reset}>
          {t('action.restoreDefaults')}
        </Button>
        <Button disabled={status} type="button" onClick={handleSave}>
          {t('action.save')}
        </Button>
      </div>
    </section>
  );
}
