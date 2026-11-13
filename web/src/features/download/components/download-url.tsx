import { Loader2Icon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useProbeResultStore } from '../stores/probe-result';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ButtonGroup } from '@/components/ui/button-group.tsx';

function DownloadUrl() {
  const { t } = useTranslation();

  const loading = useProbeResultStore((state) => state.loading);
  const probe = useProbeResultStore((state) => state.probe);

  const form = useForm<{ webpageUrl: string }>({
    defaultValues: { webpageUrl: '' },
  });

  const onSubmit = form.handleSubmit(async ({ webpageUrl }) => {
    try {
      await probe(webpageUrl);
      toast.success(t('download.toast.probeOk'));
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : t('download.toast.probeFailed'));
    }
  });

  return (
    <form onSubmit={onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="font-bold">{t('download.title')}</CardTitle>
          <CardDescription>{t('download.description')}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2">
          <Field>
            <Input
              disabled={loading}
              id="download-url"
              placeholder="https://www.example.com/video"
              type="url"
              {...form.register('webpageUrl', { required: t('download.url.required') })}
            />
            <FieldError errors={[form.formState.errors.webpageUrl]} />
          </Field>

          <ButtonGroup>
            <Button disabled={loading} type="button" onClick={onSubmit}>
              {loading && <Loader2Icon className="animate-spin" />}
              {t('download.url.probe')}
            </Button>
          </ButtonGroup>
        </CardContent>
      </Card>
    </form>
  );
}

export default DownloadUrl;
