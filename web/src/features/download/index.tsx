import { InfoIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import DownloadOptions from './components/download-options';
import DownloadUrl from './components/download-url';
import ProbeResult from './components/probe-result';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { requestDownload } from '@/features/download/api';
import { useProbeResultStore } from '@/features/download/stores/probe-result.ts';

function DownloadPage() {
  useTranslation();

  const loading = useProbeResultStore((state) => state.loading);
  const result = useProbeResultStore((state) => state.result);
  const overrides = useProbeResultStore((state) => state.overrides);
  const selectedUrls = useProbeResultStore((state) => state.selectedUrls);
  const resetOverrides = useProbeResultStore((state) => state.resetOverrides);

  useEffect(() => {
    void resetOverrides();
  }, []);

  const download = async () => {
    let urls: string[];

    if ((result?.entries?.length ?? 0) > 0) {
      if (selectedUrls.length === 0) {
        toast.error('请至少勾选一个播放列表条目');

        return;
      }

      urls = selectedUrls;
    } else {
      const url = (result?.webpage_url ?? result?.url)?.trim();

      if (!url) {
        toast.error('请先解析下载地址');

        return;
      }

      urls = [url];
    }

    try {
      await requestDownload({
        urls,
        overrides,
      });

      toast.success('下载请求成功');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '下载请求失败');
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <Alert>
        <InfoIcon />
        <AlertTitle>重复 URL 说明</AlertTitle>
        <AlertDescription>播放列表中存在重复的 URL，可能导致重复下载</AlertDescription>
      </Alert>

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
