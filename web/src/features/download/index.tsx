import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useSettingsStore } from '../settings/stores';

import DownloadOptions from './components/download-options';
import DownloadUrl from './components/download-url';
import ProbeResult from './components/probe-result';

import { Button } from '@/components/ui/button';
import { useProbeResultStore } from '@/features/download/stores/probe-result.ts';
function DownloadPage() {
  const { t } = useTranslation();

  const draftSettings = useSettingsStore((state) => state.draft);
  const loadSettings = useSettingsStore((state) => state.load);

  const webpageUrl = useProbeResultStore((state) => state.webpageUrl);
  const loading = useProbeResultStore((state) => state.loading);
  const result = useProbeResultStore((state) => state.result);
  const overrides = useProbeResultStore((state) => state.overrides);
  const selectedPlaylistIndexes = useProbeResultStore((state) => state.selectedPlaylistIndexes);
  const resetOverrides = useProbeResultStore((state) => state.resetOverrides);

  useEffect(() => {
    void loadSettings();
  }, []);

  const download = () => {
    const params = { ...draftSettings, ...overrides };

    // 只有播放列表类型才需要处理条目选择
    if (result != null && result._type !== 'video') {
      if (selectedPlaylistIndexes.length === 0) {
        toast.error('请至少勾选一个播放列表条目');

        return;
      }
      // selectedPlaylistIndexes 直接保存 playlist_index，排序后传给 yt-dlp
      params.playlistItems = [...selectedPlaylistIndexes].sort((a, b) => a - b).join(',');
    }

    const request = {
      url: webpageUrl,
      ydl_opts: params,
    };

    console.log(request);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('download.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('download.description')}</p>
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
