interface DownloadOptions {
  /** yt-dlp format selector, for example `bv*+ba/b`. */
  format: string;
  mergeOutputFormat: 'mp4' | 'mkv' | 'webm';
  audioCodec: 'none' | 'm4a' | 'mp3' | 'opus' | 'flac';
  /** Comma-separated language patterns, for example `zh.*,en.*`. Empty means no subtitles. */
  subtitleLangs: string;
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  embedThumbnail: boolean;
  embedMetadata: boolean;
  embedChapters: boolean;
}

interface Settings {
  saveDir: string;
  tempDir: string;
  /** yt-dlp output template, for example `%(title)s.%(ext)s`. */
  outputTemplate: string;
  archiveFile: string;
  options: DownloadOptions;
  concurrentTasks: number;
  concurrentFragments: number;
  /** KiB/s. 0 means unlimited. */
  rateLimitKbps: number;
  retries: number;
  ffmpegPath: string;
  proxy: string;
  cookieFile: string;
  cookiesFromBrowser: 'none' | 'chrome' | 'firefox' | 'edge';
  /** Raw yt-dlp CLI args appended after structured options. */
  extraArgs: string;
}

export type { DownloadOptions, Settings };
