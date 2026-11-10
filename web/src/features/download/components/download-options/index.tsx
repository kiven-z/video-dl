import { useEffect } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx';
import BaseOption from '@/features/download/components/download-options/base-option.tsx';
import PrivateOption from '@/features/download/components/download-options/private-option.tsx';
import { useSettingsStore } from '@/features/settings/stores';

function DownloadOptions() {
  const draft = useSettingsStore((state) => state.draft);
  const loadSettings = useSettingsStore((state) => state.load);

  useEffect(() => {
    void loadSettings();
  }, []);

  if (draft == null) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>覆盖本地配置</CardTitle>
        <CardDescription>以下设置将覆盖全局配置，仅对当前下载生效</CardDescription>
      </CardHeader>

      <CardContent className="min-h-130">
        <Tabs defaultValue="base-option">
          <TabsList className="sticky top-0 z-100 w-full bg-secondary">
            <TabsTrigger value="base-option">基础设置</TabsTrigger>
            <TabsTrigger value="private-option">隐私设置</TabsTrigger>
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
