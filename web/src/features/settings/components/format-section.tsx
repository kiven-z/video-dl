import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Settings } from '../api';
import { audioCodecs, formatPresets, MERGE_OUTPUT_FORMATS } from '../constants';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function FormatSection() {
  const { t } = useTranslation();
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.format.title')}</CardTitle>
        <CardDescription>{t('settings.format.description')}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Controller
          control={control}
          name="format"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>{t('settings.format.format')}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue placeholder={t('settings.format.formatPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {formatPresets().map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="mergeOutputFormat"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>{t('settings.format.mergeOutputFormat')}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue placeholder={t('settings.format.mergeOutputFormatPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {MERGE_OUTPUT_FORMATS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="audioCodec"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>{t('settings.format.audioCodec')}</FieldLabel>
              <Select
                value={field.value || 'none'}
                onValueChange={(value) => field.onChange(value === 'none' ? '' : value)}
              >
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {audioCodecs().map((item) => (
                    <SelectItem key={item.value || 'none'} value={item.value || 'none'}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
