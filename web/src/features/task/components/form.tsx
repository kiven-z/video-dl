import type { TaskStatus } from '@/components/task';

import { Controller, useFormContext } from 'react-hook-form';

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
  const { control } = useFormContext<TaskFormValues>();

  return (
    <form className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={onSubmit}>
      <Controller
        control={control}
        name="url"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={field.name}>视频地址</FieldLabel>
            <Input {...field} aria-invalid={fieldState.invalid} id={field.name} placeholder="按地址筛选" />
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
            <FieldLabel htmlFor={field.name}>标题</FieldLabel>
            <Input {...field} aria-invalid={fieldState.invalid} id={field.name} placeholder="按标题筛选" />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="filename"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={field.name}>文件名</FieldLabel>
            <Input {...field} aria-invalid={fieldState.invalid} id={field.name} placeholder="按文件名筛选" />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Field>
        )}
      />

      <Field>
        <FieldLabel aria-hidden className="invisible">
          操作
        </FieldLabel>
        <div className="flex gap-2">
          <Button type="submit">查询</Button>
          <Button type="button" variant="secondary" onClick={onReset}>
            重置
          </Button>
        </div>
      </Field>
    </form>
  );
}

function TaskStatusField() {
  const { control } = useFormContext<TaskFormValues>();
  const anchor = useComboboxAnchor();

  return (
    <Controller
      control={control}
      name="status"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel>状态</FieldLabel>
          <Combobox
            multiple
            itemToStringLabel={(item) => item.label}
            items={taskStatuses}
            value={taskStatuses.filter((status) => field.value.includes(status.value))}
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
                      placeholder={values.length === 0 ? '选择状态' : ''}
                      onBlur={field.onBlur}
                    />
                  </>
                )}
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>没有匹配的状态</ComboboxEmpty>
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
