import type { DataTableFeatures } from '@/components/table/data-table/features';

import { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';

import { DataTable } from '@/components/table/data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Episode {
  id: string;
  title: string;
  durationSeconds: number;
}

const episodes: Episode[] = [
  { id: '1', title: '第一集标题', durationSeconds: 12 * 60 + 34 },
  { id: '2', title: '第二集标题', durationSeconds: 8 * 60 + 2 },
  { id: '3', title: '第三集标题', durationSeconds: 15 * 60 + 41 },
];

export default function DownloadPage() {
  const [selectedKeys, setSelectedKeys] = useState(() => new Set(['1', '2']));

  const episodeColumns: Array<ColumnDef<DataTableFeatures, Episode>> = [
    {
      id: 'index',
      header: '序号',
      cell: ({ row }) => row.getDisplayIndex() + 1,
    },
    {
      accessorKey: 'title',
      header: '标题',
    },
    {
      accessorKey: 'durationSeconds',
      header: '时长',
      cell: ({ getValue }) => {
        const total = getValue<number>();
        const minutes = Math.floor(total / 60);
        const seconds = total % 60;

        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      },
    },
    {
      header: '画质',
      cell: () => {
        const items = [
          { value: '1080p', label: '1080p' },
          { value: '720p', label: '720p' },
        ];

        return (
          <Select defaultValue={items[0].value}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>画质</SelectLabel>
                {items.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        );
      },
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">下载</h1>
        <p className="text-sm text-muted-foreground">贴上视频或播放列表链接，先解析再加入队列</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-bold">链接</CardTitle>
          <CardDescription>一行一个地址</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Input id="url" placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" type="url" />

          <div className="flex flex-wrap gap-1">
            <Button variant="outline">Bilibili</Button>
            <Button variant="outline">Douyin</Button>
            <Button variant="outline">Kuaishou</Button>
            <Button variant="outline">TikTok</Button>
            <Button variant="outline">Xigua</Button>
            <Button variant="outline">Youtube</Button>
            <Button variant="outline">Youtube Music</Button>
            <Button variant="outline">Youtube Shorts</Button>
            <Button variant="outline">Youtube TV</Button>
            <Button variant="outline">Youtube Live</Button>
          </div>
        </CardContent>

        <CardFooter className="flex gap-2">
          <Button>解析</Button>
          <Button variant="outline">解析并下载</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-bold">解析结果</CardTitle>
          <CardDescription>播放列表可勾选要下载的分集</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <img
              alt="thumbnail"
              className="h-24 w-42 object-contain"
              src="https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
            />
            <div className="flex flex-col gap-1">
              <h3 className="font-bold">
                Rick Astley - Never Gonna Give You Up
                <Button disabled variant="ghost">
                  Youtube
                </Button>
              </h3>
              <p className="text-sm text-muted-foreground">Rick Astley</p>
            </div>
          </div>

          <DataTable
            aria-label="分集"
            columns={episodeColumns}
            data={episodes}
            rowKey="id"
            selectedKeys={selectedKeys}
            selectionMode="multiple"
            onSelectionChange={(keys) => setSelectedKeys(new Set(Array.from(keys).map(String)))}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-bold">格式</CardTitle>
          <CardDescription>默认用设置里的预设。自定义格式在对话框里选</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h4 className="text-primary">自定义格式</h4>

            <FieldGroup className="flex-row flex-wrap gap-4">
              <Field className="w-auto" orientation="horizontal">
                <Checkbox />
                <FieldLabel>中文字幕</FieldLabel>
              </Field>

              <Field className="w-auto" orientation="horizontal">
                <Checkbox />
                <FieldLabel>嵌入封面</FieldLabel>
              </Field>
            </FieldGroup>
          </div>

          <Input defaultValue="{uploader} - {title}" />
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="text-sm text-muted-foreground">2 个任务进行中</p>
          <Button>加入队列</Button>
        </CardFooter>
      </Card>
    </section>
  );
}
