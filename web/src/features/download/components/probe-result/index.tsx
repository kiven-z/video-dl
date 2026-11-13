import type { ProbeResult } from '@/features/download/types/probe';

import { ViewIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Chapters from './chapters';
import Formats from './formats';
import Overview from './overview';
import Source from './source';
import Subtitles from './subtitles';

import NoData from '@/components/empty/no-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group.tsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { cn } from '@/lib/utils';

interface PlaylistProbeViewProps {
  result: ProbeResult;
}

interface ItemProbeViewProps {
  result: ProbeResult | null;
}

function ProbeResultPage() {
  const { t } = useTranslation();
  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-bold">{t('download.result.title')}</CardTitle>
        </CardHeader>

        <CardContent>
          <NoData />
        </CardContent>
      </Card>
    );
  }

  if ((result.entries?.length ?? 0) > 0) {
    return <PlaylistProbeView result={result} />;
  }

  return <ItemProbeView result={result} />;
}

function ItemProbeView({ result }: ItemProbeViewProps) {
  const { t } = useTranslation();

  if (result == null) {
    return (
      <Card className="h-220">
        <CardContent className="flex h-full items-center justify-center">
          <NoData description={t('download.result.loadingDescription')} title={t('download.result.loadingTitle')} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-220">
      <CardHeader>
        <CardTitle className="font-bold">{t('download.result.title')}</CardTitle>
        <CardDescription className="flex gap-2">
          <Badge>version: {result._version?.version}</Badge>
          <Badge>repository: {result._version?.repository}</Badge>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex h-176 flex-col gap-4 overflow-auto">
        <Tabs defaultValue="overview">
          <TabsList className="sticky top-0 z-10 w-full bg-secondary">
            <TabsTrigger value="overview">{t('download.result.tabs.overview')}</TabsTrigger>
            <TabsTrigger value="formats">{t('download.result.tabs.formats')}</TabsTrigger>
            <TabsTrigger value="subtitles">{t('download.result.tabs.subtitles')}</TabsTrigger>
            <TabsTrigger value="chapters">{t('download.result.tabs.chapters')}</TabsTrigger>
            <TabsTrigger value="source">{t('download.result.tabs.source')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Overview result={result} />
          </TabsContent>
          <TabsContent value="formats">
            <Formats formats={result.formats ?? []} />
          </TabsContent>
          <TabsContent value="subtitles">
            <Subtitles subtitles={result.subtitles} />
          </TabsContent>
          <TabsContent value="chapters">
            <Chapters chapters={result.chapters} />
          </TabsContent>
          <TabsContent value="source">
            <Source result={result} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function PlaylistProbeView({ result }: PlaylistProbeViewProps) {
  const { t } = useTranslation();
  const entries = (result.entries ?? []).filter((entry) => entry != null);

  const [previewIndex, setPreviewIndex] = useState(0);
  const previewEntry = entries[previewIndex] ?? null;

  const parsedCount = entries.filter((entry) => entry._type !== 'url').length;

  const selectedUrls = useProbeResultStore((state) => state.selectedUrls);
  const failedEntryUrls = useProbeResultStore((state) => state.failedEntryUrls);
  const togglePlaylistEntry = useProbeResultStore((state) => state.togglePlaylistEntry);
  const selectAllPlaylistEntries = useProbeResultStore((state) => state.selectAllPlaylistEntries);
  const clearPlaylistSelection = useProbeResultStore((state) => state.clearPlaylistSelection);
  const invertPlaylistSelection = useProbeResultStore((state) => state.invertPlaylistSelection);

  if (entries.length === 0) {
    return (
      <NoData
        description={t('download.result.emptyEntriesDescription')}
        title={t('download.result.emptyEntriesTitle')}
      />
    );
  }

  return (
    <div className="flex flex-col rounded-md border p-2">
      <h2 className="text-wrap">{result.title}</h2>
      <div className="flex items-center justify-between">
        <p className="flex gap-2">
          <Badge variant="secondary">
            {t('download.result.entrySummary', { count: entries.length, selected: selectedUrls.length })}
          </Badge>
          <Badge variant="outline">{result.extractor}</Badge>
          <Badge variant="outline">
            {t('download.result.parsedSummary', { parsed: parsedCount, total: entries.length })}
          </Badge>
          <Badge variant="destructive">{t('download.result.failedSummary', { count: failedEntryUrls.length })}</Badge>
        </p>

        <ButtonGroup>
          <Button disabled={entries.length === 0} variant="secondary" onClick={selectAllPlaylistEntries}>
            {t('download.result.selectAll')}
          </Button>
          <Button disabled={entries.length === 0} variant="secondary" onClick={clearPlaylistSelection}>
            {t('download.result.selectNone')}
          </Button>
          <Button disabled={entries.length === 0} variant="secondary" onClick={invertPlaylistSelection}>
            {t('download.result.invert')}
          </Button>
        </ButtonGroup>
      </div>

      <div className="mt-2 flex h-220 gap-2">
        {/* 左侧：播放列表 */}
        <Card className="w-80 shrink-0">
          <CardContent className="p-0">
            <ScrollArea className="h-220">
              <ul className="flex flex-col gap-1 p-3">
                {entries.map((entry, index) => {
                  return (
                    <li key={`${entry.id ?? entry.url}:${index}`} className="relative">
                      <div
                        className={cn(
                          'flex items-start gap-2 rounded-md px-3 py-2',
                          index === previewIndex && 'bg-muted'
                        )}
                      >
                        {/* Checkbox + Label */}
                        <label className="flex min-w-0 flex-1 items-center gap-2">
                          <input
                            checked={entry.url != null && selectedUrls.includes(entry.url)}
                            className="mt-0.5 size-4 shrink-0 accent-primary"
                            disabled={entry.url == null}
                            type="checkbox"
                            onChange={() => {
                              if (entry.url != null) {
                                togglePlaylistEntry(entry.url);
                              }
                            }}
                          />
                          <span className="shrink-0 text-xs text-muted-foreground">{index + 1}</span>
                          <span
                            className="line-clamp-2 flex-1 text-sm"
                            title={entry?._type === 'url' ? entry?.url! : entry?.title!}
                          >
                            {entry?._type === 'url' ? entry?.url : entry?.title}
                          </span>
                        </label>

                        {/* 预览按钮 */}
                        <Button
                          aria-label={t('download.result.preview')}
                          variant="ghost"
                          onClick={() => setPreviewIndex(index)}
                        >
                          <ViewIcon />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* 右侧：详情（自适应剩余空间）*/}
        <div className="min-w-0 flex-1">
          <ItemProbeView result={previewEntry ? { ...result, ...previewEntry, entries: undefined } : null} />
        </div>
      </div>
    </div>
  );
}

export default ProbeResultPage;
