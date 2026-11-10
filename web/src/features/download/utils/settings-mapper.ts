import type { Settings } from '@/features/settings/types';
import type { DownloadRequest } from '../types';

function createDownloadRequest(url: string, settings: Settings | null): DownloadRequest {
  return {
    url,
    ydl_opts: settings
      ? {
          saveDir: settings.saveDir,
          noPlaylist: settings.noPlaylist,
          format: settings.format,
          mergeOutputFormat: settings.mergeOutputFormat,
          audioCodec: settings.audioCodec,
          includeAutoSubtitles: settings.includeAutoSubtitles,
          embedSubtitles: settings.embedSubtitles,
          embedThumbnail: settings.embedThumbnail,
          playlistItems: settings.playlistItems,
          subtitleLangs: settings.subtitleLangs,
          rateLimitKbps: settings.rateLimitKbps,
          cookieFile: settings.cookieFile,
          cookiesFromBrowser: settings.cookiesFromBrowser,
          username: settings.username,
          password: settings.password,
          videoPassword: settings.videoPassword,
        }
      : {},
  };
}

export { createDownloadRequest };
