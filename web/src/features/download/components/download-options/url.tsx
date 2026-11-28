import { Controller, useFormContext } from 'react-hook-form';

import { CardContent } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function DownloadOptionsUrl() {
  const { control } = useFormContext();

  return (
    <CardContent className="grid grid-cols-1">
      <Controller
        control={control}
        name="url"
        render={({ field, fieldState }) => {
          return (
            <Field>
              <FieldLabel>视频地址</FieldLabel>
              <Input {...field} aria-invalid={fieldState.invalid} id={field.name} placeholder="输入视频地址" />
            </Field>
          );
        }}
      />
    </CardContent>
  );
}
