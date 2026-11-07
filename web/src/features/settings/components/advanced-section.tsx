import { useTranslation } from 'react-i18next';

import { useSettingsStore } from '../stores';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';

function AdvancedSection() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);
  const patch = useSettingsStore((state) => state.patch);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">{t('settings.advanced.title')}</CardTitle>
        <CardDescription>{t('settings.advanced.description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="extra-args">{t('settings.advanced.extraArgs')}</FieldLabel>
            <Textarea
              id="extra-args"
              placeholder={t('settings.advanced.extraArgsPlaceholder')}
              rows={4}
              value={draft.extraArgs}
              onChange={(event) => patch({ extraArgs: event.target.value })}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

export default AdvancedSection;
