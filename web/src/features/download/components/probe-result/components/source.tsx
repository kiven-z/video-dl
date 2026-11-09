import { useTranslation } from 'react-i18next';

import NoData from '@/components/empty/no-data';
import ExternalLink from '@/components/link/external-link';
import { useProbeResultStore } from '@/features/download/stores/probe-result';

function Source() {
  const { i18n } = useTranslation();
  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return <NoData description="来源信息会显示在这里。" title="暂无探测结果" />;
  }

  const locale = i18n.language;
  const cellClass = 'flex min-w-0 flex-col gap-1 rounded-lg bg-secondary px-3 py-2';
  const labelClass = '';

  return (
    <dl className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <div className={cellClass}>
        <dt className={labelClass}>类型</dt>
        <dd>{result._type}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>Id</dt>
        <dd>{result.id}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>显示Id</dt>
        <dd>{result.display_id ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>提取器</dt>
        <dd>{result.extractor}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>提取器Key</dt>
        <dd>{result.extractor_key}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>域名</dt>
        <dd>{result.webpage_url_domain ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>URL基名</dt>
        <dd>{result.webpage_url_basename ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>播放列表</dt>
        <dd>{result.playlist ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>播放列表序号</dt>
        <dd>{result.playlist_index ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>时间戳</dt>
        <dd>
          {result.timestamp != null
            ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
                new Date(result.timestamp * 1000)
              )
            : '—'}
        </dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>网页URL</dt>
        <dd title={result.webpage_url}>
          <ExternalLink className="block truncate" href={result.webpage_url}>
            {result.webpage_url}
          </ExternalLink>
        </dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>原始URL</dt>
        <dd title={result.original_url}>
          <ExternalLink className="block truncate" href={result.original_url}>
            {result.original_url}
          </ExternalLink>
        </dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>格式Id</dt>
        <dd>{result.format_id ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>扩展名</dt>
        <dd>{result.ext ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>yt-dlp版本</dt>
        <dd>{result._version?.version ?? '—'}</dd>
      </div>
      <div className={cellClass}>
        <dt className={labelClass}>yt-dlp 仓库</dt>
        <dd>{result._version?.repository ?? '—'}</dd>
      </div>
    </dl>
  );
}

export default Source;
