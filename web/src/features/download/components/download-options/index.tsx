import { useTranslation } from 'react-i18next';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx';
import BaseOption from '@/features/download/components/download-options/base-option.tsx';
import PrivateOption from '@/features/download/components/download-options/private-option.tsx';
import { useSettingsStore } from '@/features/settings/stores';

function DownloadOptions() {
  const { t } = useTranslation();
  const draft = useSettingsStore((state) => state.draft);

  if (draft == null) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('download.override.title')}</CardTitle>
        <CardDescription>{t('download.override.description')}</CardDescription>
      </CardHeader>

      <CardContent className="min-h-130">
        <Tabs defaultValue="base-option">
          <TabsList className="sticky top-0 z-100 w-full bg-secondary">
            <TabsTrigger value="base-option">{t('download.override.base')}</TabsTrigger>
            <TabsTrigger value="private-option">{t('download.override.private')}</TabsTrigger>
          </TabsList>

          <TabsContent value="base-option">
            <BaseOption />
          </TabsContent>
          <TabsContent value="private-option">
            <PrivateOption />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default DownloadOptions;
