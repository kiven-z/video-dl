import type { ProbeResult as ProbeResultData } from '@/features/download/types/probe';

import { useMutation } from '@tanstack/react-query';
import { Loader2, ViewIcon } from 'lucide-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import z from 'zod';

import { downloadSchema } from '../../downloadSchema';
import { downloadQuery } from '../../queries';
import DownloadOptionsSkeleton from '../download-options/skeleton';

import { ItemProbeView, ProbeResultCard } from './list-item';

import NoData from '@/components/empty/no-data';
import ErrorState from '@/components/error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface PlaylistProbeViewProps {
  result: ProbeResultData;
  selectedUrls: string[];
  onSelectedUrlsChange: Dispatch<SetStateAction<string[]>>;
}

function PlaylistProbeView({ result, selectedUrls, onSelectedUrlsChange }: PlaylistProbeViewProps) {
  const { t } = useTranslation();

  const form = useFormContext<z.infer<typeof downloadSchema>>();
  const probeMutation = useMutation(downloadQuery.probe());

  const [entries, setEntries] = useState(result.entries ?? []);

  const [previewIndex, setPreviewIndex] = useState(0);
  const previewEntry = entries[previewIndex] ?? null;

  const entryUrls = () => entries?.map((entry) => entry?.url).filter((url) => url != null);

  const toggle = (url: string | null | undefined) => {
    if (url == null) {
      return;
    }
    onSelectedUrlsChange((prev) => (prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]));
  };

  const onProbeSelected = async () => {
    const values = form.getValues();

    for (const url of selectedUrls) {
      setEntries((prev) =>
        prev.map((item) => (item?.url === url ? { ...item, extra: { isPending: true, isError: false } } : item))
      );

      try {
        const entry = await probeMutation.mutateAsync({ ...values, url, extractFlat: 'in_playlist' });

        setEntries((prev) =>
          prev.map((item) => {
            const extra = {
              isPending: false,
              isError: false,
            };

            if (item?.url === url) {
              return { ...item, ...entry, url, extra };
            }

            return item;
          })
        );

        onSelectedUrlsChange((prev) => prev.filter((item) => item !== url));
      } catch (error) {
        setEntries((prev) =>
          prev.map((item) => {
            const extra = {
              isPending: false,
              isError: true,
              error: error instanceof Error ? error.message : t('download.result.probeRetry'),
            };

            if (item?.url === url) {
              return { ...item, extra };
            }

            return item;
          })
        );
      }
    }
  };

  if (entries.length === 0) {
    return (
      <ProbeResultCard>
        <NoData
          description={t('download.result.emptyEntriesDescription')}
          title={t('download.result.emptyEntriesTitle')}
        />
      </ProbeResultCard>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border p-2">
      <h2 className="font-semibold text-wrap">{result.title}</h2>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            {t('download.result.entrySummary', { count: entries.length, selected: selectedUrls.length })}
          </Badge>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonGroup>
            <Button
              disabled={probeMutation.isPending}
              variant="secondary"
              onClick={() => onSelectedUrlsChange([...new Set(entryUrls())])}
            >
              {t('download.result.selectAll')}
            </Button>
            <Button disabled={probeMutation.isPending} variant="secondary" onClick={() => onSelectedUrlsChange([])}>
              {t('download.result.selectNone')}
            </Button>
            <Button
              disabled={probeMutation.isPending}
              variant="secondary"
              onClick={() => {
                const selected = new Set(selectedUrls);

                onSelectedUrlsChange(entryUrls().filter((url) => !selected.has(url)));
              }}
            >
              {t('download.result.invert')}
            </Button>
          </ButtonGroup>

          <Button disabled={probeMutation.isPending} onClick={onProbeSelected}>
            {t('download.result.probeSelected')}
          </Button>
        </div>
      </div>

      <div className="mt-2 flex w-full flex-col gap-2">
        <ScrollArea className="h-75 w-full">
          <ul className="flex flex-col gap-1 p-3">
            {entries.map((entry, index) => (
              <PlaylistEntryRow
                key={entry?.id ?? entry?.url ?? index}
                active={index === previewIndex}
                entry={entry}
                index={index}
                selected={entry?.url != null && selectedUrls.includes(entry.url)}
                onPreview={() => setPreviewIndex(index)}
                onToggle={() => toggle(entry?.url)}
              />
            ))}
          </ul>
        </ScrollArea>

        <PreviewEntry entry={previewEntry} playlist={result} />
      </div>
    </div>
  );
}

interface PlaylistEntryRowProps {
  entry: ProbeResultData | null;
  index: number;
  selected: boolean;
  active: boolean;
  onToggle: () => void;
  onPreview: () => void;
}

function PlaylistEntryRow({ entry, index, selected, active, onToggle, onPreview }: PlaylistEntryRowProps) {
  const { t } = useTranslation();
  const label = entry?._type === 'url' ? entry.url : entry?.title;

  return (
    <li>
      <div className={cn('flex items-start gap-2 rounded-md px-3 py-2', active && 'bg-muted')}>
        <label className="flex min-w-0 flex-1 items-center gap-2">
          <input
            checked={selected}
            className="mt-0.5 size-5 shrink-0 accent-primary"
            disabled={entry?.url == null}
            type="checkbox"
            onChange={onToggle}
          />
          <span className="shrink-0 text-xs text-muted-foreground">{index + 1}</span>

          <span className="line-clamp-2 min-w-0 flex-1 text-sm" title={label ?? ''}>
            {label}
          </span>

          {entry?.extra?.isPending ? (
            <Badge variant="secondary">
              <Loader2 className="animate-spin" />
              {t('download.result.probing')}
            </Badge>
          ) : null}
          {entry?.extra?.isError ? <Badge variant="destructive">{t('download.toast.probeFailed')}</Badge> : null}
        </label>

        <Button aria-label={t('download.result.preview')} size="icon" variant="ghost" onClick={onPreview}>
          <ViewIcon />
        </Button>
      </div>
    </li>
  );
}

function PreviewEntry({ entry, playlist }: { entry: ProbeResultData | null; playlist: ProbeResultData }) {
  const { t } = useTranslation();

  if (entry?.extra?.isPending) {
    return <DownloadOptionsSkeleton />;
  }

  if (entry?.extra?.isError) {
    return <ErrorState description={entry.extra?.error} title={t('download.toast.probeFailed')} />;
  }

  return <ItemProbeView result={{ ...playlist, ...entry, entries: undefined }} />;
}

export { PlaylistProbeView };
