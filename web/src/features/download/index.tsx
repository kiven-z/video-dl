import { useTranslation } from 'react-i18next';

import DownloadOptionsCard from './components/download-options';
import DownloadUrl from './components/download-url.tsx';
import ProbeResult from './components/probe-result';
import { useProbeResultStore } from './stores/probe-result';

export default function DownloadPage() {
  const { t } = useTranslation();
  const webpageUrl = useProbeResultStore((state) => state.result?.webpage_url ?? '');

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('download.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('download.description')}</p>
      </div>

      <DownloadUrl />
      <ProbeResult />
      <DownloadOptionsCard key={webpageUrl} />
    </section>
  );
}
