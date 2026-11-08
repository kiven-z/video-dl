import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import NoData from '@/components/empty/no-data';
import { DataTable } from '@/components/table/data-table';
import { useProbeResultStore } from '@/features/download/stores/probe-result';

function Subtitles() {
  const { t } = useTranslation();
  const result = useProbeResultStore((state) => state.result);

  const rows = useMemo(() => {
    const subtitles = result?.subtitles ?? [];

    return Object.entries(subtitles).flatMap(([lang, items]) =>
      items.map((item, index) => ({
        ...item,
        lang,
        key: `${lang}:${index}:${item.ext}`,
      }))
    );
  }, [result?.subtitles]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'lang',
        header: t('download.result.subtitles.language'),
      },
      {
        accessorKey: 'name',
        header: t('download.result.subtitles.name'),
      },
      {
        accessorKey: 'ext',
        header: t('download.result.subtitles.ext'),
      },
    ],
    [t]
  );

  if (result == null) {
    return <NoData description="粘贴视频链接并开始探测后，字幕信息会显示在这里。" title="暂无探测结果" />;
  }

  return <DataTable aria-label={t('download.result.subtitles.title')} columns={columns} data={rows} rowKey="key" />;
}

export default Subtitles;
