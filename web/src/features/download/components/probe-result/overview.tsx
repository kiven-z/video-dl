import type { ProbeResult } from '@/features/download/types/probe';

import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import loadingImage from '@/features/download/images/loading-image.jpg';
import { formatDuration, formatTimestamp, formatUploadDate } from '@/lib/date';
import { formatCount } from '@/lib/number';

interface OverviewProps {
  result: ProbeResult;
}

function Overview({ result }: OverviewProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <img
              alt={result.title ?? ''}
              className="aspect-video w-full rounded-lg object-cover sm:w-72"
              referrerPolicy="no-referrer"
              src={result.thumbnail || loadingImage}
            />

            <ul className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className="text-lg font-bold wrap-break-word">{result.title}</h2>
              <li>
                <b>{t('download.result.overview.extractor')}</b>
                <Badge>{result.extractor}</Badge>
                <Badge variant="secondary">{result.extractor_key}</Badge>
              </li>

              <li>
                <b>{t('download.result.overview.format')}</b>
                <Badge variant="secondary">{result.format}</Badge>
              </li>

              <li>
                <span>{t('download.result.overview.uploader')}</span>
                <Badge variant="secondary">{result.uploader}</Badge>

                <span>{t('download.result.overview.uploaderId')}</span>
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
              <span>{t('download.result.overview.duration')}</span>
              <span>{result.duration_string ?? formatDuration(result.duration)}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>{t('download.result.overview.uploadedAt')}</span>
              <span>{formatTimestamp(result.timestamp, locale)}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>{t('download.result.overview.uploadDate')}</span>
              <span>{formatUploadDate(result.upload_date, locale)}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>{t('download.result.overview.views')}</span>
              <span>{formatCount(result.view_count, locale)}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>{t('download.result.overview.likes')}</span>
              <span>{formatCount(result.like_count, locale)}</span>
            </li>
            <li className="flex flex-col gap-1 rounded-md bg-secondary p-2">
              <span>{t('download.result.overview.comments')}</span>
              <span>{formatCount(result.comment_count, locale)}</span>
            </li>
          </ul>
        </div>
      </CardContent>

      <CardFooter>
        <ul className="flex w-full flex-col gap-3">
          <li>
            <h3 className="sticky top-0 z-10 bg-muted p-2 text-muted-foreground">
              {t('download.result.overview.tags')}
            </h3>
            {result.tags?.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </li>

          <li className="relative max-h-75 overflow-y-auto">
            <h3 className="sticky top-0 z-10 bg-muted p-2 text-muted-foreground">
              {t('download.result.overview.description')}
            </h3>
            <p className="px-2 pb-2 text-sm wrap-break-word whitespace-pre-wrap">{result.description}</p>
          </li>
        </ul>
      </CardFooter>
    </Card>
  );
}

export default Overview;
