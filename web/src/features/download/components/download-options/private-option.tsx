import type { DownloadOverrides } from '@/features/download/types/download';

import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { pickFile } from '@/features/settings/api';

function PrivateOption() {
  const { t } = useTranslation();
  const overrides = useProbeResultStore((state) => state.overrides);
  const setOption = useProbeResultStore((state) => state.setOption);

  const handlePickCookieFile = async () => {
    const path = await pickFile();

    if (path) {
      setOption('cookieFile', path);
    }
  };

  return (
    <CardContent>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>{t('download.override.username')}</FieldLabel>
          <Input
            autoComplete="off"
            type="text"
            value={overrides.username ?? ''}
            onChange={(event) => setOption('username', event.target.value)}
          />
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.password')}</FieldLabel>
          <Input
            autoComplete="new-password"
            type="password"
            value={overrides.password ?? ''}
            onChange={(event) => setOption('password', event.target.value)}
          />
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.cookieFile')}</FieldLabel>
          <div className="flex gap-2">
            <Input
              className="flex-1"
              type="text"
              value={overrides.cookieFile ?? ''}
              onChange={(event) => setOption('cookieFile', event.target.value)}
            />
            <Button
              size="icon"
              title={t('download.override.pickFile')}
              type="button"
              variant="outline"
              onClick={handlePickCookieFile}
            >
              <FileText className="h-4 w-4" />
            </Button>
          </div>
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.cookiesFromBrowser')}</FieldLabel>
          <Select
            value={overrides.cookiesFromBrowser ?? ''}
            onValueChange={(value) =>
              setOption(
                'cookiesFromBrowser',
                value === '' ? undefined : (value as DownloadOverrides['cookiesFromBrowser'])
              )
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">{t('download.override.useGlobal')}</SelectItem>
              <SelectItem value="chrome">Chrome</SelectItem>
              <SelectItem value="firefox">Firefox</SelectItem>
              <SelectItem value="edge">Edge</SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription>{t('download.override.useGlobal')}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>{t('download.override.videoPassword')}</FieldLabel>
          <Input
            autoComplete="new-password"
            type="password"
            value={overrides.videoPassword ?? ''}
            onChange={(event) => setOption('videoPassword', event.target.value)}
          />
        </Field>
      </FieldGroup>
    </CardContent>
  );
}

export default PrivateOption;
