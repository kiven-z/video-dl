import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Settings } from './api';
import AccessSection from './components/access-section';
import FormatSection from './components/format-section';
import NetworkSection from './components/network-section';
import OutputSection from './components/output-section';
import RuntimeSection from './components/runtime-section';
import SubtitleSection from './components/subtitle-section';
import { settingQuery } from './queries';
import { settingsSchema } from './schema';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { isFetching, isError, error, data, refetch } = useQuery(settingQuery.getSettings());

  if (isFetching) {
    return (
      <SettingsCard refetch={refetch}>
        <Loading />
      </SettingsCard>
    );
  }

  if (isError) {
    return (
      <SettingsCard refetch={refetch}>
        <div>{t('error.withMessage', { message: error.message })}</div>
      </SettingsCard>
    );
  }

  if (!data) {
    return (
      <SettingsCard refetch={refetch}>
        <Loading />
      </SettingsCard>
    );
  }

  return <SettingsForm refetch={refetch} settings={data} />;
}

interface SettingsFormProps {
  settings: Settings;
  refetch: () => void;
}

function SettingsForm({ settings, refetch }: SettingsFormProps) {
  const form = useForm<Settings>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
    values: settings,
    mode: 'onChange',
  });

  return (
    <SettingsCard refetch={refetch}>
      <FormProvider {...form}>
        <OutputSection />
        <FormatSection />
        <SubtitleSection />
        <AccessSection />
        <NetworkSection />
        <RuntimeSection />
      </FormProvider>
    </SettingsCard>
  );
}

interface SettingsCardProps {
  children: React.ReactNode;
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

      <div className="sticky bottom-0 flex justify-end gap-2 bg-background p-2">
        <Button variant="outline">{t('action.backToTop')}</Button>
        <Button variant="outline">{t('action.restoreDefaults')}</Button>
        <Button>{t('action.save')}</Button>
      </div>
    </section>
  );
}
