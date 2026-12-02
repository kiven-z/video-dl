import type { ProbeSubtitleTrack } from '@/features/download/types/probe.ts';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { DataTable } from '@/components/table/data-table';

interface SubtitlesProps {
  subtitles: Record<string, ProbeSubtitleTrack[]> | null | undefined;
}

function Subtitles({ subtitles }: SubtitlesProps) {
  const { t } = useTranslation();

  const rows = useMemo(() => {
    return Object.entries(subtitles ?? {}).flatMap(([lang, items]) =>
      items.map((item, index) => ({
        ...item,
        lang,
        key: `${lang}:${index}:${item.ext}`,
      }))
    );
  }, [subtitles]);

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

  return <DataTable aria-label={t('download.result.subtitles.title')} columns={columns} data={rows} rowKey="key" />;
}

export default Subtitles;
