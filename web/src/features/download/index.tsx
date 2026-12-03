import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { PropsWithChildren, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Settings } from '../settings/api';
import { settingQuery } from '../settings/queries';

import DownloadOptions from './components/download-options';
import ProbeResult from './components/probe-result';
import { downloadSchema } from './downloadSchema';
import { downloadQuery } from './queries';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';

export default function DownloadPage() {
  const { t } = useTranslation();
  const settings = useQuery(settingQuery.getSettings());

  if (settings.isPending) {
    return (
      <DownloadPageCard>
        <Loading />
      </DownloadPageCard>
    );
  }

  if (settings.isError) {
    return (
      <DownloadPageCard>
        <div>{settings.error.message}</div>
      </DownloadPageCard>
    );
  }

  if (!settings.data) {
    return (
      <DownloadPageCard>
        <NoData description={t('download.settingsMissing')} />
      </DownloadPageCard>
    );
  }

  return (
    <DownloadPageCard>
      <DownloadPageForm refresh={settings.refetch} settings={settings.data} />
    </DownloadPageCard>
  );
}

interface DownloadPageFormProps {
  settings: Settings;
  refresh: () => void;
}

function DownloadPageForm({ settings, refresh }: DownloadPageFormProps) {
  const { t } = useTranslation();

  const form = useForm({
    resolver: zodResolver(downloadSchema),
    defaultValues: {
      url: '',
      saveDir: settings.saveDir,
      format: settings.format,
      mergeOutputFormat: settings.mergeOutputFormat,
      audioCodec: settings.audioCodec,
      embedThumbnail: settings.embedThumbnail,
      rateLimitKbps: settings.rateLimitKbps,
      cookieFile: settings.cookieFile,
      cookiesFromBrowser: settings.cookiesFromBrowser,
      username: settings.username,
      password: settings.password,
      videoPassword: settings.videoPassword,
    },
    mode: 'onChange',
  });

  const probeMutation = useMutation(downloadQuery.probe());
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

  const submitMutation = useMutation(downloadQuery.submit());
  const onSubmit = form.handleSubmit((values) => {
    const { url, ...overrides } = values;

    submitMutation.mutate(
      {
        urls: selectedUrls.length > 0 ? selectedUrls : [url],
        overrides,
      },
      {
        onSuccess: () => {
          toast.success(t('download.toast.enqueueOk'));
        },
        onError: (error) => {
          toast.error(error instanceof Error ? error.message : t('download.toast.enqueueFailed'));
        },
      }
    );
  });

  return (
    <FormProvider {...form}>
      <DownloadOptions
        refresh={refresh}
        submitDisabled={submitMutation.isPending}
        onProbe={form.handleSubmit((values) => {
          setSelectedUrls([]);
          probeMutation.mutate({ ...values, extractFlat: 'in_playlist' });
        })}
        onSubmit={onSubmit}
      />

      <ProbeResult
        data={probeMutation.data}
        error={probeMutation.error}
        isError={probeMutation.isError}
        isPending={probeMutation.isPending}
        selectedUrls={selectedUrls}
        onSelectedUrlsChange={setSelectedUrls}
      />
    </FormProvider>
  );
}

function DownloadPageCard({ children }: PropsWithChildren) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('download.title')}</h1>
      </div>

      {children}
    </section>
  );
}
