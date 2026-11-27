import { useQuery } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { healthQuery } from '../queries';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ServiceSection() {
  const { t } = useTranslation();
  const { isFetching, isError, error, data, refetch } = useQuery(healthQuery.overview());

  if (isFetching) {
    return (
      <DependenciesCard isFetching={isFetching} refetch={refetch}>
        <Loading />
      </DependenciesCard>
    );
  }

  if (isError) {
    return (
      <DependenciesCard isFetching={isFetching} refetch={refetch}>
        <div>Error：{error.message}</div>
      </DependenciesCard>
    );
  }

  return (
    <DependenciesCard isFetching={isFetching} refetch={refetch}>
      <div>
        {t('health.service.status')}：{data.data}
      </div>
      <div>
        {t('health.service.message')}：{data.message}
      </div>
    </DependenciesCard>
  );
}

interface DependenciesCardProps {
  children: ReactNode;
  isFetching: boolean;
  refetch: () => void;
}

function DependenciesCard({ children, isFetching, refetch }: DependenciesCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('health.service.title')}</CardTitle>
        <CardDescription>{t('health.service.description')}</CardDescription>
        <CardAction>
          <Button disabled={isFetching} variant="outline" onClick={() => refetch()}>
            {t('health.retry')}
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
