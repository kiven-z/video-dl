import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Settings } from '../api';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

export default function SubtitleSection() {
  const { t } = useTranslation();
  const { control } = useFormContext<Settings>();

  const subtitleLangs = useWatch({ control, name: 'subtitleLangs' });
  const subtitleEnabled = subtitleLangs.trim() !== '';

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.subtitle.title')}</CardTitle>
        <CardDescription>{t('settings.subtitle.description')}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4">
        <Controller
          control={control}
          name="subtitleLangs"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.subtitle.subtitleLangs')}</FieldLabel>
                <Input {...field} aria-invalid={fieldState.invalid} id={field.name} />
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="includeAutoSubtitles"
          render={({ field }) => (
            <Field orientation="horizontal">
              <FieldLabel htmlFor={field.name}>{t('settings.subtitle.includeAutoSubtitles')}</FieldLabel>
              <Switch
                checked={field.value}
                disabled={!subtitleEnabled}
                id={field.name}
                onCheckedChange={field.onChange}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="embedSubtitles"
          render={({ field }) => (
            <Field orientation="horizontal">
              <FieldLabel htmlFor={field.name}>{t('settings.subtitle.embedSubtitles')}</FieldLabel>
              <Switch
                checked={field.value}
                disabled={!subtitleEnabled}
                id={field.name}
                onCheckedChange={field.onChange}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="embedThumbnail"
          render={({ field }) => (
            <Field orientation="horizontal">
              <FieldLabel htmlFor={field.name}>{t('settings.subtitle.embedThumbnail')}</FieldLabel>
              <Switch checked={field.value} id={field.name} onCheckedChange={field.onChange} />
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
