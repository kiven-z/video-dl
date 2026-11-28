import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Settings } from '../api';
import { cookiesFromBrowsers } from '../constants';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { filePicker } from '@/lib/pick';

export default function AccessSection() {
  const { t } = useTranslation();
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.access.title')}</CardTitle>
        <CardDescription>{t('settings.access.description')}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Controller
          control={control}
          name="cookieFile"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.access.cookieFile')}</FieldLabel>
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
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="cookiesFromBrowser"
          render={({ field }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.access.cookiesFromBrowser')}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.access.cookiesFromBrowserPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {cookiesFromBrowsers().map((browser) => (
                      <SelectItem key={browser.value} value={browser.value}>
                        {browser.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="username"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.access.username')}</FieldLabel>
                <Input {...field} aria-invalid={fieldState.invalid} id={field.name} />
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.access.password')}</FieldLabel>
                <Input {...field} aria-invalid={fieldState.invalid} id={field.name} type="password" />
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="videoPassword"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>{t('settings.access.videoPassword')}</FieldLabel>
                <Input {...field} aria-invalid={fieldState.invalid} id={field.name} type="password" />
              </Field>
            );
          }}
        />
      </CardContent>
    </Card>
  );
}
