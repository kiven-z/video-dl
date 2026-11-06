import { useTranslation } from 'react-i18next';

export default function TaskPage() {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('task.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('task.description')}</p>
      </div>
    </section>
  );
}
