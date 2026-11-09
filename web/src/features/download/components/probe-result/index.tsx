import type { ProbePlaylist, ProbeVideo } from '@/features/download/types';

import { useState } from 'react';

import DownloadOptions from '../download-options';

import Chapters from './components/chapters';
import Formats from './components/formats';
import Overview from './components/overview';
import Source from './components/source';
import Subtitles from './components/subtitles';

import NoData from '@/components/empty/no-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
    return <NoData />;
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
  const resetToGlobalConfig = useProbeResultStore((state) => state.resetToGlobalConfig);

  return (
    <Card>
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
            <TabsTrigger value="options">配置</TabsTrigger>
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
          <TabsContent value="options">
            <DownloadOptions result={result} />
          </TabsContent>
        </Tabs>
      </CardContent>

      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={resetToGlobalConfig}>
          重置为全局配置
        </Button>
        <Button>下载</Button>
      </CardFooter>
    </Card>
  );
}

function PlaylistProbeView({ result }: PlaylistProbeViewProps) {
  const entries = result.entries ?? [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = entries[selectedIndex] ?? null;

  if (entries.length === 0) {
    return <NoData description="该播放列表没有可用条目。" title="暂无条目" />;
  }

  return (
    <div className="flex flex-col rounded-md border p-2">
      <h2 className="text-wrap">{result.title}</h2>
      <p>
        <Badge variant="secondary">{entries.length} 个条目</Badge>
        <Badge variant="outline">{result.extractor}</Badge>
      </p>

      <div className="mt-2 flex h-220 gap-2">
        {/* 左侧：播放列表 */}
        <Card className="w-80 shrink-0">
          <CardContent className="p-0">
            <ScrollArea className="h-220">
              <ul className="flex flex-col gap-1 p-3">
                {entries.map((entry, index) => (
                  <li key={`${entry.id}:${index}`}>
                    <Button
                      aria-pressed={index === selectedIndex}
                      className={cn(
                        'h-auto w-full gap-2 px-3 py-2 text-left whitespace-normal',
                        index === selectedIndex && 'bg-muted'
                      )}
                      type="button"
                      variant="ghost"
                      onClick={() => setSelectedIndex(index)}
                    >
                      <span className="w-6 shrink-0 text-xs text-muted-foreground">{index + 1}</span>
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
          <VideoProbeView result={selected} />
        </div>
      </div>
    </div>
  );
}

export default ProbeResult;
