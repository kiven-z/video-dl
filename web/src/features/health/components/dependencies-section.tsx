import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DependencyCheck, getDependenciesHealth } from '../api';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';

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

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>{t('health.dependencies.title')}</CardTitle>
          <CardDescription>{t('health.dependencies.description')}</CardDescription>
        </CardHeader>

        <CardContent>
          {dependencies.map((dependency) => (
            <Item key={dependency.name}>
              <ItemContent>
                <ItemTitle>
                  {t(`health.dependencies.name.${dependency.name}`, { defaultValue: dependency.name })}
                </ItemTitle>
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
        </CardContent>
      </Card>
    </div>
  );
}

export default DependenciesSection;
