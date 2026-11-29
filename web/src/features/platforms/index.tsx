import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { platformsQuery } from './queries';

import Loading from '@/components/loading';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PropsWithChildren } from '@/type/type';

export default function PlatformsPage() {
  const { t } = useTranslation();
  const [keyword, setKeyword] = useState('');
  const platforms = useQuery(platformsQuery.list(keyword));

  if (platforms.isPending || !platforms.data) {
    return (
      <PlatformsCard keyword={keyword} setKeyword={setKeyword}>
        <Loading />
      </PlatformsCard>
    );
  }

  if (platforms.isError) {
    return (
      <PlatformsCard keyword={keyword} setKeyword={setKeyword}>
        <div>{t('error.withMessage', { message: platforms.error.message })}</div>
      </PlatformsCard>
    );
  }

  return (
    <PlatformsCard keyword={keyword} setKeyword={setKeyword}>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
        {platforms.data.map((platform, index) => (
          <Badge key={index} className="justify-center truncate">
            {platform}
          </Badge>
        ))}
      </div>
    </PlatformsCard>
  );
}

interface PlatformsCardProps extends PropsWithChildren {
  keyword: string;
  setKeyword: (keyword: string) => void;
}

function PlatformsCard({ children, keyword, setKeyword }: PlatformsCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('platforms.title')}</CardTitle>
        <CardDescription>{t('platforms.description')}</CardDescription>

        <Input
          className="col-span-full mt-2"
          placeholder={t('platforms.searchPlaceholder')}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
