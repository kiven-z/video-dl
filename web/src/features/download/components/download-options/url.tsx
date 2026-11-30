import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { CardContent } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function DownloadOptionsUrl() {
  const { t } = useTranslation();
  const { control } = useFormContext();

  return (
    <CardContent className="grid grid-cols-1">
      <Controller
        control={control}
        name="url"
        render={({ field, fieldState }) => {
          return (
            <Field>
              <FieldLabel>{t('download.url.label')}</FieldLabel>
              <Input
                {...field}
                aria-invalid={fieldState.invalid}
                id={field.name}
                placeholder={t('download.url.placeholder')}
              />
            </Field>
          );
        }}
      />
    </CardContent>
  );
}
