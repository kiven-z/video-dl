import type { TaskStatus } from '@/components/task';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { taskStatuses } from '../constants';

import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface TaskFormValues {
  url: string;
  status: TaskStatus[];
  title: string;
  filename: string;
}

interface TaskFormProps {
  onSubmit: () => void;
  onReset: () => void;
}

export default function TaskForm({ onSubmit, onReset }: TaskFormProps) {
  const { t } = useTranslation();
  const { control } = useFormContext<TaskFormValues>();

  return (
    <form className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={onSubmit}>
      <Controller
        control={control}
        name="url"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={field.name}>{t('task.filter.url')}</FieldLabel>
            <Input
              {...field}
              aria-invalid={fieldState.invalid}
              id={field.name}
              placeholder={t('task.filter.urlPlaceholder')}
            />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Field>
        )}
      />

      <TaskStatusField />

      <Controller
        control={control}
        name="title"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={field.name}>{t('task.filter.title')}</FieldLabel>
            <Input
              {...field}
              aria-invalid={fieldState.invalid}
              id={field.name}
              placeholder={t('task.filter.titlePlaceholder')}
            />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="filename"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={field.name}>{t('task.filter.filename')}</FieldLabel>
            <Input
              {...field}
              aria-invalid={fieldState.invalid}
              id={field.name}
              placeholder={t('task.filter.filenamePlaceholder')}
            />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Field>
        )}
      />

      <Field>
        <FieldLabel aria-hidden className="invisible">
          {t('task.filter.actions')}
        </FieldLabel>
        <div className="flex gap-2">
          <Button type="submit">{t('task.filter.search')}</Button>
          <Button type="button" variant="secondary" onClick={onReset}>
            {t('task.filter.reset')}
          </Button>
        </div>
      </Field>
    </form>
  );
}

function TaskStatusField() {
  const { t } = useTranslation();
  const { control } = useFormContext<TaskFormValues>();
  const anchor = useComboboxAnchor();
  const statuses = taskStatuses();

  return (
    <Controller
      control={control}
      name="status"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel>{t('task.filter.status')}</FieldLabel>
          <Combobox
            multiple
            itemToStringLabel={(item) => item.label}
            items={statuses}
            value={statuses.filter((status) => field.value.includes(status.value))}
            onValueChange={(items) => field.onChange(items.map((item) => item.value))}
          >
            <ComboboxChips ref={anchor} aria-invalid={fieldState.invalid}>
              <ComboboxValue>
                {(values) => (
                  <>
                    {values.map((item: { value: string; label: string }) => (
                      <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
                    ))}
                    <ComboboxChipsInput
                      id={field.name}
                      placeholder={values.length === 0 ? t('task.filter.statusPlaceholder') : ''}
                      onBlur={field.onBlur}
                    />
                  </>
                )}
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>{t('task.filter.statusEmpty')}</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
        </Field>
      )}
    />
  );
}
