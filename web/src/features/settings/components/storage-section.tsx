import type { UseFormReturn } from 'react-hook-form';
import type { SettingsFormValues } from '../validation';

import { LinkIcon } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import PathField from './path-field';

import ExternalLink from '@/components/link/external-link';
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
              <PathField
                description={t('settings.storage.saveDirHint')}
                errors={fieldState.error ? [fieldState.error] : []}
                id="save-dir"
                kind="directory"
                label={t('settings.storage.saveDir')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={form.control}
            name="tempDir"
            render={({ field }) => (
              <PathField
                description={t('settings.storage.tempDirHint')}
                id="temp-dir"
                kind="directory"
                label={t('settings.storage.tempDir')}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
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
              <PathField
                description={t('settings.storage.archiveHint')}
                id="archive-file"
                kind="file"
                label={t('settings.storage.archiveFile')}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default StorageSection;
