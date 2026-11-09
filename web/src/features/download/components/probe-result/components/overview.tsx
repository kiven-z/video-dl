import { t } from 'i18next';
import { useTranslation } from 'react-i18next';

import NoData from '@/components/empty/no-data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { useProbeResultStore } from '@/features/download/stores/probe-result';

function Overview() {
  const { i18n } = useTranslation();
  const locale = i18n.language;

  const result = useProbeResultStore((state) => state.result);

  if (result == null) {
    return <NoData description="概览信息会显示在这里。" title="暂无探测结果" />;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <img
              alt={result.title}
              className="aspect-video w-full rounded-lg object-cover sm:w-72"
              referrerPolicy="no-referrer"
              src={result.thumbnail ?? ''}
            />

            <ul className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className="text-lg font-bold wrap-break-word">{result.title}</h2>
              <li>
                <b>提取器：</b>
                <Badge>{result.extractor}</Badge>
                <Badge variant="secondary">{result.extractor_key}</Badge>
              </li>

              <li>
                <b>格式：</b>
                <Badge variant="secondary">{result.format}</Badge>
              </li>

              <li>
                <span> 上传者：</span>
                <Badge variant="secondary">{result.uploader}</Badge>

                <span> 账号名：</span>
                <Badge variant="secondary">{result.uploader_id}</Badge>
              </li>

              <li>
                <span className="text-muted-foreground">{t('download.result.defaultFormat')}</span>
                <Badge variant="secondary">
                  {[result.format_id, result.ext].filter((item) => item != null && item !== '').join(' · ')}
                </Badge>
              </li>
            </ul>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-1">
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>时长</span>
              <span>{result.duration_string ?? (result.duration != null ? `${result.duration}s` : '—')}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>上传时间</span>
              <span>
                {result.timestamp != null
                  ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
                      new Date(result.timestamp * 1000)
                    )
                  : '—'}
              </span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>上传日期</span>
              <span>
                {result.upload_date?.length === 8
                  ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
                      new Date(
                        Number(result.upload_date.slice(0, 4)),
                        Number(result.upload_date.slice(4, 6)) - 1,
                        Number(result.upload_date.slice(6, 8))
                      )
                    )
                  : '—'}
              </span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>播放</span>
              <span>{result.view_count != null ? new Intl.NumberFormat(locale).format(result.view_count) : '—'}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>点赞</span>
              <span>{result.like_count != null ? new Intl.NumberFormat(locale).format(result.like_count) : '—'}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>评论</span>
              <span>
                {result.comment_count != null ? new Intl.NumberFormat(locale).format(result.comment_count) : '—'}
              </span>
            </li>
          </ul>
        </div>
      </CardContent>

      <CardFooter>
        <ul className="flex w-full flex-col gap-3">
          <li>
            <h3 className="sticky top-0 z-10 bg-muted p-2 text-muted-foreground">标签</h3>
            {result.tags?.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </li>

          <li className="relative max-h-75 overflow-y-auto">
            <h3 className="sticky top-0 z-10 bg-muted p-2 text-muted-foreground">简介</h3>
            <p className="px-2 pb-2 text-sm wrap-break-word whitespace-pre-wrap">{result.description}</p>
          </li>
        </ul>
      </CardFooter>
    </Card>
  );
}

export default Overview;
