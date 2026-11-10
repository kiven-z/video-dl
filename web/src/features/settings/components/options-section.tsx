import type { Settings } from '../types';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AUDIO_CODECS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS } from '../constants';
import { useSettingsStore } from '../stores';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

type FormatChoice = (typeof FORMAT_PRESETS)[number]['id'] | 'custom';

function OptionsSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);
  const [forcedCustom, setForcedCustom] = useState(false);
  const format = draft?.format;

  useEffect(() => {
    setForcedCustom(false);
  }, [format]);

  if (!draft) {
    return null;
  }

  const matched = FORMAT_PRESETS.find((item) => item.format === draft.format);
  const presetValue: FormatChoice = forcedCustom || !matched ? 'custom' : matched.id;

  const handlePresetChange = (value: string) => {
    if (value === 'custom') {
      setForcedCustom(true);

      return;
    }

    const preset = FORMAT_PRESETS.find((item) => item.id === value);

    if (!preset) {
      return;
    }

    setForcedCustom(false);
    patch({ format: preset.format });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.options.title')}</CardTitle>
        <CardDescription>{t('settings.options.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="format-preset">{t('settings.options.preset')}</FieldLabel>
            <Select value={presetValue} onValueChange={handlePresetChange}>
              <SelectTrigger className="w-full" id="format-preset">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="best">{t('settings.options.presetBest')}</SelectItem>
                <SelectItem value="1080p">{t('settings.options.preset1080p')}</SelectItem>
                <SelectItem value="720p">{t('settings.options.preset720p')}</SelectItem>
                <SelectItem value="audio">{t('settings.options.presetAudio')}</SelectItem>
                <SelectItem value="custom">{t('settings.options.presetCustom')}</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          {presetValue === 'custom' ? (
            <Field>
              <FieldLabel htmlFor="format">{t('settings.options.format')}</FieldLabel>
              <Input id="format" value={draft.format} onChange={(event) => patch({ format: event.target.value })} />
            </Field>
          ) : null}

          <Field>
            <FieldLabel htmlFor="merge-output-format">{t('settings.options.mergeOutputFormat')}</FieldLabel>
            <Select
              value={draft.mergeOutputFormat}
              onValueChange={(mergeOutputFormat) =>
                patch({ mergeOutputFormat: mergeOutputFormat as Settings['mergeOutputFormat'] })
              }
            >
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

          <Field>
            <FieldLabel htmlFor="audio-codec">{t('settings.options.audioCodec')}</FieldLabel>
            <Select
              value={draft.audioCodec}
              onValueChange={(audioCodec) => patch({ audioCodec: audioCodec as Settings['audioCodec'] })}
            >
              <SelectTrigger className="w-full" id="audio-codec">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AUDIO_CODECS.map((codec) => (
                  <SelectItem key={codec} value={codec}>
                    {codec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>{t('settings.options.audioHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="subtitle-langs">{t('settings.options.subtitleLangs')}</FieldLabel>
            <Input
              id="subtitle-langs"
              placeholder={t('settings.options.subtitlePlaceholder')}
              value={draft.subtitleLangs}
              onChange={(event) => patch({ subtitleLangs: event.target.value })}
            />
            <FieldDescription>{t('settings.options.subtitleHint')}</FieldDescription>
          </Field>
        </FieldGroup>

        <FieldGroup className="mt-2 grid grid-cols-1">
          <Field orientation="horizontal">
            <Switch
              checked={draft.noPlaylist}
              id="no-playlist"
              onCheckedChange={(noPlaylist) => patch({ noPlaylist })}
            />
            <FieldLabel htmlFor="no-playlist">{t('settings.options.noPlaylist')}</FieldLabel>
            <FieldDescription>{t('settings.options.noPlaylistHint')}</FieldDescription>
          </Field>

          <Field orientation="horizontal">
            <Switch
              checked={draft.includeAutoSubtitles}
              disabled={!draft.subtitleLangs}
              id="include-auto-subtitles"
              onCheckedChange={(includeAutoSubtitles) => patch({ includeAutoSubtitles })}
            />
            <FieldLabel htmlFor="include-auto-subtitles">{t('settings.options.includeAutoSubtitles')}</FieldLabel>
            <FieldDescription>{t('settings.options.includeAutoSubtitlesHint')}</FieldDescription>
          </Field>

          <Field orientation="horizontal">
            <Switch
              checked={draft.embedSubtitles}
              disabled={!draft.subtitleLangs}
              id="embed-subtitles"
              onCheckedChange={(embedSubtitles) => patch({ embedSubtitles })}
            />
            <FieldLabel htmlFor="embed-subtitles">{t('settings.options.embedSubtitles')}</FieldLabel>
          </Field>

          <Field orientation="horizontal">
            <Switch
              checked={draft.embedThumbnail}
              id="embed-thumbnail"
              onCheckedChange={(embedThumbnail) => patch({ embedThumbnail })}
            />
            <FieldLabel htmlFor="embed-thumbnail">{t('settings.options.embedThumbnail')}</FieldLabel>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default OptionsSection;
