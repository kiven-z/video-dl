import type { UseFormReturn } from 'react-hook-form';
import type { SettingsFormValues } from '../validation';

import { LinkIcon } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { pickPath } from '../utils/picker';

import ExternalLink from '@/components/link/external-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface StorageSectionProps {
  form: UseFormReturn<SettingsFormValues>;
}

function StorageSection({ form }: StorageSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.storage.title')}</CardTitle>
        <CardDescription>{t('settings.storage.description')}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Controller
            control={form.control}
            name="saveDir"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="save-dir">{t('settings.storage.saveDir')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    aria-invalid={fieldState.invalid || undefined}
                    id="save-dir"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('directory');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
                <FieldDescription>{t('settings.storage.saveDirHint')}</FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="tempDir"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="temp-dir">{t('settings.storage.tempDir')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="temp-dir"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      const path = await pickPath('directory');

                      if (path) {
                        field.onChange(path);
                      }
                    }}
                  >
                    {t('action.select')}
                  </Button>
                </div>
                <FieldDescription>{t('settings.storage.tempDirHint')}</FieldDescription>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="outputTemplate"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="output-template">{t('settings.storage.outputTemplate')}</FieldLabel>
                <Input id="output-template" {...field} />
                <FieldDescription>
                  <Trans
                    components={{
                      doc: (
                        <ExternalLink href="https://github.com/yt-dlp/yt-dlp#output-template">
                          <LinkIcon className="h-4 w-4" />
                        </ExternalLink>
                      ),
                    }}
                    i18nKey="settings.storage.outputTemplateHint"
                  />
                </FieldDescription>
                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="archiveFile"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="archive-file">{t('settings.storage.archiveFile')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="archive-file"
                    value={field.value}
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
                <FieldDescription>{t('settings.storage.archiveHint')}</FieldDescription>
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default StorageSection;
