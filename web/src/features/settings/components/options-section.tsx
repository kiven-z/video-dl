import type { DownloadOptions } from '../types';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AUDIO_CODECS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS, SUBTITLE_FORMATS } from '../constants';
import { useSettingsStore } from '../stores';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

type FormatChoice = (typeof FORMAT_PRESETS)[number]['id'] | 'custom';

function OptionsSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patchOptions = useSettingsStore((state) => state.patchOptions);
  const [forcedCustom, setForcedCustom] = useState(false);
  const format = draft?.options.format;

  useEffect(() => {
    setForcedCustom(false);
  }, [format]);

  if (!draft) {
    return null;
  }

  const { options } = draft;

  const matched = FORMAT_PRESETS.find((item) => item.format === options.format);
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
    patchOptions({ format: preset.format });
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
              <Input
                id="format"
                value={options.format}
                onChange={(event) => patchOptions({ format: event.target.value })}
              />
            </Field>
          ) : null}

          <Field>
            <FieldLabel htmlFor="merge-output-format">{t('settings.options.mergeOutputFormat')}</FieldLabel>
            <Select
              value={options.mergeOutputFormat}
              onValueChange={(mergeOutputFormat) =>
                patchOptions({ mergeOutputFormat: mergeOutputFormat as DownloadOptions['mergeOutputFormat'] })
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
            <FieldLabel htmlFor="extract-audio">{t('settings.options.extractAudio')}</FieldLabel>
            <div className="flex h-9 items-center">
              <Switch
                checked={options.extractAudio}
                id="extract-audio"
                onCheckedChange={(extractAudio) => patchOptions({ extractAudio })}
              />
            </div>
            <FieldDescription>{t('settings.options.extractAudioHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="audio-quality">{t('settings.options.audioQuality')}</FieldLabel>
            <Input
              disabled={!options.extractAudio}
              id="audio-quality"
              placeholder={t('settings.options.audioQualityPlaceholder')}
              value={options.audioQuality}
              onChange={(event) => patchOptions({ audioQuality: event.target.value })}
            />
            <FieldDescription>{t('settings.options.audioQualityHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="audio-codec">{t('settings.options.audioCodec')}</FieldLabel>
            <Select
              value={options.audioCodec}
              onValueChange={(audioCodec) => patchOptions({ audioCodec: audioCodec as DownloadOptions['audioCodec'] })}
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
              value={options.subtitleLangs}
              onChange={(event) => patchOptions({ subtitleLangs: event.target.value })}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="subtitles-format">{t('settings.options.subtitlesFormat')}</FieldLabel>
            <Select
              value={options.subtitlesFormat}
              onValueChange={(subtitlesFormat) =>
                patchOptions({ subtitlesFormat: subtitlesFormat as DownloadOptions['subtitlesFormat'] })
              }
            >
              <SelectTrigger className="w-full" id="subtitles-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUBTITLE_FORMATS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-2">
            <Field orientation="horizontal">
              <Switch
                checked={options.includeAutoSubtitles}
                disabled={!options.subtitleLangs}
                id="include-auto-subtitles"
                onCheckedChange={(includeAutoSubtitles) => patchOptions({ includeAutoSubtitles })}
              />
              <FieldLabel htmlFor="include-auto-subtitles">{t('settings.options.includeAutoSubtitles')}</FieldLabel>
            </Field>

            <Field orientation="horizontal">
              <Switch
                checked={options.embedSubtitles}
                disabled={!options.subtitleLangs}
                id="embed-subtitles"
                onCheckedChange={(embedSubtitles) => patchOptions({ embedSubtitles })}
              />
              <FieldLabel htmlFor="embed-subtitles">{t('settings.options.embedSubtitles')}</FieldLabel>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:col-span-2">
            <Field orientation="horizontal">
              <Switch
                checked={options.embedThumbnail}
                id="embed-thumbnail"
                onCheckedChange={(embedThumbnail) => patchOptions({ embedThumbnail })}
              />
              <FieldLabel htmlFor="embed-thumbnail">{t('settings.options.embedThumbnail')}</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch
                checked={options.embedMetadata}
                id="embed-metadata"
                onCheckedChange={(embedMetadata) => patchOptions({ embedMetadata })}
              />
              <FieldLabel htmlFor="embed-metadata">{t('settings.options.embedMetadata')}</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch
                checked={options.embedChapters}
                id="embed-chapters"
                onCheckedChange={(embedChapters) => patchOptions({ embedChapters })}
              />
              <FieldLabel htmlFor="embed-chapters">{t('settings.options.embedChapters')}</FieldLabel>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-2">
            <Field orientation="horizontal">
              <Switch
                checked={options.writeDescription}
                id="write-description"
                onCheckedChange={(writeDescription) => patchOptions({ writeDescription })}
              />
              <FieldLabel htmlFor="write-description">{t('settings.options.writeDescription')}</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch
                checked={options.writeAllThumbnails}
                id="write-all-thumbnails"
                onCheckedChange={(writeAllThumbnails) => patchOptions({ writeAllThumbnails })}
              />
              <FieldLabel htmlFor="write-all-thumbnails">{t('settings.options.writeAllThumbnails')}</FieldLabel>
            </Field>
          </div>

          <Accordion className="lg:col-span-2" type="multiple">
            <AccordionItem value="playlist">
              <AccordionTrigger>{t('settings.options.playlistTitle')}</AccordionTrigger>
              <AccordionContent>
                <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
                  <Field orientation="horizontal">
                    <Switch
                      checked={options.noPlaylist}
                      id="no-playlist"
                      onCheckedChange={(noPlaylist) => patchOptions({ noPlaylist })}
                    />
                    <FieldLabel htmlFor="no-playlist">{t('settings.options.noPlaylist')}</FieldLabel>
                  </Field>
                  <FieldDescription className="lg:col-span-2">{t('settings.options.noPlaylistHint')}</FieldDescription>
                  <Field>
                    <FieldLabel htmlFor="playlist-start">{t('settings.options.playlistStart')}</FieldLabel>
                    <Input
                      id="playlist-start"
                      min={1}
                      type="number"
                      value={options.playlistStart ?? ''}
                      onChange={(event) =>
                        patchOptions({ playlistStart: event.target.value === '' ? null : Number(event.target.value) })
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="playlist-end">{t('settings.options.playlistEnd')}</FieldLabel>
                    <Input
                      id="playlist-end"
                      min={1}
                      type="number"
                      value={options.playlistEnd ?? ''}
                      onChange={(event) =>
                        patchOptions({ playlistEnd: event.target.value === '' ? null : Number(event.target.value) })
                      }
                    />
                  </Field>
                  <Field className="lg:col-span-2">
                    <FieldLabel htmlFor="playlist-items">{t('settings.options.playlistItems')}</FieldLabel>
                    <Input
                      id="playlist-items"
                      placeholder={t('settings.options.playlistItemsPlaceholder')}
                      value={options.playlistItems}
                      onChange={(event) => patchOptions({ playlistItems: event.target.value })}
                    />
                    <FieldDescription>{t('settings.options.playlistItemsHint')}</FieldDescription>
                  </Field>
                </FieldGroup>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default OptionsSection;
