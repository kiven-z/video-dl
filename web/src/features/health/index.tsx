import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { getHealth } from './api';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function Health() {
  const { t } = useTranslation();
  const [health, setHealth] = useState({
    data: '',
    message: '',
  });

  const checkHealth = async (showMessage = false) => {
    try {
      const { data, message } = await getHealth();

      setHealth({ data, message });

      showMessage && toast.success(message);
    } catch (error) {
      setHealth({
        data: '',
        message: error instanceof Error ? error.message : 'Unknown error',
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
            <AlertTitle />
          </Alert>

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
              <span className="font-medium">data:</span> {health.data}
              <br />
              <span className="font-medium">message:</span> {health.message}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}

export default Health;
