import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useSettingsStore } from '../settings/stores';

import DownloadUrl from './components/download-url';
import ProbeResult from './components/probe-result';

function DownloadPage() {
  const { t } = useTranslation();
  const loadSettings = useSettingsStore((state) => state.load);

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('download.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('download.description')}</p>
      </div>

      <DownloadUrl />
      <ProbeResult />
    </section>
  );
}

export default DownloadPage;
