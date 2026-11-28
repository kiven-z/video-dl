import { useQuery } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { healthQuery } from '../queries';

import Loading from '@/components/loading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';

export default function DependenciesSection() {
  const { t } = useTranslation();
  const { isFetching, isError, error, data, refetch } = useQuery(healthQuery.dependencies());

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
        <div>{t('error.withMessage', { message: error.message })}</div>
      </DependenciesCard>
    );
  }

  return (
    <DependenciesCard isFetching={isFetching} refetch={refetch}>
      {data?.map((dependency) => (
        <Item key={dependency.name}>
          <ItemContent>
            <ItemTitle>{t(`health.dependencies.name.${dependency.name}`, { defaultValue: dependency.name })}</ItemTitle>
            <ItemDescription>{dependency.ok ? dependency.version : t('health.dependencies.empty')}</ItemDescription>
          </ItemContent>
          <ItemActions>
            {dependency.ok ? (
              <Badge>{t('health.dependencies.ok')}</Badge>
            ) : (
              <Badge variant="destructive">{t('health.dependencies.error')}</Badge>
            )}
          </ItemActions>
        </Item>
      ))}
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
        <CardTitle>{t('health.dependencies.title')}</CardTitle>
        <CardDescription>{t('health.dependencies.description')}</CardDescription>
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
