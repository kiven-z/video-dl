import type { ProbeChapter } from '@/features/download/types';

import NoData from '@/components/empty/no-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChaptersProps {
  chapters: ProbeChapter[] | null | undefined;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  return `${m}:${s.toString().padStart(2, '0')}`;
}

function Chapters({ chapters }: ChaptersProps) {
  if (!chapters?.length) {
    return <NoData description="暂无章节信息" title="暂无章节" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>章节</CardTitle>
        <CardDescription>共 {chapters.length} 个章节</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <div className="space-y-2">
            {chapters.map((chapter, index) => (
              <div
                key={`${chapter.title}:${chapter.start_time}:${index}`}
                className="flex items-start gap-3 rounded-lg border p-3"
              >
                <div className="flex shrink-0 flex-col items-center gap-1 text-sm">
                  <span className="font-mono text-xs text-muted-foreground">{formatTime(chapter.start_time)}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-mono text-xs text-muted-foreground">{formatTime(chapter.end_time)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{chapter.title}</p>
                  <p className="text-xs text-muted-foreground">
                    时长: {formatTime(chapter.end_time - chapter.start_time)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export default Chapters;
