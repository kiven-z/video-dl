import type { ProbePlaylist, ProbeVideo } from '@/features/download/types';

import { useState } from 'react';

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
  result: ProbePlaylist;
}

interface VideoProbeViewProps {
  result: ProbeVideo;
}

function ProbeResult() {
  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-bold">探测结果</CardTitle>
        </CardHeader>

        <CardContent>
          <NoData />
        </CardContent>
      </Card>
    );
  }

  switch (result._type) {
    case 'video':
      return <VideoProbeView result={result} />;
    case 'playlist':
    case 'multi_video':
      return <PlaylistProbeView result={result} />;
    default:
      return <NoData description="暂不支持该探测结果类型。" title="未知类型" />;
  }
}

function VideoProbeView({ result }: VideoProbeViewProps) {
  return (
    <Card className="h-220">
      <CardHeader>
        <CardTitle className="font-bold">探测结果</CardTitle>
        <CardDescription className="flex gap-2">
          <Badge>version: {result._version?.version}</Badge>
          <Badge>repository: {result._version?.repository}</Badge>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex h-176 flex-col gap-4 overflow-auto">
        <Tabs defaultValue="overview">
          <TabsList className="sticky top-0 z-100 w-full bg-secondary">
            <TabsTrigger value="overview">预览</TabsTrigger>
            <TabsTrigger value="formats">格式</TabsTrigger>
            <TabsTrigger value="subtitles">字幕</TabsTrigger>
            <TabsTrigger value="chapters">章节</TabsTrigger>
            <TabsTrigger value="source">来源</TabsTrigger>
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
  const entries = result.entries ?? [];
  const [previewIndex, setPreviewIndex] = useState(0);
  const previewEntry = entries[previewIndex] ?? null;

  const selectedPlaylistIndexes = useProbeResultStore((state) => state.selectedPlaylistIndexes);
  const togglePlaylistEntry = useProbeResultStore((state) => state.togglePlaylistEntry);
  const selectAllPlaylistEntries = useProbeResultStore((state) => state.selectAllPlaylistEntries);
  const clearPlaylistSelection = useProbeResultStore((state) => state.clearPlaylistSelection);
  const invertPlaylistSelection = useProbeResultStore((state) => state.invertPlaylistSelection);

  if (entries.length === 0) {
    return <NoData description="该播放列表没有可用条目。" title="暂无条目" />;
  }

  return (
    <div className="flex flex-col rounded-md border p-2">
      <h2 className="text-wrap">{result.title}</h2>
      <div className="flex items-center justify-between">
        <p className="flex gap-2">
          <Badge variant="secondary">
            {entries.length} 个条目 / 已选 {selectedPlaylistIndexes.length} 个
          </Badge>
          <Badge variant="outline">{result.extractor}</Badge>
        </p>

        <ButtonGroup>
          <Button variant="secondary" onClick={selectAllPlaylistEntries}>
            全选
          </Button>
          <Button variant="secondary" onClick={clearPlaylistSelection}>
            全不选
          </Button>
          <Button variant="secondary" onClick={invertPlaylistSelection}>
            反选
          </Button>
        </ButtonGroup>
      </div>

      <div className="mt-2 flex h-220 gap-2">
        {/* 左侧：播放列表 */}
        <Card className="w-80 shrink-0">
          <CardContent className="p-0">
            <ScrollArea className="h-220">
              <ul className="flex flex-col gap-1 p-3">
                {entries.map((entry, index) => (
                  <li key={`${entry.id}:${index}`}>
                    <Button
                      aria-pressed={index === previewIndex}
                      className={cn(
                        'h-auto w-full gap-2 px-3 py-2 text-left whitespace-normal',
                        index === previewIndex && 'bg-muted'
                      )}
                      type="button"
                      variant="ghost"
                      onClick={() => setPreviewIndex(index)}
                    >
                      <input
                        checked={entry.playlist_index != null && selectedPlaylistIndexes.includes(entry.playlist_index)}
                        className="size-4 shrink-0 accent-primary"
                        disabled={entry.playlist_index == null}
                        type="checkbox"
                        onChange={() => {
                          if (entry.playlist_index != null) {
                            togglePlaylistEntry(entry.playlist_index);
                          }
                        }}
                        onClick={(event) => event.stopPropagation()}
                      />
                      <span className="shrink-0 text-xs text-muted-foreground">{index + 1}</span>
                      <span className="min-w-0 flex-1 wrap-break-word">{entry.title || entry.id}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* 右侧：详情（自适应剩余空间）*/}
        <div className="min-w-0 flex-1">
          <VideoProbeView result={{ ...result, ...previewEntry }} />
        </div>
      </div>
    </div>
  );
}

export default ProbeResult;
