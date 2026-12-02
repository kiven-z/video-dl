import type { ProbeResult as ProbeResultData } from '@/features/download/types/probe';

import { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';

import Chapters from './components/chapters.tsx';
import Formats from './components/formats.tsx';
import Overview from './components/overview.tsx';
import Subtitles from './components/subtitles.tsx';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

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

export { ItemProbeView, ProbeResultCard };
