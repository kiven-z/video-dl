interface DownloadOverrides {
  saveDir?: string;
  format?: string;
  mergeOutputFormat?: 'mp4' | 'mkv' | 'webm';
  audioCodec?: '' | 'm4a' | 'mp3' | 'opus' | 'flac';
  includeAutoSubtitles?: boolean;
  embedSubtitles?: boolean;
  embedThumbnail?: boolean;
  subtitleLangs?: string;
  rateLimitKbps?: number;
  cookieFile?: string;
  cookiesFromBrowser?: '' | 'chrome' | 'firefox' | 'edge';
  username?: string;
  password?: string;
  videoPassword?: string;
}

interface DownloadRequest {
  urls: string[];
  overrides?: DownloadOverrides;
}

export type { DownloadOverrides, DownloadRequest };
