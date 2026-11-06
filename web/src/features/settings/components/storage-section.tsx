import type { ApiResponse } from '@/api/type';

import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useSettingsStore } from '../settings-store';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function StorageSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  const handleChooseDir = async (field: 'saveDir' | 'tempDir') => {
    try {
      const { data } = await api.post<ApiResponse<{ path: string | null }>>('/settings/pick-directory', null, {
        timeout: 0,
      });
      const path = data.data.path;

      if (!path) {
        toast.info(t('action.selectCancelled'));

        return;
      }

      patch({ [field]: path });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.selectFailed'));
    }
  };

  const handleChooseArchive = async () => {
    try {
      const { data } = await api.post<ApiResponse<{ path: string | null }>>('/settings/pick-file', null, {
        timeout: 0,
      });
      const path = data.data.path;

      if (!path) {
        toast.info(t('action.selectCancelled'));

        return;
      }

      patch({ archiveFile: path });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.selectFailed'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.storage.title')}</CardTitle>
        <CardDescription>{t('settings.storage.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="save-dir">{t('settings.storage.saveDir')}</FieldLabel>
            <div className="flex gap-2">
              <Input id="save-dir" value={draft.saveDir} onChange={(event) => patch({ saveDir: event.target.value })} />
              <Button type="button" variant="outline" onClick={() => handleChooseDir('saveDir')}>
                {t('action.select')}
              </Button>
            </div>
          </Field>
          <Field>
            <FieldLabel htmlFor="temp-dir">{t('settings.storage.tempDir')}</FieldLabel>
            <div className="flex gap-2">
              <Input id="temp-dir" value={draft.tempDir} onChange={(event) => patch({ tempDir: event.target.value })} />
              <Button type="button" variant="outline" onClick={() => handleChooseDir('tempDir')}>
                {t('action.select')}
              </Button>
            </div>
          </Field>
          <Field>
            <FieldLabel htmlFor="archive-file">{t('settings.storage.archiveFile')}</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="archive-file"
                value={draft.archiveFile}
                onChange={(event) => patch({ archiveFile: event.target.value })}
              />
              <Button type="button" variant="outline" onClick={handleChooseArchive}>
                {t('action.select')}
              </Button>
            </div>
            <FieldDescription>{t('settings.storage.archiveHint')}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="filename-template">{t('settings.storage.filenameTemplate')}</FieldLabel>
            <Input
              id="filename-template"
              value={draft.filenameTemplate}
              onChange={(event) => patch({ filenameTemplate: event.target.value })}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default StorageSection;
