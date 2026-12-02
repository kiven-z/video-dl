import type { ProbeChapter } from '@/features/download/types/probe.ts';

import { useTranslation } from 'react-i18next';

import NoData from '@/components/empty/no-data.tsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.tsx';
import { ScrollArea } from '@/components/ui/scroll-area.tsx';
import { formatDuration } from '@/lib/date.ts';

interface ChaptersProps {
  chapters: ProbeChapter[] | null | undefined;
}

function Chapters({ chapters }: ChaptersProps) {
  const { t } = useTranslation();

  if (!chapters?.length) {
    return (
      <NoData
        description={t('download.result.chapters.emptyDescription')}
        title={t('download.result.chapters.emptyTitle')}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('download.result.chapters.title')}</CardTitle>
        <CardDescription>{t('download.result.chapters.count', { count: chapters.length })}</CardDescription>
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
                    {t('download.result.chapters.duration', {
                      duration: formatDuration(chapter.end_time - chapter.start_time),
                    })}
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
