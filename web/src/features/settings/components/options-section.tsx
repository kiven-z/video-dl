import { useEffect } from 'react';
import { Controller, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FORMAT_PRESETS, MERGE_OUTPUT_FORMATS } from '../constants';
import { SettingsFormValues } from '../validation';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface OptionsSectionProps {
  form: UseFormReturn<SettingsFormValues>;
}

function OptionsSection({ form }: OptionsSectionProps) {
  const { t } = useTranslation();
  const format = form.watch('format');
  const subtitleLangs = form.watch('subtitleLangs');

  useEffect(() => {
    if (FORMAT_PRESETS.some((item) => item === format)) {
      return;
    }

    form.setValue('format', FORMAT_PRESETS[0], { shouldDirty: true, shouldValidate: true });
  }, [format, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.options.title')}</CardTitle>
        <CardDescription>{t('settings.options.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Controller
            control={form.control}
            name="format"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="format-preset">{t('settings.options.preset')}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full" id="format-preset">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bv*+ba/b">{t('settings.options.presetBest')}</SelectItem>
                    <SelectItem value="bv*[height<=1080]+ba/b">{t('settings.options.preset1080p')}</SelectItem>
                    <SelectItem value="bv*[height<=720]+ba/b">{t('settings.options.preset720p')}</SelectItem>
                    <SelectItem value="ba/b">{t('settings.options.presetAudio')}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="mergeOutputFormat"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="merge-output-format">{t('settings.options.mergeOutputFormat')}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full" id="merge-output-format">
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
            )}
          />

          <Controller
            control={form.control}
            name="audioCodec"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="audio-codec">{t('settings.options.audioCodec')}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full" id="audio-codec">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t('settings.options.audioCodecUnset')}</SelectItem>
                    <SelectItem value="m4a">m4a</SelectItem>
                    <SelectItem value="mp3">mp3</SelectItem>
                    <SelectItem value="opus">opus</SelectItem>
                    <SelectItem value="flac">flac</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>{t('settings.options.audioHint')}</FieldDescription>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="subtitleLangs"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="subtitle-langs">{t('settings.options.subtitleLangs')}</FieldLabel>
                <Input id="subtitle-langs" placeholder={t('settings.options.subtitlePlaceholder')} {...field} />
                <FieldDescription>{t('settings.options.subtitleHint')}</FieldDescription>
              </Field>
            )}
          />
        </FieldGroup>

        <FieldGroup className="mt-2 grid grid-cols-1">
          <Controller
            control={form.control}
            name="includeAutoSubtitles"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Switch
                  checked={field.value}
                  disabled={!subtitleLangs}
                  id="include-auto-subtitles"
                  onCheckedChange={field.onChange}
                />
                <FieldLabel htmlFor="include-auto-subtitles">{t('settings.options.includeAutoSubtitles')}</FieldLabel>
                <FieldDescription>{t('settings.options.includeAutoSubtitlesHint')}</FieldDescription>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="embedSubtitles"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Switch
                  checked={field.value}
                  disabled={!subtitleLangs}
                  id="embed-subtitles"
                  onCheckedChange={field.onChange}
                />
                <FieldLabel htmlFor="embed-subtitles">{t('settings.options.embedSubtitles')}</FieldLabel>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="embedThumbnail"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Switch checked={field.value} id="embed-thumbnail" onCheckedChange={field.onChange} />
                <FieldLabel htmlFor="embed-thumbnail">{t('settings.options.embedThumbnail')}</FieldLabel>
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default OptionsSection;
