import { useQuery } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { healthQuery } from '../queries';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ServiceSection() {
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
      <div>Status：{data.data}</div>
      <div>Message：{data.message}</div>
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
        <CardTitle>服务状态</CardTitle>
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
