import { useTranslation } from 'react-i18next';

export default function LibraryPage() {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{t('library.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('library.description')}</p>
      </div>
    </section>
  );
}
