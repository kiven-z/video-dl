import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { pickDirectory, pickFile } from '../api';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface PathFieldProps {
  id: string;
  label: string;
  value: string;
  kind: 'directory' | 'file';
  description?: string;
  errors?: Array<{ message?: string } | undefined>;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

function PathField({ id, label, value, kind, description, errors, onChange, onBlur }: PathFieldProps) {
  const { t } = useTranslation();
  const [picking, setPicking] = useState(false);
  const invalid = errors?.some((error) => Boolean(error?.message)) ?? false;

  const handleChoose = async () => {
    setPicking(true);

    try {
      let path = null;

      switch (kind) {
        case 'directory':
          path = await pickDirectory();
          break;
        case 'file':
          path = await pickFile();
          break;
        default:
          throw new Error('Invalid kind');
      }

      if (!path) {
        toast.info(t('action.selectCancelled'));

        return;
      }

      onChange(path);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('action.selectFailed'));
    } finally {
      setPicking(false);
    }
  };

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex gap-2">
        <Input
          aria-invalid={invalid || undefined}
          id={id}
          value={value}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
        />
        <Button disabled={picking} type="button" variant="outline" onClick={handleChoose}>
          {t('action.select')}
        </Button>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError errors={errors} />
    </Field>
  );
}

export default PathField;
