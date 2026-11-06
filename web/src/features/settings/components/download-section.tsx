import type { ApiResponse } from '@/api/type';
import type { SettingsDraft } from '../types';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useSettingsStore } from '../settings-store';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function keepCount(value: string, current: number): number {
  if (value === '') {
    return current;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed)) {
    return current;
  }

  return parsed;
}

function DownloadSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);
  const [ffmpegVersion, setFfmpegVersion] = useState('');

  const handleDetectFfmpeg = async () => {
    try {
      const { data } = await api.post<ApiResponse<{ version: string }>>('/settings/ffmpeg/detect', {
        path: draft.ffmpegPath,
      });

      setFfmpegVersion(data.data.version);
    } catch (error) {
      setFfmpegVersion('');
      toast.error(error instanceof Error ? error.message : t('settings.download.ffmpegMissing'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.download.title')}</CardTitle>
        <CardDescription>{t('settings.download.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="concurrent-tasks">{t('settings.download.concurrentTasks')}</FieldLabel>
            <Input
              id="concurrent-tasks"
              min={1}
              type="number"
              value={draft.concurrentTasks}
              onChange={(event) => patch({ concurrentTasks: keepCount(event.target.value, draft.concurrentTasks) })}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="concurrent-fragments">{t('settings.download.concurrentFragments')}</FieldLabel>
            <Input
              id="concurrent-fragments"
              min={1}
              type="number"
              value={draft.concurrentFragments}
              onChange={(event) =>
                patch({ concurrentFragments: keepCount(event.target.value, draft.concurrentFragments) })
              }
            />
            <FieldDescription>{t('settings.download.concurrentFragmentsHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="rate-limit">{t('settings.download.rateLimit')}</FieldLabel>
            <Input
              id="rate-limit"
              min={0}
              type="number"
              value={draft.rateLimitKbps}
              onChange={(event) => patch({ rateLimitKbps: keepCount(event.target.value, draft.rateLimitKbps) })}
            />
            <FieldDescription>{t('settings.download.rateLimitHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="default-format">{t('settings.download.defaultFormat')}</FieldLabel>
            <Select
              value={draft.defaultFormat}
              onValueChange={(defaultFormat) =>
                patch({ defaultFormat: defaultFormat as SettingsDraft['defaultFormat'] })
              }
            >
              <SelectTrigger className="w-full" id="default-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="best">{t('settings.download.format.best')}</SelectItem>
                <SelectItem value="1080p">{t('settings.download.format.1080p')}</SelectItem>
                <SelectItem value="m4a">{t('settings.download.format.m4a')}</SelectItem>
                <SelectItem value="mp3">{t('settings.download.format.mp3')}</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="default-subtitle">{t('settings.download.defaultSubtitle')}</FieldLabel>
            <Select
              value={draft.defaultSubtitle}
              onValueChange={(defaultSubtitle) =>
                patch({ defaultSubtitle: defaultSubtitle as SettingsDraft['defaultSubtitle'] })
              }
            >
              <SelectTrigger className="w-full" id="default-subtitle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('settings.download.subtitle.none')}</SelectItem>
                <SelectItem value="zh">{t('settings.download.subtitle.zh')}</SelectItem>
                <SelectItem value="en">{t('settings.download.subtitle.en')}</SelectItem>
                <SelectItem value="all">{t('settings.download.subtitle.all')}</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="ffmpeg-path">{t('settings.download.ffmpegPath')}</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="ffmpeg-path"
                value={draft.ffmpegPath}
                onChange={(event) => patch({ ffmpegPath: event.target.value })}
              />
              <Button type="button" variant="outline" onClick={handleDetectFfmpeg}>
                {t('settings.download.ffmpegDetect')}
              </Button>
            </div>
            {ffmpegVersion ? (
              <FieldDescription>{t('settings.download.ffmpegFound', { version: ffmpegVersion })}</FieldDescription>
            ) : null}
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default DownloadSection;
