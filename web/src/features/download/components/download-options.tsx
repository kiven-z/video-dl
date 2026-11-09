import type { DownloadRequest } from '@/features/download/types.ts';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { useProbeResultStore } from '@/features/download/stores/probe-result.ts';

type FormatType = DownloadRequest['output']['format']['type'];
type PreferVcodec = NonNullable<DownloadRequest['output']['format']['preferVcodec']>;

const PREFER_VCODEC_ANY = 'any';

function DownloadOptionsCard() {
  const { t } = useTranslation();
  const downloadRequest = useProbeResultStore((state) => state.downloadRequest);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-bold">{t('download.options.title')}</CardTitle>
        <CardDescription>{t('download.options.description')}</CardDescription>
      </CardHeader>

      <OptionsFieldGroup />

      <CardFooter className="justify-end">
        <Button type="button">{t('download.options.enqueue')}</Button>
      </CardFooter>
    </Card>
  );
}

function OptionsFieldGroup() {
  const { t } = useTranslation();
  const downloadRequest = useProbeResultStore((state) => state.downloadRequest);
  const patchFormat = useProbeResultStore((state) => state.patchFormat);
  const format = downloadRequest?.output.format;

  return (
    <CardContent>
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <Field>
          <FieldLabel>格式匹配</FieldLabel>
          <Select value={format?.type} onValueChange={(value) => patchFormat({ type: value as FormatType })}>
            <SelectTrigger className="w-full max-w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="auto">自动</SelectItem>
                <SelectItem value="exact">精确</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>自动：按偏好尽量匹配；精确：严格按设定筛选</FieldDescription>
        </Field>

        <Field>
          <FieldLabel>最大高度</FieldLabel>
          <Input
            min={0}
            type="number"
            value={format?.maxHeight ?? 1080}
            onChange={(event) => patchFormat({ maxHeight: Number(event.target.value) })}
          />
          <FieldDescription>单位像素</FieldDescription>
        </Field>

        <Field>
          <FieldLabel>视频编码器</FieldLabel>
          <Select
            value={format?.preferVcodec ?? PREFER_VCODEC_ANY}
            onValueChange={(value) =>
              patchFormat({
                preferVcodec: value === PREFER_VCODEC_ANY ? null : (value as PreferVcodec),
              })
            }
          >
            <SelectTrigger className="w-full max-w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={PREFER_VCODEC_ANY}>不限制</SelectItem>
                <SelectItem value="h264">H.264</SelectItem>
                <SelectItem value="h265">H.265</SelectItem>
                <SelectItem value="vp9">VP9</SelectItem>
                <SelectItem value="av01">AV1</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>优先选用该编码器；选「不限制」则不做偏好</FieldDescription>
        </Field>

        <Field>
          <FieldLabel>容器格式</FieldLabel>
          <Select>
            <SelectTrigger className="w-full max-w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="mp4">mp4</SelectItem>
                <SelectItem value="mkv">mkv</SelectItem>
                <SelectItem value="webm">webm</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>输出文件封装格式</FieldDescription>
        </Field>

        <Field>
          <FieldLabel>字幕是否开启</FieldLabel>
          <Switch checked={downloadRequest?.subtitles?.enabled ?? true} />
        </Field>

        <Field>
          <FieldLabel>字母语言</FieldLabel>
          <Input value={downloadRequest?.subtitles.languages ?? ''} />
        </Field>

        <Field>
          <FieldLabel>字幕是否开启</FieldLabel>
          <Switch checked={downloadRequest?.subtitles?.includeAuto ?? false} />
          <FieldDescription>是否包含站点自动生成的字幕</FieldDescription>
        </Field>

        <Field>
          <FieldLabel>嵌入视频</FieldLabel>
          <Switch checked={downloadRequest?.subtitles?.embed ?? true} />
          <FieldDescription>开启时把字幕嵌入视频，不保留单独的字幕文件</FieldDescription>
        </Field>
      </FieldGroup>
    </CardContent>
  );
}

export default DownloadOptionsCard;
