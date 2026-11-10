import { Loader2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useProbeResultStore } from '../stores/probe-result';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

function DownloadUrl() {
  const { t } = useTranslation();

  const webpageUrl = useProbeResultStore((state) => state.webpageUrl);
  const setWebpageUrl = useProbeResultStore((state) => state.setWebpageUrl);
  const loading = useProbeResultStore((state) => state.loading);
  const probe = useProbeResultStore((state) => state.probe);

  const handleProbe = async () => {
    try {
      await probe(webpageUrl);
      toast.success('解析成功');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : '解析失败');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-bold">{t('download.url.title')}</CardTitle>
        <CardDescription>{t('download.url.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <Input
          disabled={loading}
          id="download-url"
          placeholder="https://www.example.com/video"
          type="url"
          value={webpageUrl}
          onChange={(event) => setWebpageUrl(event.target.value)}
        />
      </CardContent>

      <CardFooter className="flex gap-2">
        <Button disabled={loading} type="button" onClick={handleProbe}>
          {loading && <Loader2Icon className="animate-spin" />}
          {t('download.url.probe')}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default DownloadUrl;
