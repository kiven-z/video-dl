import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { downloadSchema } from '../../downloadSchema';

import DownloadOptionsAccess from './access';
import DownloadOptionsSettings from './settings';
import DownloadOptionsUrl from './url';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings } from '@/features/settings/api';
import { settingQuery } from '@/features/settings/queries';
import { PropsWithChildren } from '@/type/type';

export default function DownloadOptions() {
  const { t } = useTranslation();
  const settings = useQuery(settingQuery.getSettings());

  if (settings.isPending || !settings.data) {
    return (
      <DownloadOptionsCard>
        <Loading />
      </DownloadOptionsCard>
    );
  }

  if (settings.isError) {
    return (
      <DownloadOptionsCard>
        <div>{t('error.withMessage', { message: settings.error.message })}</div>
      </DownloadOptionsCard>
    );
  }

  return <DownloadOptionsForm settings={settings.data} />;
}

interface DownloadOptionsFormProps {
  settings: Settings;
}

function DownloadOptionsForm({ settings }: DownloadOptionsFormProps) {
  const tabs = [
    { value: 'url', name: '视频地址', component: <DownloadOptionsUrl /> },
    { value: 'settings', name: '设置', component: <DownloadOptionsSettings /> },
    { value: 'access', name: '访问权限', component: <DownloadOptionsAccess /> },
  ];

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

  return (
    <DownloadOptionsCard>
      <form className="flex flex-col gap-4">
        <FormProvider {...form}>
          <Tabs defaultValue={tabs[0].value}>
            <TabsList className="sticky top-0 z-100 w-full bg-secondary">
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                {tab.component}
              </TabsContent>
            ))}
          </Tabs>
        </FormProvider>

        <div className="flex justify-end">
          <Button>开始解析</Button>
        </div>
      </form>
    </DownloadOptionsCard>
  );
}

function DownloadOptionsCard({ children }: PropsWithChildren) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>下载选项</CardTitle>
      </CardHeader>

      {children}
    </Card>
  );
}
