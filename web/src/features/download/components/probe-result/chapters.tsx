import type { ProbeChapter } from '@/features/download/types/probe';

import NoData from '@/components/empty/no-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDuration } from '@/lib/date';

interface ChaptersProps {
  chapters: ProbeChapter[] | null | undefined;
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
                  <span className="font-mono text-xs text-muted-foreground">{formatDuration(chapter.start_time)}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-mono text-xs text-muted-foreground">{formatDuration(chapter.end_time)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{chapter.title}</p>
                  <p className="text-xs text-muted-foreground">
                    时长: {formatDuration(chapter.end_time - chapter.start_time)}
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
