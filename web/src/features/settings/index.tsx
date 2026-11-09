import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import AdvancedSection from './components/advanced-section';
import EngineSection from './components/engine-section';
import NetworkSection from './components/network-section';
import OptionsSection from './components/options-section';
import StorageSection from './components/storage-section';
import { useSettingsStore } from './stores';

import NoData from '@/components/empty/no-data';
import { Button } from '@/components/ui/button';

function loadErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export default function SettingsPage() {
  const { t } = useTranslation();

  const draft = useSettingsStore((state) => state.draft);
  const saving = useSettingsStore((state) => state.saving);

  const load = useSettingsStore((state) => state.load);
  const save = useSettingsStore((state) => state.save);

  const restoreDefaults = useSettingsStore((state) => state.restoreDefaults);

  useEffect(() => {
    void load().catch((error: unknown) => {
      toast.error(loadErrorMessage(error, t('action.loadFailed')));
    });
  }, [load, t]);

  const handleSave = async () => {
    try {
      await save();
      toast.success(t('action.saveSucceeded'));
    } catch (error) {
      toast.error(loadErrorMessage(error, t('action.saveFailed')));
    }
  };

  const handleRestore = async () => {
    try {
      await restoreDefaults();
      toast.success(t('action.restoreDefaultsPending'));
    } catch (error) {
      toast.error(loadErrorMessage(error, t('action.loadFailed')));
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('settings.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('settings.description')}</p>
      </div>

      {draft ? (
        <>
          <StorageSection />
          <OptionsSection />
          <EngineSection />
          <NetworkSection />
          <AdvancedSection />

          <div className="sticky bottom-0 flex justify-end gap-2 bg-background p-2">
            <Button type="button" variant="ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              {t('action.backToTop')}
            </Button>
            <Button disabled={saving} type="button" variant="outline" onClick={handleRestore}>
              {t('action.restoreDefaults')}
            </Button>
            <Button disabled={saving} type="button" onClick={handleSave}>
              {t('action.save')}
            </Button>
          </div>
        </>
      ) : (
        <NoData />
      )}
    </section>
  );
}
