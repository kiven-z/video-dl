import { useProbeResultStore } from '../../stores/probe-result';

import Formats from './components/formats';
import Overview from './components/overview';
import Source from './components/source';
import Subtitles from './components/subtitles';

import NoData from '@/components/empty/no-data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function ProbeResult() {
  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return <NoData />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-bold">探测结果</CardTitle>
        <CardDescription className="flex gap-2">
          <Badge>version: {result._version?.version}</Badge>
          <Badge>repository: {result._version?.repository}</Badge>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {result == null ? (
          <NoData />
        ) : (
          <Tabs defaultValue="overview">
            <TabsList className="w-full">
              <TabsTrigger value="overview">预览</TabsTrigger>
              <TabsTrigger value="formats">格式</TabsTrigger>
              <TabsTrigger value="subtitles">字幕</TabsTrigger>
              <TabsTrigger value="source">来源</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Overview />
            </TabsContent>
            <TabsContent value="formats">
              <Formats />
            </TabsContent>
            <TabsContent value="subtitles">
              <Subtitles />
            </TabsContent>
            <TabsContent value="source">
              <Source />
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}

export default ProbeResult;
