import type { ReactNode } from 'react';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DependencyCheck, getDependenciesHealth } from '../api';

import NoData from '@/components/empty/no-data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';

interface DependenciesCardProps {
  children: ReactNode;
}

function DependenciesCard({ children }: DependenciesCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('health.dependencies.title')}</CardTitle>
        <CardDescription>{t('health.dependencies.description')}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function DependenciesSection() {
  const { t } = useTranslation();
  const [dependencies, setDependencies] = useState<DependencyCheck[]>([]);

  const checkDependencies = async () => {
    try {
      const result = await getDependenciesHealth();

      setDependencies(result);
    } catch {
      setDependencies([]);
    }
  };

  useEffect(() => {
    void checkDependencies();
  }, []);

  if (dependencies.length <= 0) {
    return (
      <DependenciesCard>
        <NoData />
      </DependenciesCard>
    );
  }

  return (
    <DependenciesCard>
      {dependencies.map((dependency) => (
        <Item key={dependency.name}>
          <ItemContent>
            <ItemTitle>{t(`health.dependencies.name.${dependency.name}`, { defaultValue: dependency.name })}</ItemTitle>
            <ItemDescription>
              {dependency.ok ? dependency.version : dependency.path || t('health.dependencies.empty')}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            {dependency.ok ? (
              <Badge>{t('health.dependencies.available')}</Badge>
            ) : (
              <Badge variant="destructive">{t('health.dependencies.unavailable')}</Badge>
            )}
          </ItemActions>
        </Item>
      ))}
    </DependenciesCard>
  );
}

export default DependenciesSection;
