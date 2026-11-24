import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { getHealth } from '../api';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function OverviewSection() {
  const { t } = useTranslation();
  const [health, setHealth] = useState({
    data: '',
    message: '',
  });

  const checkHealth = async (showMessage = false) => {
    try {
      const result = await getHealth();

      setHealth({ data: result.data, message: result.message });

      showMessage && toast.success(result.message);
    } catch (error) {
      setHealth({
        data: '',
        message: error instanceof Error ? error.message : t('health.unknownError'),
      });
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between gap-2">
            <span>{t('health.title')}</span>
            <Button variant="ghost" onClick={() => checkHealth(true)}>
              {t('health.check')}
            </Button>
          </CardTitle>

          <CardDescription>{t('health.description')}</CardDescription>
        </CardHeader>

        <CardContent>
          <Alert>
            {health.data === 'ok' ? (
              <AlertTitle className="flex items-start gap-2">
                <span className="mt-1 inline-block size-3 shrink-0 rounded-full bg-emerald-500" />
                {t('health.status.ok')}
              </AlertTitle>
            ) : (
              <AlertTitle className="flex items-start gap-2">
                <span className="mt-1 inline-block size-3 shrink-0 rounded-full bg-red-500" />
                {t('health.status.error')}
              </AlertTitle>
            )}
            <AlertDescription>
              <span className="font-medium">
                {t('health.field.data')}: {health.data}
              </span>
              <br />
              <span className="font-medium">
                {t('health.field.message')}: {health.message}
              </span>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}

export default OverviewSection;
