import type { DownloadOptions } from '@/features/settings/types';

import { FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { pickFile } from '@/features/settings/api';
import { COOKIES_FROM_BROWSER_OPTIONS } from '@/features/settings/constants';
import { useSettingsStore } from '@/features/settings/stores';

function PrivateOption() {
  const overrides = useProbeResultStore((state) => state.overrides);
  const setOption = useProbeResultStore((state) => state.setOption);
  const draftSettings = useSettingsStore((state) => state.draft);

  const handlePickCookieFile = async () => {
    const path = await pickFile();

    if (path) {
      setOption('cookieFile', path);
    }
  };

  return (
    <CardContent>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>用户名</FieldLabel>
          <Input
            autoComplete="off"
            placeholder={draftSettings?.username}
            type="text"
            value={overrides.username ?? ''}
            onChange={(event) => setOption('username', event.target.value)}
          />
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>密码</FieldLabel>
          <Input
            autoComplete="new-password"
            placeholder={draftSettings?.password}
            type="password"
            value={overrides.password ?? ''}
            onChange={(event) => setOption('password', event.target.value)}
          />
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Cookie 文件</FieldLabel>
          <div className="flex gap-2">
            <Input
              className="flex-1"
              type="text"
              value={overrides.cookieFile ?? ''}
              onChange={(event) => setOption('cookieFile', event.target.value)}
            />
            <Button size="icon" title="选择文件" type="button" variant="outline" onClick={handlePickCookieFile}>
              <FileText className="h-4 w-4" />
            </Button>
          </div>
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>从浏览器读取 Cookie</FieldLabel>
          <Select
            value={overrides.cookiesFromBrowser ?? draftSettings?.cookiesFromBrowser}
            onValueChange={(value) => setOption('cookiesFromBrowser', value as DownloadOptions['cookiesFromBrowser'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COOKIES_FROM_BROWSER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>单视频密码</FieldLabel>
          <Input
            autoComplete="new-password"
            type="password"
            value={overrides.videoPassword ?? ''}
            onChange={(event) => setOption('videoPassword', event.target.value)}
          />
        </Field>
      </FieldGroup>
    </CardContent>
  );
}

export default PrivateOption;
