import type { ProbeResult } from '@/features/download/types/probe';

import { useTranslation } from 'react-i18next';

import ExternalLink from '@/components/link/external-link';
import { formatTimestamp } from '@/lib/date';

interface SourceProps {
  result: ProbeResult;
}

function Source({ result }: SourceProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const cellClass = 'flex min-w-0 flex-col gap-1 rounded-lg bg-secondary px-3 py-2';
  const labelClass = '';

  return (
    <dl className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.type')}</dt>
        <dd>{result._type}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.id')}</dt>
        <dd>{result.id}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.displayId')}</dt>
        <dd>{result.display_id ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.extractor')}</dt>
        <dd>{result.extractor}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.extractorKey')}</dt>
        <dd>{result.extractor_key}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.domain')}</dt>
        <dd>{result.webpage_url_domain ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.urlBasename')}</dt>
        <dd>{result.webpage_url_basename ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.playlist')}</dt>
        <dd>{result.playlist ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.playlistIndex')}</dt>
        <dd>{result.playlist_index ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.timestamp')}</dt>
        <dd>{formatTimestamp(result.timestamp, locale)}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.webpageUrl')}</dt>
        <dd title={result.webpage_url ?? undefined}>
          <ExternalLink className="block truncate" href={result.webpage_url || ''}>
            {result.webpage_url}
          </ExternalLink>
        </dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.originalUrl')}</dt>
        <dd title={result.original_url ?? undefined}>
          <ExternalLink className="block truncate" href={result.original_url || ''}>
            {result.original_url}
          </ExternalLink>
        </dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.formatId')}</dt>
        <dd>{result.format_id ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.ext')}</dt>
        <dd>{result.ext ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.ytdlpVersion')}</dt>
        <dd>{result._version?.version ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>{t('download.result.source.ytdlpRepository')}</dt>
        <dd>{result._version?.repository ?? '—'}</dd>
      </div>
    </dl>
  );
}

export default Source;
