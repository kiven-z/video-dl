import { FileText, FolderOpen } from 'lucide-react';
import { useEffect } from 'react';

import { useDownloadForm } from '../hooks/use-download-form';
import { ProbeVideo } from '../types';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { pickDirectory, pickFile } from '@/features/settings/api';
import { useSettingsStore } from '@/features/settings/stores';

interface DownloadOptionsCardProps {
  result: ProbeVideo | null;
}

function DownloadOptionsCard({}: DownloadOptionsCardProps) {
  const draftSettings = useSettingsStore((state) => state.draft);
  const loadSettings = useSettingsStore((state) => state.load);

  const { values, setField } = useDownloadForm();

  useEffect(() => {
    loadSettings();
  }, []);

  // 处理目录选择
  const handlePickSaveDir = async () => {
    const path = await pickDirectory();

    if (path) {
      setField('saveDir', path);
    }
  };

  const handlePickTempDir = async () => {
    const path = await pickDirectory();

    if (path) {
      setField('tempDir', path);
    }
  };

  // 处理文件选择
  const handlePickCookieFile = async () => {
    const path = await pickFile();

    if (path) {
      setField('cookieFile', path);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>覆盖本地配置</CardTitle>
        <CardDescription>以下设置将覆盖全局配置，仅对当前下载生效</CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>格式选择器</FieldLabel>
            <Input type="text" value={values.format ?? ''} onChange={(e) => setField('format', e.target.value)} />
            <FieldDescription>留空使用全局配置</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>输出文件格式</FieldLabel>
            <Select
              value={values.mergeOutputFormat ?? draftSettings?.options.mergeOutputFormat}
              onValueChange={(value) => setField('mergeOutputFormat', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mp4">MP4</SelectItem>
                <SelectItem value="mkv">MKV</SelectItem>
                <SelectItem value="webm">WebM</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>输出文件名</FieldLabel>
            <Input
              type="text"
              value={values.outputFilename ?? ''}
              onChange={(e) => setField('outputFilename', e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>保存路径</FieldLabel>
            <div className="flex gap-2">
              <Input
                className="flex-1"
                type="text"
                value={values.saveDir ?? ''}
                onChange={(e) => setField('saveDir', e.target.value)}
              />
              <Button size="icon" title="选择目录" type="button" variant="outline" onClick={handlePickSaveDir}>
                <FolderOpen className="h-4 w-4" />
              </Button>
            </div>
            <FieldDescription>留空使用全局配置</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>临时目录</FieldLabel>
            <div className="flex gap-2">
              <Input
                className="flex-1"
                type="text"
                value={values.tempDir ?? ''}
                onChange={(e) => setField('tempDir', e.target.value)}
              />
              <Button size="icon" title="选择目录" type="button" variant="outline" onClick={handlePickTempDir}>
                <FolderOpen className="h-4 w-4" />
              </Button>
            </div>
            <FieldDescription>留空使用全局配置</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>字幕语言</FieldLabel>
            <Input
              type="text"
              value={values.subtitleLangs ?? ''}
              onChange={(e) => setField('subtitleLangs', e.target.value)}
            />
            <FieldDescription>逗号分隔，如 zh-Hans,en</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>字幕格式</FieldLabel>
            <Select
              value={values.subtitlesFormat ?? draftSettings?.options.subtitlesFormat}
              onValueChange={(value) => setField('subtitlesFormat', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="srt">SRT</SelectItem>
                <SelectItem value="vtt">VTT</SelectItem>
                <SelectItem value="ass">ASS</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.includeAutoSubtitles ?? draftSettings?.options.includeAutoSubtitles}
              onCheckedChange={(checked) => setField('includeAutoSubtitles', checked)}
            />
            <FieldLabel>包含自动字幕</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.embedSubtitles ?? draftSettings?.options.embedSubtitles}
              onCheckedChange={(checked) => setField('embedSubtitles', checked)}
            />
            <FieldLabel>嵌入字幕</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.extractAudio ?? draftSettings?.options.extractAudio}
              onCheckedChange={(checked) => setField('extractAudio', checked)}
            />
            <FieldLabel>仅提取音频</FieldLabel>
          </Field>
          <Field>
            <FieldLabel>音频编码器</FieldLabel>
            <Select
              value={values.audioCodec ?? draftSettings?.options.audioCodec}
              onValueChange={(value) => setField('audioCodec', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">无（保持原样）</SelectItem>
                <SelectItem value="m4a">M4A</SelectItem>
                <SelectItem value="mp3">MP3</SelectItem>
                <SelectItem value="opus">Opus</SelectItem>
                <SelectItem value="flac">FLAC</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>音频质量</FieldLabel>
            <Input
              type="text"
              value={values.audioQuality ?? ''}
              onChange={(e) => setField('audioQuality', e.target.value)}
            />
            <FieldDescription>0 最好，9 最差，或如 192K</FieldDescription>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.embedThumbnail ?? draftSettings?.options.embedThumbnail}
              onCheckedChange={(checked) => setField('embedThumbnail', checked)}
            />
            <FieldLabel>嵌入封面</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.embedMetadata ?? draftSettings?.options.embedMetadata}
              onCheckedChange={(checked) => setField('embedMetadata', checked)}
            />
            <FieldLabel>嵌入元数据</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.embedChapters ?? draftSettings?.options.embedChapters}
              onCheckedChange={(checked) => setField('embedChapters', checked)}
            />
            <FieldLabel>嵌入章节</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.writeDescription ?? draftSettings?.options.writeDescription}
              onCheckedChange={(checked) => setField('writeDescription', checked)}
            />
            <FieldLabel>保存描述</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.writeAllThumbnails ?? draftSettings?.options.writeAllThumbnails}
              onCheckedChange={(checked) => setField('writeAllThumbnails', checked)}
            />
            <FieldLabel>保存所有缩略图</FieldLabel>
          </Field>
          <Field>
            <FieldLabel>用户名</FieldLabel>
            <Input
              autoComplete="off"
              type="text"
              value={values.username ?? ''}
              onChange={(e) => setField('username', e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>密码</FieldLabel>
            <Input
              autoComplete="new-password"
              type="password"
              value={values.password ?? ''}
              onChange={(e) => setField('password', e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>Cookie 文件</FieldLabel>
            <div className="flex gap-2">
              <Input
                className="flex-1"
                type="text"
                value={values.cookieFile ?? ''}
                onChange={(e) => setField('cookieFile', e.target.value)}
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
              value={values.cookiesFromBrowser ?? draftSettings?.cookiesFromBrowser}
              onValueChange={(value) => setField('cookiesFromBrowser', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">不读取</SelectItem>
                <SelectItem value="chrome">Chrome</SelectItem>
                <SelectItem value="firefox">Firefox</SelectItem>
                <SelectItem value="edge">Edge</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>单视频密码</FieldLabel>
            <Input
              autoComplete="new-password"
              type="password"
              value={values.videoPassword ?? ''}
              onChange={(e) => setField('videoPassword', e.target.value)}
            />
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.noPlaylist ?? true}
              onCheckedChange={(checked) => setField('noPlaylist', checked)}
            />
            <FieldLabel>不下载播放列表</FieldLabel>
            <FieldDescription>仅下载单个视频</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>播放列表项</FieldLabel>
            <Input
              disabled={values.noPlaylist ?? true}
              type="text"
              value={values.playlistItems ?? ''}
              onChange={(e) => setField('playlistItems', e.target.value)}
            />
            <FieldDescription>指定要下载的项</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>格式排序</FieldLabel>
            <Input
              type="text"
              value={values.formatSort ?? ''}
              onChange={(e) => setField('formatSort', e.target.value)}
            />
            <FieldDescription>逗号分隔的排序键</FieldDescription>
          </Field>
          <Field orientation="horizontal">
            <Switch
              checked={values.checkFormats ?? draftSettings?.options.checkFormats}
              onCheckedChange={(checked) => setField('checkFormats', checked)}
            />
            <FieldLabel>检查格式可用性</FieldLabel>
            <FieldDescription>下载前验证格式</FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
export default DownloadOptionsCard;
