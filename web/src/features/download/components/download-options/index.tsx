import { toast } from 'sonner';

import DownloadOptionsAccess from './access';
import DownloadOptionsSettings from './settings';
import DownloadOptionsUrl from './url';

import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DownloadOptionsProps {
  onProbe: () => void;
  refresh: () => void;
}

export default function DownloadOptions({ onProbe, refresh }: DownloadOptionsProps) {
  const dialog = useDialog();

  const tabs = [
    { value: 'url', name: '视频地址', component: <DownloadOptionsUrl /> },
    { value: 'settings', name: '设置', component: <DownloadOptionsSettings /> },
    { value: 'access', name: '访问权限', component: <DownloadOptionsAccess /> },
  ];

  const onRefresh = () => {
    dialog.warning({
      title: '刷新配置',
      content: '会清除当前的解析结果，请确认是否继续',
      showCancel: true,
      onOk: () => {
        refresh();
        toast.success('刷新配置成功');
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>下载选项</span>

          <Button type="button" variant="outline" onClick={onRefresh}>
            刷新配置
          </Button>
        </CardTitle>
      </CardHeader>

      <form className="flex flex-col gap-4" onSubmit={onProbe}>
        <Tabs defaultValue={tabs[0].value}>
          <TabsList className="sticky top-0 z-100 w-full bg-secondary">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {tabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              {tab.component}
            </TabsContent>
          ))}
        </Tabs>

        <div className="flex justify-end">
          <Button type="submit">开始解析</Button>
        </div>
      </form>
    </Card>
  );
}
