import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { audioCodecs, formatPresets, MERGE_OUTPUT_FORMATS } from '@/features/settings/constants';
import { directoryPicker } from '@/lib/pick';

export default function DownloadOptionsSettings() {
  const { t } = useTranslation();
  const { control } = useFormContext();

  return (
    <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Controller
        control={control}
        name="saveDir"
        render={({ field, fieldState }) => {
          return (
            <Field>
              <FieldLabel>{t('settings.output.saveDir')}</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const directory = await directoryPicker();

                      if (directory) {
                        field.onChange(directory);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          );
        }}
      />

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
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {audioCodecs().map((codec) => (
                  <SelectItem key={codec.value} value={codec.value}>
                    {codec.label}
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
        name="rateLimitKbps"
        render={({ field, fieldState }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t('download.rateLimitKbps')}</FieldLabel>
            <Input
              {...field}
              aria-invalid={fieldState.invalid}
              id={field.name}
              min={0}
              step={1}
              type="number"
              onChange={(event) => field.onChange(Number(event.target.value))}
            />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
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
  );
}
