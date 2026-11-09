import type { Settings } from '@/features/settings/types';
import type { DownloadRequest } from '../types';

function createDownloadRequest(url: string, settings: Settings | null): DownloadRequest {
  return {
    url,
    ydl_opts: settings
      ? {
          format: settings.options.format,
          mergeOutputFormat: settings.options.mergeOutputFormat,
          saveDir: settings.saveDir,
          tempDir: settings.tempDir,
          subtitleLangs: settings.options.subtitleLangs,
          includeAutoSubtitles: settings.options.includeAutoSubtitles,
          embedSubtitles: settings.options.embedSubtitles,
          subtitlesFormat: settings.options.subtitlesFormat,
          extractAudio: settings.options.extractAudio,
          audioCodec: settings.options.audioCodec,
          audioQuality: settings.options.audioQuality,
          embedThumbnail: settings.options.embedThumbnail,
          embedMetadata: settings.options.embedMetadata,
          embedChapters: settings.options.embedChapters,
          writeDescription: settings.options.writeDescription,
          writeAllThumbnails: settings.options.writeAllThumbnails,
          formatSort: settings.options.formatSort,
          checkFormats: settings.options.checkFormats,
        }
      : {},
  };
}

export { createDownloadRequest };
