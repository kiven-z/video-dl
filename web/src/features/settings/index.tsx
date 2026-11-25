import type { Settings } from './types';
import type { SettingsFormValues } from './validation';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import EngineSection from './components/engine-section';
import NetworkSection from './components/network-section';
import OptionsSection from './components/options-section';
import StorageSection from './components/storage-section';
import { useSettingsStore } from './stores';
import { createSettingsSchema } from './validation';

import { useDialog } from '@/components/dialog';
import NoData from '@/components/empty/no-data';
import { Button } from '@/components/ui/button';

interface SettingsFormProps {
  draft: Settings;
}

function SettingsForm({ draft }: SettingsFormProps) {
  const { t } = useTranslation();

  const dialog = useDialog();

  const saving = useSettingsStore((state) => state.saving);
  const save = useSettingsStore((state) => state.save);
  const restoreDefaults = useSettingsStore((state) => state.restoreDefaults);

  const schema = useMemo(() => createSettingsSchema(t), [t]);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: draft,
    mode: 'onBlur',
  });

  useEffect(() => {
    form.reset(draft);
  }, [draft, form]);

  const handleSave = async (data: SettingsFormValues) => {
    try {
      await save(data);
      toast.success(t('action.saveSucceeded'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.saveFailed'));
    }
  };

  const handleRestore = () => {
    dialog.confirm({
      title: t('settings.confirmRestore.title'),
      content: t('settings.confirmRestore.description'),
      okText: t('action.restoreDefaults'),
      onOk: async () => {
        try {
          await restoreDefaults();
          toast.success(t('action.restoreDefaultsPending'));
        } catch (error) {
          toast.error(error instanceof Error ? error.message : t('action.loadFailed'));
          throw error;
        }
      },
    });
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSave)}>
      <StorageSection form={form} />
      <OptionsSection form={form} />
      <EngineSection form={form} />
      <NetworkSection form={form} />

      <div className="sticky bottom-0 flex justify-end gap-2 bg-background p-2">
        <Button type="button" variant="ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          {t('action.backToTop')}
        </Button>
        <Button disabled={saving} type="button" variant="outline" onClick={handleRestore}>
          {t('action.restoreDefaults')}
        </Button>
        <Button disabled={saving} type="submit">
          {t('action.save')}
        </Button>
      </div>
    </form>
  );
}

function SettingsPage() {
  const { t } = useTranslation();

  const draft = useSettingsStore((state) => state.draft);
  const load = useSettingsStore((state) => state.load);

  useEffect(() => {
    void load().catch((error: unknown) => {
      toast.error(error instanceof Error ? error.message : t('action.loadFailed'));
    });
  }, [load, t]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('settings.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('settings.description')}</p>
      </div>

      {draft ? <SettingsForm draft={draft} /> : <NoData />}
    </section>
  );
}

export default SettingsPage;
