import { InfoIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useSettingsStore } from '../settings/stores';

import DownloadOptions from './components/download-options';
import DownloadUrl from './components/download-url';
import ProbeResult from './components/probe-result';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useProbeResultStore } from '@/features/download/stores/probe-result.ts';
import { requestDownload } from '@/features/download/api';

function DownloadPage() {
  const { t } = useTranslation();

  const draftSettings = useSettingsStore((state) => state.draft);
  const loadSettings = useSettingsStore((state) => state.load);

  const webpageUrl = useProbeResultStore((state) => state.webpageUrl);
  const loading = useProbeResultStore((state) => state.loading);
  const result = useProbeResultStore((state) => state.result);
  const overrides = useProbeResultStore((state) => state.overrides);
  const selectedUrls = useProbeResultStore((state) => state.selectedUrls);
  const resetOverrides = useProbeResultStore((state) => state.resetOverrides);

  useEffect(() => {
    void loadSettings();
  }, []);

  const download = async () => {
    let urls: string[];

    if (result == null || result._type === 'video') {
      if (!webpageUrl.trim()) {
        toast.error('请输入下载地址');

        return;
      }

      urls = [webpageUrl];
    } else {
      if (selectedUrls.length === 0) {
        toast.error('请至少勾选一个播放列表条目');

        return;
      }

      urls = selectedUrls;
    }

    try {
      await requestDownload({
        urls,
        ydl_opts: { ...draftSettings, ...overrides },
      });

      toast.success('下载请求成功');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '下载请求失败');
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('download.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('download.description')}</p>
        <Alert>
          <InfoIcon />
          <AlertTitle>检测到重复 URL</AlertTitle>
          <AlertDescription>播放列表中存在重复的 URL，可能导致重复下载</AlertDescription>
        </Alert>
      </div>

      <DownloadUrl />
      <ProbeResult />
      <DownloadOptions />

      <div className="sticky bottom-0 z-100 flex justify-end gap-2 bg-muted p-2">
        <Button disabled={loading} variant="outline" onClick={resetOverrides}>
          清空覆盖
        </Button>
        <Button disabled={loading} onClick={download}>
          下载
        </Button>
      </div>
    </section>
  );
}
export default DownloadPage;
