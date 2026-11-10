import type { DownloadOptions } from '@/features/settings/types';

/** 下载请求 */
interface DownloadRequest {
  urls: string[];
  ydl_opts: DownloadOverrides;
}

/** 下载时的覆盖配置，字段与 DownloadOptions 一致，全部可选。 */
type DownloadOverrides = Partial<DownloadOptions>;

/** 探测到的格式 */
interface ProbeFormat {
  format_id: string;
  url: string;
  ext: string;
  protocol: string;
  format: string;
  resolution: string;
  vcodec: string;
  acodec: string;
  audio_ext: string;
  video_ext: string;
  abr: number | null;
  vbr: number | null;
  tbr: number | null;
  width?: number | null;
  height?: number | null;
  fps?: number | null;
  filesize?: number | null;
  filesize_approx?: number | null;
  quality?: number | null;
  dynamic_range?: string | null;
  format_note?: string | null;
  language?: string | null;
}

/** 探测到的字幕轨道 */
interface ProbeSubtitleTrack {
  ext: string;
  url?: string;
  data?: string;
  name?: string | null;
}

/** 探测到的章节 */
interface ProbeChapter {
  title: string;
  start_time: number;
  end_time: number;
}

/** 探测到的基础信息 */
interface ProbeBase {
  id: string;
  title: string;
  extractor: string;
  extractor_key: string;
  webpage_url: string;
  original_url: string;
  _version?: {
    version: string;
    repository: string;
    current_git_head?: string | null;
    release_git_head?: string | null;
  };
  fulltitle?: string | null;
  display_id?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  duration?: number | null;
  duration_string?: string | null;
  uploader?: string | null;
  uploader_id?: string | null;
  upload_date?: string | null;
  timestamp?: number | null;
  view_count?: number | null;
  like_count?: number | null;
  comment_count?: number | null;
  tags?: string[] | null;
  webpage_url_domain?: string | null;
  webpage_url_basename?: string | null;
}

/** 探测到的视频 */
interface ProbeVideo extends ProbeBase {
  _type: 'video';
  url?: string;
  formats: ProbeFormat[];
  format?: string | null;
  format_id?: string | null;
  ext?: string | null;
  resolution?: string | null;
  width?: number | null;
  height?: number | null;
  fps?: number | null;
  vcodec?: string | null;
  acodec?: string | null;
  subtitles?: Record<string, ProbeSubtitleTrack[]> | null;
  chapters?: ProbeChapter[] | null;
  playlist?: string | null;
  playlist_index?: number | null;
}

/** 探测到的播放列表条目（使用 extract_flat 时的简化格式）*/
interface ProbePlaylistEntryFlat {
  ie_key?: string | null;
  _type: 'url';
  url: string;
  title?: string | null;
  id?: string | null;
  playlist_index?: number | null;
}

/** 探测到的播放列表 */
interface ProbePlaylist extends ProbeBase {
  _type: 'playlist' | 'multi_video';
  entries: (ProbeVideo | ProbePlaylistEntryFlat | null)[];
}

/** 探测到的结果 */
type Probe = ProbeVideo | ProbePlaylist;

interface ProbeRequest {
  url: string;
  extractFlat?: 'in_playlist' | 'discard_in_playlist';

  username?: string;
  password?: string;
  cookieFile?: string;
  cookiesFromBrowser?: 'chrome' | 'firefox' | 'edge';
  videoPassword?: string;
}

export type {
  DownloadOverrides,
  DownloadRequest,
  Probe,
  ProbeChapter,
  ProbeFormat,
  ProbePlaylist,
  ProbePlaylistEntryFlat,
  ProbeRequest,
  ProbeSubtitleTrack,
  ProbeVideo
};

