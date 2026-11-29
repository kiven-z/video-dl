import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { healthQuery } from '../queries';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PropsWithChildren } from '@/type/type';

export default function ServiceSection() {
  const { t } = useTranslation();
  const overview = useQuery(healthQuery.overview());

  if (overview.isPending || !overview.data) {
    return (
      <DependenciesCard isFetching={overview.isFetching} refetch={overview.refetch}>
        <Loading />
      </DependenciesCard>
    );
  }

  if (overview.isError) {
    return (
      <DependenciesCard isFetching={overview.isFetching} refetch={overview.refetch}>
        <div>{t('error.withMessage', { message: overview.error.message })}</div>
      </DependenciesCard>
    );
  }

  return (
    <DependenciesCard isFetching={overview.isFetching} refetch={overview.refetch}>
      <div>{t('status', { value: overview.data.data })}</div>
      <div>{t('message', { value: overview.data.message })}</div>
    </DependenciesCard>
  );
}

interface DependenciesCardProps extends PropsWithChildren {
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
