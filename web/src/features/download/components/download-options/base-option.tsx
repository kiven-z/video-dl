import type { DownloadOverrides } from '@/features/download/types/download';

import { FolderOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { pickDirectory } from '@/features/settings/api';
import { MERGE_OUTPUT_FORMATS } from '@/features/settings/constants';

function BaseOption() {
  const { t } = useTranslation();
  const overrides = useProbeResultStore((state) => state.overrides);
  const setOption = useProbeResultStore((state) => state.setOption);

  const handlePickSaveDir = async () => {
    const path = await pickDirectory();

    if (path) {
      setOption('saveDir', path);
    }
  };

  return (
    <CardContent>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>{t('download.override.format')}</FieldLabel>
          <Input
            type="text"
            value={overrides.format ?? ''}
            onChange={(event) => setOption('format', event.target.value)}
          />
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.mergeOutputFormat')}</FieldLabel>
          <Select
            value={overrides.mergeOutputFormat}
            onValueChange={(value) => setOption('mergeOutputFormat', value as DownloadOverrides['mergeOutputFormat'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MERGE_OUTPUT_FORMATS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.saveDir')}</FieldLabel>
          <div className="flex gap-2">
            <Input
              className="flex-1"
              type="text"
              value={overrides.saveDir ?? ''}
              onChange={(event) => setOption('saveDir', event.target.value)}
            />
            <Button
              size="icon"
              title={t('download.override.pickDirectory')}
              type="button"
              variant="outline"
              onClick={handlePickSaveDir}
            >
              <FolderOpen className="h-4 w-4" />
            </Button>
          </div>
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.rateLimit')}</FieldLabel>
          <Input
            min={0}
            type="number"
            value={overrides.rateLimitKbps ?? ''}
            onChange={(event) =>
              setOption('rateLimitKbps', event.target.value === '' ? undefined : Number(event.target.value))
            }
          />
          <FieldDescription>{t('download.override.rateLimitHint')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.subtitleLangs')}</FieldLabel>
          <Input
            type="text"
            value={overrides.subtitleLangs ?? ''}
            onChange={(event) => setOption('subtitleLangs', event.target.value)}
          />
          <FieldDescription>{t('download.override.subtitleHint')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.audioCodec')}</FieldLabel>
          <Select
            value={overrides.audioCodec}
            onValueChange={(value) => setOption('audioCodec', value as DownloadOverrides['audioCodec'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">{t('download.override.audioCodecUnset')}</SelectItem>
              <SelectItem value="m4a">M4A</SelectItem>
              <SelectItem value="mp3">MP3</SelectItem>
              <SelectItem value="opus">OPUS</SelectItem>
              <SelectItem value="flac">FLAC</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.includeAutoSubtitles ?? false}
            onCheckedChange={(checked) => setOption('includeAutoSubtitles', checked)}
          />
          <FieldLabel>{t('download.override.includeAutoSubtitles')}</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.embedSubtitles ?? false}
            onCheckedChange={(checked) => setOption('embedSubtitles', checked)}
          />
          <FieldLabel>{t('download.override.embedSubtitles')}</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.embedThumbnail ?? false}
            onCheckedChange={(checked) => setOption('embedThumbnail', checked)}
          />
          <FieldLabel>{t('download.override.embedThumbnail')}</FieldLabel>
        </Field>
      </FieldGroup>
    </CardContent>
  );
}

export default BaseOption;
