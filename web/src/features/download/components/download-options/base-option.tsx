import type { DownloadOptions } from '@/features/settings/types';

import { FolderOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useProbeResultStore } from '@/features/download/stores/probe-result';
import { pickDirectory } from '@/features/settings/api';
import { AUDIO_CODECS, MERGE_OUTPUT_FORMATS } from '@/features/settings/constants';
import { useSettingsStore } from '@/features/settings/stores';

function BaseOption() {
  const overrides = useProbeResultStore((state) => state.overrides);
  const setOption = useProbeResultStore((state) => state.setOption);
  const draftSettings = useSettingsStore((state) => state.draft);

  const handlePickSaveDir = async () => {
    const path = await pickDirectory();

    if (path) {
      setOption('saveDir', path);
    }
  };

  return (
    <CardContent>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>格式选择器</FieldLabel>
          <Input
            type="text"
            value={overrides.format ?? ''}
            onChange={(event) => setOption('format', event.target.value)}
          />
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>输出文件格式</FieldLabel>
          <Select
            value={overrides.mergeOutputFormat ?? draftSettings?.mergeOutputFormat}
            onValueChange={(value) => setOption('mergeOutputFormat', value as DownloadOptions['mergeOutputFormat'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MERGE_OUTPUT_FORMATS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>保存路径</FieldLabel>
          <div className="flex gap-2">
            <Input
              className="flex-1"
              type="text"
              value={overrides.saveDir ?? ''}
              onChange={(event) => setOption('saveDir', event.target.value)}
            />
            <Button size="icon" title="选择目录" type="button" variant="outline" onClick={handlePickSaveDir}>
              <FolderOpen className="h-4 w-4" />
            </Button>
          </div>
          <FieldDescription>留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>限速</FieldLabel>
          <Input
            min={0}
            placeholder={String(draftSettings?.rateLimitKbps ?? 0)}
            type="number"
            value={overrides.rateLimitKbps ?? ''}
            onChange={(event) =>
              setOption('rateLimitKbps', event.target.value === '' ? undefined : Number(event.target.value))
            }
          />
          <FieldDescription>单位 KiB/s，0 为不限速。留空使用全局配置</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>字幕语言</FieldLabel>
          <Input
            placeholder={draftSettings?.subtitleLangs}
            type="text"
            value={overrides.subtitleLangs ?? ''}
            onChange={(event) => setOption('subtitleLangs', event.target.value)}
          />
          <FieldDescription>逗号分隔，如 zh-Hans,en</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>音频编码器</FieldLabel>
          <Select
            value={overrides.audioCodec ?? draftSettings?.audioCodec}
            onValueChange={(value) => setOption('audioCodec', value as DownloadOptions['audioCodec'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AUDIO_CODECS.map((codec) => (
                <SelectItem key={codec} value={codec}>
                  {codec === 'none' ? '无（保持原样）' : codec.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.includeAutoSubtitles ?? draftSettings?.includeAutoSubtitles ?? false}
            onCheckedChange={(checked) => setOption('includeAutoSubtitles', checked)}
          />
          <FieldLabel>包含自动字幕</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.embedSubtitles ?? draftSettings?.embedSubtitles ?? false}
            onCheckedChange={(checked) => setOption('embedSubtitles', checked)}
          />
          <FieldLabel>嵌入字幕</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Switch
            checked={overrides.embedThumbnail ?? draftSettings?.embedThumbnail ?? false}
            onCheckedChange={(checked) => setOption('embedThumbnail', checked)}
          />
          <FieldLabel>嵌入封面</FieldLabel>
        </Field>
      </FieldGroup>
    </CardContent>
  );
}

export default BaseOption;
