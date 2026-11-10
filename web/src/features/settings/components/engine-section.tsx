import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { detectFfmpeg } from '../api';
import { useSettingsStore } from '../stores';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function EngineSection() {
  const { t } = useTranslation();

  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  const [ffmpegVersion, setFfmpegVersion] = useState('');

  useEffect(() => {
    void handleDetectFfmpeg();
  }, []);

  if (!draft) {
    return null;
  }

  const handleDetectFfmpeg = async () => {
    try {
      const found = await detectFfmpeg(draft.ffmpegPath);

      patch({ ffmpegPath: found.path });
      setFfmpegVersion(found.version);
      toast.success(t('settings.engine.ffmpegFound', { version: found.version }));
    } catch (error) {
      setFfmpegVersion('');
      toast.error(error instanceof Error ? error.message : t('settings.engine.ffmpegMissing'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.engine.title')}</CardTitle>
        <CardDescription>{t('settings.engine.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="concurrent-tasks">{t('settings.engine.concurrentTasks')}</FieldLabel>
            <Input
              id="concurrent-tasks"
              min={1}
              type="number"
              value={draft.concurrentTasks}
              onChange={(event) => patch({ concurrentTasks: Number(event.target.value) })}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="concurrent-fragments">{t('settings.engine.concurrentFragments')}</FieldLabel>
            <Input
              id="concurrent-fragments"
              min={1}
              type="number"
              value={draft.concurrentFragments}
              onChange={(event) => patch({ concurrentFragments: Number(event.target.value) })}
            />
            <FieldDescription>{t('settings.engine.concurrentFragmentsHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="rate-limit">{t('settings.engine.rateLimit')}</FieldLabel>
            <Input
              id="rate-limit"
              min={0}
              type="number"
              value={draft.rateLimitKbps}
              onChange={(event) => patch({ rateLimitKbps: Number(event.target.value) })}
            />
            <FieldDescription>{t('settings.engine.rateLimitHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="ffmpeg-path">{t('settings.engine.ffmpegPath')}</FieldLabel>
            <div className="flex gap-2">
              <Input disabled id="ffmpeg-path" value={draft.ffmpegPath} />
              <Button type="button" variant="outline" onClick={handleDetectFfmpeg}>
                {t('settings.engine.ffmpegDetect')}
              </Button>
            </div>

            <FieldDescription>
              {ffmpegVersion
                ? t('settings.engine.ffmpegFound', { version: ffmpegVersion })
                : t('settings.engine.ffmpegMissing')}
            </FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default EngineSection;
