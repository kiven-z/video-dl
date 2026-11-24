import { useEffect, useState } from 'react';
import { Controller, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { SettingsFormValues } from '../validation';

import PathField from './path-field';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { getDependenciesHealth } from '@/features/health/api';

interface EngineSectionProps {
  form: UseFormReturn<SettingsFormValues>;
}

function EngineSection({ form }: EngineSectionProps) {
  const { t } = useTranslation();
  const [ffmpegVersion, setFfmpegVersion] = useState('');
  const ffmpegPath = form.watch('ffmpegPath');

  const handleDetectFfmpeg = async () => {
    try {
      const [found] = await getDependenciesHealth(['FFMPEG']);

      if (!found?.ok) {
        setFfmpegVersion('');
        toast.error(t('settings.engine.ffmpegMissing'));

        return;
      }

      form.setValue('ffmpegPath', found.path, { shouldDirty: true, shouldValidate: true });
      setFfmpegVersion(found.version ?? '');
      toast.success(t('settings.engine.ffmpegFound', { version: found.version }));
    } catch (error) {
      setFfmpegVersion('');
      toast.error(error instanceof Error ? error.message : t('settings.engine.ffmpegMissing'));
    }
  };

  useEffect(() => {
    void handleDetectFfmpeg();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.engine.title')}</CardTitle>
        <CardDescription>{t('settings.engine.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Controller
            control={form.control}
            name="concurrentTasks"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="concurrent-tasks">{t('settings.engine.concurrentTasks')}</FieldLabel>
                <Input
                  id="concurrent-tasks"
                  min={1}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.concurrentTasksHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="concurrentFragments"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="concurrent-fragments">{t('settings.engine.concurrentFragments')}</FieldLabel>
                <Input
                  id="concurrent-fragments"
                  min={1}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.concurrentFragmentsHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="rateLimitKbps"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="rate-limit">{t('settings.engine.rateLimit')}</FieldLabel>
                <Input
                  id="rate-limit"
                  min={0}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.rateLimitHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Field>
            <FieldLabel htmlFor="ffmpeg-path">{t('settings.engine.ffmpegPath')}</FieldLabel>
            <div className="flex gap-2">
              <Input disabled id="ffmpeg-path" value={ffmpegPath} />
              <Button type="button" variant="outline" onClick={() => void handleDetectFfmpeg()}>
                {t('settings.engine.ffmpegDetect')}
              </Button>
            </div>

            <FieldDescription>
              {ffmpegVersion
                ? t('settings.engine.ffmpegFound', { version: ffmpegVersion })
                : t('settings.engine.ffmpegMissing')}
            </FieldDescription>
          </Field>

          <FieldDescription className="lg:col-span-2">{t('settings.engine.jsRuntimeHint')}</FieldDescription>

          <Controller
            control={form.control}
            name="denoPath"
            render={({ field }) => (
              <PathField
                id="deno-path"
                kind="file"
                label={t('settings.engine.denoPath')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={form.control}
            name="nodePath"
            render={({ field }) => (
              <PathField
                id="node-path"
                kind="file"
                label={t('settings.engine.nodePath')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={form.control}
            name="bunPath"
            render={({ field }) => (
              <PathField
                id="bun-path"
                kind="file"
                label={t('settings.engine.bunPath')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={form.control}
            name="quickjsPath"
            render={({ field }) => (
              <PathField
                id="quickjs-path"
                kind="file"
                label={t('settings.engine.quickjsPath')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default EngineSection;
