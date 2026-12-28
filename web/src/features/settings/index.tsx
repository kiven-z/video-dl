import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { saveSettings, Settings, updateDefaultSettings } from './api';
import AccessSection from './components/access-section';
import FormatSection from './components/format-section';
import NetworkSection from './components/network-section';
import OutputSection from './components/output-section';
import RuntimeSection from './components/runtime-section';
import SubtitleSection from './components/subtitle-section';
import { settingQuery } from './queries';
import { createSettingsSchema } from './schema';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { PropsWithChildren } from '@/type/type';

export default function SettingsPage() {
  const { t } = useTranslation();
  const settings = useQuery(settingQuery.getSettings());

  if (settings.isPending || !settings.data) {
    return (
      <SettingsCard refetch={settings.refetch}>
        <Loading />
      </SettingsCard>
    );
  }

  if (settings.isError) {
    return (
      <SettingsCard refetch={settings.refetch}>
        <div>{t('error.withMessage', { message: settings.error.message })}</div>
      </SettingsCard>
    );
  }

  return <SettingsForm refetch={settings.refetch} settings={settings.data} />;
}

interface SettingsFormProps {
  settings: Settings;
  refetch: () => void;
}

function SettingsForm({ settings, refetch }: SettingsFormProps) {
  const { t } = useTranslation();
  const { confirm } = useDialog();

  const form = useForm<Settings>({
    resolver: zodResolver(
      createSettingsSchema({
        concurrentTasksMin: t('settings.network.concurrentTasksMin', { min: 1 }),
        concurrentTasksMax: t('settings.network.concurrentTasksMax', { max: 20 }),
      })
    ),
    defaultValues: settings,
    values: settings,
    mode: 'onChange',
  });

  const restoreDefault = useMutation({
    mutationFn: updateDefaultSettings,
    async onSuccess() {
      await queryClient.invalidateQueries({ queryKey: settingQuery.getSettings().queryKey });
      toast.success(t('action.saveSucceeded'));
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('action.saveFailed'));
    },
  });

  const save = useMutation({
    mutationFn: saveSettings,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingQuery.getSettings().queryKey, saved);
      toast.success(t('action.saveSucceeded'));
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : t('action.saveFailed'));
    },
  });

  return (
    <SettingsCard refetch={refetch}>
      <form className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
        <FormProvider {...form}>
          <OutputSection />
          <FormatSection />
          <SubtitleSection />
          <AccessSection />
          <NetworkSection />
          <RuntimeSection />
        </FormProvider>

        <div className="sticky bottom-0 flex justify-end gap-2 bg-background p-2">
          <Button type="button" variant="outline" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {t('action.backToTop')}
          </Button>

          <Button type="button" variant="outline" onClick={() => refetch()}>
            {t('action.reload')}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              confirm({
                title: t('action.restoreDefaults'),
                content: t('action.restoreDefaultsConfirm'),
                async onOk() {
                  await restoreDefault.mutateAsync();
                },
              });
            }}
          >
            {t('action.restoreDefaults')}
          </Button>

          <Button disabled={save.isPending} type="submit">
            {t('action.save')}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

interface SettingsCardProps extends PropsWithChildren {
  refetch: () => void;
}

function SettingsCard({ children, refetch }: SettingsCardProps) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('routes.settings')}</h1>
        <Button onClick={refetch}>{t('action.reload')}</Button>
      </div>

      {children}
    </section>
  );
}
