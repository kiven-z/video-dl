import { useTranslation } from 'react-i18next';

import { useSettingsStore } from '../stores';

import PathField from './path-field';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

function StorageSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  if (!draft) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.storage.title')}</CardTitle>
        <CardDescription>{t('settings.storage.description')}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <PathField
            id="save-dir"
            kind="directory"
            label={t('settings.storage.saveDir')}
            value={draft.saveDir}
            onChange={(saveDir) => patch({ saveDir })}
          />
          <PathField
            id="temp-dir"
            kind="directory"
            label={t('settings.storage.tempDir')}
            value={draft.tempDir}
            onChange={(tempDir) => patch({ tempDir })}
          />
          <Field>
            <FieldLabel htmlFor="output-template">{t('settings.storage.outputTemplate')}</FieldLabel>
            <Input
              id="output-template"
              value={draft.outputTemplate}
              onChange={(event) => patch({ outputTemplate: event.target.value })}
            />
            <FieldDescription>{t('settings.storage.outputTemplateHint')}</FieldDescription>
          </Field>
          <PathField
            description={t('settings.storage.archiveHint')}
            id="archive-file"
            kind="file"
            label={t('settings.storage.archiveFile')}
            value={draft.archiveFile}
            onChange={(archiveFile) => patch({ archiveFile })}
          />
        </FieldGroup>

        <FieldGroup className="flex flex-col gap-2 lg:col-span-2">
          <Field orientation="horizontal">
            <Switch
              checked={draft.windowsFilenames}
              id="windows-filenames"
              onCheckedChange={(windowsFilenames) => patch({ windowsFilenames })}
            />
            <FieldLabel htmlFor="windows-filenames">{t('settings.storage.windowsFilenames')}</FieldLabel>
          </Field>
          <FieldDescription>{t('settings.storage.filenameHint')}</FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default StorageSection;
