import { useTranslation } from 'react-i18next';

import { useSettingsStore } from '../stores';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

function AdvancedSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);
  const patchOptions = useSettingsStore((state) => state.patchOptions);

  if (!draft) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.advanced.title')}</CardTitle>
        <CardDescription>{t('settings.advanced.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 lg:grid-cols-2">
          <Field className="lg:col-span-2">
            <FieldLabel htmlFor="extra-args">{t('settings.advanced.extraArgs')}</FieldLabel>
            <Textarea
              id="extra-args"
              placeholder={t('settings.advanced.extraArgsPlaceholder')}
              rows={4}
              value={draft.extraArgs}
              onChange={(event) => patch({ extraArgs: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="format-sort">{t('settings.advanced.formatSort')}</FieldLabel>
            <Input
              id="format-sort"
              placeholder={t('settings.advanced.formatSortPlaceholder')}
              value={draft.options.formatSort}
              onChange={(event) => patchOptions({ formatSort: event.target.value })}
            />
            <FieldDescription>{t('settings.advanced.formatSortHint')}</FieldDescription>
          </Field>
          <Field className="self-end" orientation="horizontal">
            <Switch
              checked={draft.options.checkFormats}
              id="check-formats"
              onCheckedChange={(checkFormats) => patchOptions({ checkFormats })}
            />
            <FieldLabel htmlFor="check-formats">{t('settings.advanced.checkFormats')}</FieldLabel>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default AdvancedSection;
