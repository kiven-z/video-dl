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
  const { t } = useTranslation();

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
        toast.error(t('download.toast.selectEntry'));

        return;
      }

      urls = selectedUrls;
    } else {
      const url = result?.webpage_url ?? result?.url;

      if (!url) {
        toast.error(t('download.toast.probeFirst'));

        return;
      }

      urls = [url];
    }

    try {
      await requestDownload({
        urls,
        overrides,
      });

      toast.success(t('download.toast.enqueueOk'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('download.toast.enqueueFailed'));
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <Alert>
        <InfoIcon />
        <AlertTitle>{t('download.duplicate.title')}</AlertTitle>
        <AlertDescription>{t('download.duplicate.description')}</AlertDescription>
      </Alert>

      <DownloadUrl />
      <ProbeResult />
      <DownloadOptions />

      <div className="sticky bottom-0 z-100 flex justify-end gap-2 bg-muted p-2">
        <Button disabled={loading} variant="outline" onClick={resetOverrides}>
          {t('download.action.clearOverrides')}
        </Button>
        <Button disabled={loading} onClick={download}>
          {t('download.action.download')}
        </Button>
      </div>
    </section>
  );
}
export default DownloadPage;
