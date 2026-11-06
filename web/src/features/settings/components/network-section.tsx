import type { ApiResponse } from '@/api/type';
import type { SettingsDraft } from '../types';

import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useSettingsStore } from '../settings-store';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function NetworkSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  const handleChooseCookieFile = async () => {
    try {
      const { data } = await api.post<ApiResponse<{ path: string | null }>>('/settings/pick-file', null, {
        timeout: 0,
      });
      const path = data.data.path;

      if (!path) {
        toast.info(t('action.selectCancelled'));

        return;
      }

      patch({ cookieFile: path });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.selectFailed'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.network.title')}</CardTitle>
        <CardDescription>{t('settings.network.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="cookie-file">{t('settings.network.cookieFile')}</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="cookie-file"
                placeholder={t('settings.network.cookieEmpty')}
                value={draft.cookieFile}
                onChange={(event) => patch({ cookieFile: event.target.value })}
              />
              <Button type="button" variant="outline" onClick={handleChooseCookieFile}>
                {t('action.select')}
              </Button>
            </div>
            <FieldDescription>{t('settings.network.cookieHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="browser">{t('settings.network.browser')}</FieldLabel>
            <Select
              value={draft.browser}
              onValueChange={(browser) => patch({ browser: browser as SettingsDraft['browser'] })}
            >
              <SelectTrigger className="w-full" id="browser">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('settings.network.browserNone')}</SelectItem>
                <SelectItem value="chrome">Chrome</SelectItem>
                <SelectItem value="firefox">Firefox</SelectItem>
                <SelectItem value="edge">Edge</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="proxy">{t('settings.network.proxy')}</FieldLabel>
            <Input
              id="proxy"
              placeholder={t('settings.network.proxyPlaceholder')}
              value={draft.proxy}
              onChange={(event) => patch({ proxy: event.target.value })}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default NetworkSection;
