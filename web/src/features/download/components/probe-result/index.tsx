import type { ProbeResult as ProbeResultData } from '@/features/download/types/probe';

import { ViewIcon } from 'lucide-react';
import { Dispatch, PropsWithChildren, SetStateAction, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Chapters from './chapters';
import Formats from './formats';
import Overview from './overview';
import Subtitles from './subtitles';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ProbeResultProps {
  data?: ProbeResultData;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  selectedUrls: string[];
  onSelectedUrlsChange: Dispatch<SetStateAction<string[]>>;
}

export default function ProbeResult(props: ProbeResultProps) {
  if (props.isPending) {
    return (
      <ProbeResultCard>
        <Loading />
      </ProbeResultCard>
    );
  }

  if (props.isError) {
    return (
      <ProbeResultCard>
        <div>{props.error?.message}</div>
      </ProbeResultCard>
    );
  }

  if (!props.data) {
    return (
      <ProbeResultCard>
        <NoData />
      </ProbeResultCard>
    );
  }

  if ((props.data.entries?.length ?? 0) > 0) {
    return (
      <PlaylistProbeView
        result={props.data}
        selectedUrls={props.selectedUrls}
        onSelectedUrlsChange={props.onSelectedUrlsChange}
      />
    );
  }

  return <ItemProbeView result={props.data} />;
}

interface ItemProbeViewProps {
  result: ProbeResultData;
}

function ItemProbeView({ result }: ItemProbeViewProps) {
  const { t } = useTranslation();
  const tabs = [
    { name: t('download.result.tabs.overview'), value: 'overview', component: <Overview result={result} /> },
    {
      name: t('download.result.tabs.formats'),
      value: 'formats',
      component: <Formats formats={result.formats ?? []} />,
    },
    {
      name: t('download.result.tabs.subtitles'),
      value: 'subtitles',
      component: <Subtitles subtitles={result.subtitles} />,
    },
    { name: t('download.result.tabs.chapters'), value: 'chapters', component: <Chapters chapters={result.chapters} /> },
    {
      name: 'JSON',
      value: 'json',
      component: (
        <Textarea
          className="w-full min-w-0 break-all whitespace-pre-wrap"
          defaultValue={JSON.stringify(result, null, 2)}
          rows={10}
        />
      ),
    },
  ];

  return (
    <ProbeResultCard>
      <Tabs defaultValue={tabs[0].value}>
        <TabsList className="sticky top-0 z-100 w-full bg-secondary">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {tab.component}
          </TabsContent>
        ))}
      </Tabs>
    </ProbeResultCard>
  );
}

interface PlaylistProbeViewProps {
  result: ProbeResultData;
  selectedUrls: string[];
  onSelectedUrlsChange: Dispatch<SetStateAction<string[]>>;
}

function PlaylistProbeView({ result, selectedUrls, onSelectedUrlsChange }: PlaylistProbeViewProps) {
  const { t } = useTranslation();
  const entries = (result.entries ?? []).filter((entry) => entry != null);
  const [previewIndex, setPreviewIndex] = useState(0);
  const previewEntry = entries[previewIndex] ?? null;

  const entryUrls = () => entries.map((entry) => entry.url).filter((url): url is string => url != null);

  const toggle = (url: string) => {
    onSelectedUrlsChange((prev) => (prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]));
  };

  const selectAll = () => onSelectedUrlsChange([...new Set(entryUrls())]);
  const selectNone = () => onSelectedUrlsChange([]);
  const invert = () => {
    const selected = new Set(selectedUrls);

    onSelectedUrlsChange(entryUrls().filter((url) => !selected.has(url)));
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
            <Button variant="secondary" onClick={selectAll}>
              {t('download.result.selectAll')}
            </Button>
            <Button variant="secondary" onClick={selectNone}>
              {t('download.result.selectNone')}
            </Button>
            <Button variant="secondary" onClick={invert}>
              {t('download.result.invert')}
            </Button>
          </ButtonGroup>
          <Button>{t('download.result.probeSelected')}</Button>
        </div>
      </div>

      <div className="mt-2 flex min-h-0 gap-2 max-md:flex-col md:h-220">
        <Card className="w-full shrink-0 md:w-80">
          <CardContent className="p-0">
            <ScrollArea className="h-80 md:h-220">
              <ul className="flex flex-col gap-1 p-3">
                {entries.map((entry, index) => (
                  <li key={`${entry.id ?? entry.url}:${index}`}>
                    <div
                      className={cn(
                        'flex items-start gap-2 rounded-md px-3 py-2',
                        index === previewIndex && 'bg-muted'
                      )}
                    >
                      <label className="flex min-w-0 flex-1 items-center gap-2">
                        <input
                          checked={entry.url != null && selectedUrls.includes(entry.url)}
                          className="mt-0.5 size-4 shrink-0 accent-primary"
                          disabled={entry.url == null}
                          type="checkbox"
                          onChange={() => {
                            if (entry.url != null) toggle(entry.url);
                          }}
                        />
                        <span className="shrink-0 text-xs text-muted-foreground">{index + 1}</span>
                        <span
                          className="line-clamp-2 flex-1 text-sm"
                          title={entry._type === 'url' ? (entry.url ?? '') : (entry.title ?? '')}
                        >
                          {entry._type === 'url' ? entry.url : entry.title}
                        </span>
                      </label>

                      <Button
                        aria-label={t('download.result.preview')}
                        size="icon"
                        variant="ghost"
                        onClick={() => setPreviewIndex(index)}
                      >
                        <ViewIcon />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="min-w-0 flex-1">
          <ItemProbeView result={{ ...result, ...previewEntry, entries: undefined }} />
        </div>
      </div>
    </div>
  );
}

function ProbeResultCard({ children }: PropsWithChildren) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('download.result.title')}</CardTitle>
      </CardHeader>
      <CardContent className="min-w-0 overflow-hidden">{children}</CardContent>
    </Card>
  );
}
