import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

function DownloadOptionsCard() {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-bold">{t('download.options.title')}</CardTitle>
        <CardDescription>{t('download.options.description')}</CardDescription>
      </CardHeader>

      <CardFooter className="justify-end">
        <Button type="button">{t('download.options.enqueue')}</Button>
      </CardFooter>
    </Card>
  );
}

export default DownloadOptionsCard;
