import { Controller, useFormContext } from 'react-hook-form';

import { Settings } from '../api';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { directoryPicker, filePicker } from '@/lib/pick';

export default function OutputSection() {
  const { control } = useFormContext<Settings>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>输出</CardTitle>
        <CardDescription>文件写在哪、叫什么、是否记录已下载</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Controller
          control={control}
          name="saveDir"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>保存目录</FieldLabel>
                <InputGroup>
                  <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      variant="link"
                      onClick={async () => {
                        const directory = await directoryPicker();

                        if (directory) {
                          field.onChange(directory);
                        }
                      }}
                    >
                      选择
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="tempDir"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>临时目录</FieldLabel>
                <InputGroup>
                  <InputGroupInput {...field} aria-invalid={fieldState.invalid} id={field.name} />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      variant="link"
                      onClick={async () => {
                        const directory = await directoryPicker();

                        if (directory) {
                          field.onChange(directory);
                        }
                      }}
                    >
                      选择
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="outputTemplate"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>输出模板</FieldLabel>
                <Input {...field} aria-invalid={fieldState.invalid} id={field.name} />
                {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="archiveFile"
          render={({ field, fieldState }) => {
            return (
              <Field>
                <FieldLabel>归档文件</FieldLabel>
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
                      选择
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            );
          }}
        />
      </CardContent>
    </Card>
  );
}
