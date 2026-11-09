import type { Settings } from '../types';

import { useTranslation } from 'react-i18next';

import { COOKIES_FROM_BROWSER_OPTIONS } from '../constants';
import { useSettingsStore } from '../stores';

import PathField from './path-field';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

function NetworkSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  if (!draft) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.network.title')}</CardTitle>
        <CardDescription>{t('settings.network.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="proxy">{t('settings.network.proxy')}</FieldLabel>
            <Input
              id="proxy"
              placeholder={t('settings.network.proxyPlaceholder')}
              value={draft.proxy}
              onChange={(event) => patch({ proxy: event.target.value })}
            />
          </Field>

          <PathField
            description={t('settings.network.cookieHint')}
            id="cookie-file"
            kind="file"
            label={t('settings.network.cookieFile')}
            value={draft.cookieFile}
            onChange={(cookieFile) => patch({ cookieFile })}
          />

          <Field>
            <FieldLabel htmlFor="cookies-from-browser">{t('settings.network.cookiesFromBrowser')}</FieldLabel>
            <Select
              value={draft.cookiesFromBrowser}
              onValueChange={(cookiesFromBrowser) =>
                patch({ cookiesFromBrowser: cookiesFromBrowser as Settings['cookiesFromBrowser'] })
              }
            >
              <SelectTrigger className="w-full" id="cookies-from-browser">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COOKIES_FROM_BROWSER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="socket-timeout">{t('settings.network.socketTimeout')}</FieldLabel>
            <Input
              id="socket-timeout"
              min={1}
              type="number"
              value={draft.socketTimeout ?? ''}
              onChange={(event) =>
                patch({ socketTimeout: event.target.value === '' ? null : Number(event.target.value) })
              }
            />
            <FieldDescription>{t('settings.network.socketTimeoutHint')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="fragment-retries">{t('settings.network.fragmentRetries')}</FieldLabel>
            <Input
              id="fragment-retries"
              min={0}
              type="number"
              value={draft.fragmentRetries ?? ''}
              onChange={(event) =>
                patch({ fragmentRetries: event.target.value === '' ? null : Number(event.target.value) })
              }
            />
          </Field>

          <Field orientation="horizontal">
            <Switch
              checked={draft.skipUnavailableFragments}
              id="skip-unavailable-fragments"
              onCheckedChange={(skipUnavailableFragments) => patch({ skipUnavailableFragments })}
            />
            <FieldLabel htmlFor="skip-unavailable-fragments">
              {t('settings.network.skipUnavailableFragments')}
            </FieldLabel>
          </Field>

          <FieldDescription className="lg:col-span-2">{t('settings.network.authHint')}</FieldDescription>
          <Field>
            <FieldLabel htmlFor="username">{t('settings.network.username')}</FieldLabel>
            <Input
              autoComplete="off"
              id="username"
              value={draft.username}
              onChange={(event) => patch({ username: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">{t('settings.network.password')}</FieldLabel>
            <Input
              autoComplete="new-password"
              id="password"
              type="password"
              value={draft.password}
              onChange={(event) => patch({ password: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="video-password">{t('settings.network.videoPassword')}</FieldLabel>
            <Input
              autoComplete="new-password"
              id="video-password"
              type="password"
              value={draft.videoPassword}
              onChange={(event) => patch({ videoPassword: event.target.value })}
            />
          </Field>
          <Field className="self-end" orientation="horizontal">
            <Switch checked={draft.useNetrc} id="use-netrc" onCheckedChange={(useNetrc) => patch({ useNetrc })} />
            <FieldLabel htmlFor="use-netrc">{t('settings.network.useNetrc')}</FieldLabel>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default NetworkSection;
