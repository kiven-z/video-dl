import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import DownloadOptionsAccess from './access';
import DownloadOptionsSettings from './settings';
import DownloadOptionsUrl from './url';

import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DownloadOptionsProps {
  submitDisabled: boolean;
  onProbe: () => void;
  refresh: () => void;
  onSubmit: () => void;
}

export default function DownloadOptions({ submitDisabled, onProbe, refresh, onSubmit }: DownloadOptionsProps) {
  const { t } = useTranslation();
  const dialog = useDialog();

  const tabs = [
    { value: 'url', name: t('download.url.label'), component: <DownloadOptionsUrl /> },
    { value: 'settings', name: t('download.tabs.settings'), component: <DownloadOptionsSettings /> },
    { value: 'access', name: t('download.tabs.access'), component: <DownloadOptionsAccess /> },
  ];

  const onRefresh = () => {
    dialog.warning({
      title: t('download.options.refresh'),
      content: t('download.options.refreshConfirm'),
      onOk: () => {
        refresh();
        toast.success(t('download.options.refreshOk'));
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t('download.options.title')}</span>

          <Button type="button" variant="outline" onClick={onRefresh}>
            {t('download.options.refresh')}
          </Button>
        </CardTitle>
      </CardHeader>

      <form className="flex flex-col gap-4" onSubmit={onProbe}>
        <Tabs defaultValue={tabs[0].value}>
          <TabsList className="sticky top-0 w-full bg-secondary">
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

        <div className="flex justify-end gap-2">
          <Button type="submit">{t('download.url.start')}</Button>
          <Button disabled={submitDisabled} type="button" onClick={onSubmit}>
            {t('download.url.submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
