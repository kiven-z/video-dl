import type { UseFormReturn } from 'react-hook-form';
import type { SettingsFormValues } from '../validation';

import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { pickPath } from '../utils/picker';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NetworkSectionProps {
  form: UseFormReturn<SettingsFormValues>;
}

function NetworkSection({ form }: NetworkSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.network.title')}</CardTitle>
        <CardDescription>{t('settings.network.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Controller
            control={form.control}
            name="proxy"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="proxy">{t('settings.network.proxy')}</FieldLabel>
                <Input id="proxy" placeholder={t('settings.network.proxyPlaceholder')} {...field} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="cookieFile"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="cookie-file">{t('settings.network.cookieFile')}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="cookie-file"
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
                <FieldDescription>{t('settings.network.cookieHint')}</FieldDescription>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="cookiesFromBrowser"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="cookies-from-browser">{t('settings.network.cookiesFromBrowser')}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full" id="cookies-from-browser">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t('settings.network.cookiesFromBrowserUnset')}</SelectItem>
                    <SelectItem value="chrome">Chrome</SelectItem>
                    <SelectItem value="firefox">Firefox</SelectItem>
                    <SelectItem value="edge">Edge</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>{t('settings.network.cookiesFromBrowserHint')}</FieldDescription>
              </Field>
            )}
          />

          <FieldDescription className="lg:col-span-2">{t('settings.network.authHint')}</FieldDescription>

          <Controller
            control={form.control}
            name="username"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="username">{t('settings.network.username')}</FieldLabel>
                <Input autoComplete="off" id="username" {...field} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="password"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="password">{t('settings.network.password')}</FieldLabel>
                <Input autoComplete="new-password" id="password" type="password" {...field} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="videoPassword"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="video-password">{t('settings.network.videoPassword')}</FieldLabel>
                <Input autoComplete="new-password" id="video-password" type="password" {...field} />
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default NetworkSection;
