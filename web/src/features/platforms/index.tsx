import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getExtractors } from './api';

import { Badge } from '@/components/ui/badge.tsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Input } from '@/components/ui/input.tsx';

function PlatformsPage() {
  const { t } = useTranslation();

  const [keyword, setKeyword] = useState('');
  const [extractors, setExtractors] = useState<string[]>([]);

  const handleSearch = async (keyword: string) => {
    setKeyword(keyword);
    const extractors = await getExtractors(keyword);

    setExtractors(extractors);
  };

  useEffect(() => {
    void handleSearch(keyword);
  }, [keyword]);

  return (
    <Card className="overflow-visible">
      <CardHeader className="sticky top-0 z-10 bg-card">
        <CardTitle className="text-xl font-bold">{t('platforms.title')}</CardTitle>
        <CardDescription>{t('platforms.description')}</CardDescription>
        <Field>
          <Input
            placeholder={t('platforms.searchPlaceholder')}
            value={keyword}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </Field>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
          {extractors?.map((extractor, index) => (
            <Badge key={index} className="justify-center truncate">
              {extractor}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default PlatformsPage;
