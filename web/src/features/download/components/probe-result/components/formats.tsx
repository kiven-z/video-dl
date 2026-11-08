import type { ProbeFormat } from '@/features/download/types';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import NoData from '@/components/empty/no-data';
import ExternalLink from '@/components/link/external-link';
import { DataTable } from '@/components/table/data-table';
import { Badge } from '@/components/ui/badge';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { formatBytes } from '@/lib/file';

function formatRowKey(row: ProbeFormat): string {
  return [row.format_id, row.language ?? '', row.ext, row.protocol, row.vcodec ?? '', row.acodec ?? ''].join('|');
}

interface FormatsTableProps {
  data: ProbeFormat[];
}

function Formats() {
  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return <NoData description="粘贴视频链接并开始探测后，格式信息会显示在这里。" title="暂无探测结果" />;
  }

  const { formats } = result;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <FormatsOverviewTable data={formats} />
      <FormatsAvTable data={formats} />
      <FormatsDeliveryTable data={formats} />
    </div>
  );
}

function FormatsOverviewTable({ data }: FormatsTableProps) {
  const { t } = useTranslation();
  const columns = useMemo(
    () => [
      {
        accessorKey: 'format_id',
        header: t('download.result.formats.id'),
      },
      {
        id: 'kind',
        header: t('download.result.formats.kind'),
        cell: ({ row }: { row: { original: ProbeFormat } }) => {
          const hasCodec = (value: string | undefined) => value != null && value !== '' && value !== 'none';
          const video = hasCodec(row.original.vcodec);
          const audio = hasCodec(row.original.acodec);

          if (video && audio) {
            return <Badge variant="default">{t('download.result.formats.muxed')}</Badge>;
          }

          if (video) {
            return <Badge variant="secondary">{t('download.result.formats.video')}</Badge>;
          }

          return <Badge variant="outline">{t('download.result.formats.audio')}</Badge>;
        },
      },
      {
        accessorKey: 'format_note',
        header: t('download.result.formats.quality'),
      },
      {
        accessorKey: 'resolution',
        header: t('download.result.formats.resolution'),
      },
      {
        accessorKey: 'fps',
        header: t('download.result.formats.fps'),
      },
      {
        accessorKey: 'ext',
        header: t('download.result.formats.container'),
      },
      {
        id: 'filesize',
        header: t('download.result.formats.size'),
        accessorFn: (row: ProbeFormat) => {
          const size = row.filesize ?? row.filesize_approx;

          return size != null ? formatBytes(size) : '';
        },
      },
    ],
    [t]
  );

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{t('download.result.formats.overview')}</h3>
      <DataTable
        aria-label={t('download.result.formats.overview')}
        columns={columns}
        data={data}
        rowKey={formatRowKey}
      />
    </section>
  );
}

function FormatsAvTable({ data }: FormatsTableProps) {
  const { t } = useTranslation();
  const columns = useMemo(
    () => [
      {
        accessorKey: 'format_id',
        header: t('download.result.formats.id'),
      },
      {
        accessorKey: 'vcodec',
        header: t('download.result.formats.videoCodec'),
      },
      {
        accessorKey: 'acodec',
        header: t('download.result.formats.audioCodec'),
      },
      {
        accessorKey: 'tbr',
        header: t('download.result.formats.bitrate'),
      },
      {
        accessorKey: 'vbr',
        header: t('download.result.formats.videoBitrate'),
      },
      {
        accessorKey: 'abr',
        header: t('download.result.formats.audioBitrate'),
      },
    ],
    [t]
  );

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{t('download.result.formats.av')}</h3>
      <DataTable aria-label={t('download.result.formats.av')} columns={columns} data={data} rowKey={formatRowKey} />
    </section>
  );
}

function FormatsDeliveryTable({ data }: FormatsTableProps) {
  const { t } = useTranslation();
  const columns = useMemo(
    () => [
      {
        accessorKey: 'format_id',
        header: t('download.result.formats.id'),
      },
      {
        accessorKey: 'protocol',
        header: t('download.result.formats.protocol'),
      },
      {
        accessorKey: 'language',
        header: t('download.result.formats.language'),
      },
      {
        id: 'url',
        header: t('download.result.formats.url'),
        cell: ({ row }: { row: { original: ProbeFormat } }) => (
          <ExternalLink className="block max-w-56 truncate font-mono text-xs" href={row.original.url}>
            {row.original.url}
          </ExternalLink>
        ),
      },
    ],
    [t]
  );

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{t('download.result.formats.delivery')}</h3>
      <DataTable
        aria-label={t('download.result.formats.delivery')}
        columns={columns}
        data={data}
        rowKey={formatRowKey}
      />
    </section>
  );
}

export default Formats;
