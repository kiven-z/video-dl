import { Controller, useFormContext } from 'react-hook-form';

import { Settings } from '../api';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function NetworkSection() {
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>网络</CardTitle>
        <CardDescription>网络请求、下载速度限制、并行等</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
        <Controller
          control={control}
          name="proxy"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>代理</FieldLabel>
              <Input {...field} aria-invalid={fieldState.invalid} id={field.name} />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="rateLimitKbps"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>限速（KiB/s）</FieldLabel>
              <Input
                {...field}
                aria-invalid={fieldState.invalid}
                id={field.name}
                min={0}
                step={1}
                type="number"
                onChange={(event) => field.onChange(Number(event?.target?.value ?? 0))}
              />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="concurrentFragments"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>并发分片数</FieldLabel>
              <Input
                {...field}
                aria-invalid={fieldState.invalid}
                id={field.name}
                min={1}
                step={1}
                type="number"
                onChange={(event) => field.onChange(Number(event?.target?.value ?? 0))}
              />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="concurrentTasks"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>并发任务数</FieldLabel>
              <Input
                {...field}
                aria-invalid={fieldState.invalid}
                id={field.name}
                min={1}
                step={1}
                type="number"
                onChange={(event) => field.onChange(Number(event?.target?.value ?? 0))}
              />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
