import { Controller, useFormContext } from 'react-hook-form';

import { Settings } from '../api';
import { AUDIO_CODECS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS } from '../constants';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function FormatSection() {
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>格式</CardTitle>
        <CardDescription>文件名如何组织、文件如何归档</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Controller
          control={control}
          name="format"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>文件名格式</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue placeholder="选择文件名格式" />
                </SelectTrigger>
                <SelectContent>
                  {FORMAT_PRESETS.map((preset) => (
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
              <FieldLabel htmlFor={field.name}>合并格式</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue placeholder="选择合并格式" />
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
              <FieldLabel htmlFor={field.name}>音频编码</FieldLabel>
              <Select
                value={field.value || 'none'}
                onValueChange={(value) => field.onChange(value === 'none' ? '' : value)}
              >
                <SelectTrigger aria-invalid={fieldState.invalid} className="w-full" id={field.name}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AUDIO_CODECS.map((item) => (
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
