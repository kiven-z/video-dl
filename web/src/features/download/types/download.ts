interface DownloadOverrides {
  saveDir?: string;
  format?: string;
  mergeOutputFormat?: string;
  audioCodec?: string;
  embedThumbnail?: boolean;
  rateLimitKbps?: number;
  cookieFile?: string;
  cookiesFromBrowser?: string;
  username?: string;
  password?: string;
  videoPassword?: string;
}

interface DownloadRequest {
  urls: string[];
  overrides?: DownloadOverrides;
}

export type { DownloadOverrides, DownloadRequest };
