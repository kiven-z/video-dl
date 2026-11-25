import { Controller, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { pickPath } from '../utils/picker';
import { SettingsFormValues } from '../validation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface EngineSectionProps {
  form: UseFormReturn<SettingsFormValues>;
}

function EngineSection({ form }: EngineSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.engine.title')}</CardTitle>
        <CardDescription>{t('settings.engine.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Controller
            control={form.control}
            name="concurrentTasks"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="concurrent-tasks">{t('settings.engine.concurrentTasks')}</FieldLabel>
                <Input
                  id="concurrent-tasks"
                  min={1}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.concurrentTasksHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="concurrentFragments"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="concurrent-fragments">{t('settings.engine.concurrentFragments')}</FieldLabel>
                <Input
                  id="concurrent-fragments"
                  min={1}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.concurrentFragmentsHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="rateLimitKbps"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="rate-limit">{t('settings.engine.rateLimit')}</FieldLabel>
                <Input
                  id="rate-limit"
                  min={0}
                  type="number"
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
                <FieldDescription>{t('settings.engine.rateLimitHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="ffmpegPath"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="ffmpeg-path">{t('settings.engine.ffmpegPath')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    aria-invalid={fieldState.invalid || undefined}
                    id="ffmpeg-path"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('file');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="denoPath"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="deno-path">{t('settings.engine.denoPath')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="deno-path"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('file');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="nodePath"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="node-path">{t('settings.engine.nodePath')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="node-path"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('file');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="bunPath"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="bun-path">{t('settings.engine.bunPath')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="bun-path"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('file');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="quickjsPath"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="quickjs-path">{t('settings.engine.quickjsPath')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="quickjs-path"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('file');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default EngineSection;
