import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Settings } from '../api';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { filePicker } from '@/lib/pick';

export default function RuntimeSection() {
  const { t } = useTranslation();
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.runtime.title')}</CardTitle>
        <CardDescription>{t('settings.runtime.description')}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Controller
          control={control}
          name="ffmpegPath"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>FFmpeg</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const file = await filePicker();

                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="denoPath"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Deno</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const file = await filePicker();

                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="nodePath"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Node</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const file = await filePicker();

                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="bunPath"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Bun</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const file = await filePicker();

                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="quickjsPath"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>QuickJS</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    variant="link"
                    onClick={async () => {
                      const file = await filePicker();

                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  >
                    {t('action.select')}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
