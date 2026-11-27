import { useQuery } from '@tanstack/react-query';
import { t } from 'i18next';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { healthQuery } from '../queries';

import Loading from '@/components/loading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';

export default function DependenciesSection() {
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
        <div>Error：{error.message}</div>
      </DependenciesCard>
    );
  }

  return (
    <DependenciesCard isFetching={isFetching} refetch={refetch}>
      {data?.map((dependency) => (
        <Item key={dependency.name}>
          <ItemContent>
            <ItemTitle>{t(`health.dependencies.name.${dependency.name}`, { defaultValue: dependency.name })}</ItemTitle>
            <ItemDescription>{dependency.ok ? dependency.version : '暂无数据'}</ItemDescription>
          </ItemContent>
          <ItemActions>{dependency.ok ? <Badge>正常</Badge> : <Badge variant="destructive">异常</Badge>}</ItemActions>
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
  useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>依赖</CardTitle>
        <CardDescription>检测本机下载依赖是否可用</CardDescription>
        <CardAction>
          <Button disabled={isFetching} variant="outline" onClick={() => refetch()}>
            重试
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
