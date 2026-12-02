interface ProbeRequest {
  url: string;
  extractFlat?: 'in_playlist' | 'discard_in_playlist';
  username?: string;
  password?: string;
  cookieFile?: string;
  cookiesFromBrowser?: string;
  videoPassword?: string;
}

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

interface ProbeSubtitleTrack {
  ext: string;
  url?: string;
  data?: string;
  name?: string | null;
}

interface ProbeChapter {
  title: string;
  start_time: number;
  end_time: number;
}

/**
 * 后端探测结果字段不固定
 * 统一用可选字段承接，有值就展示
 */
interface ProbeResult {
  _type?: 'video' | 'playlist' | 'multi_video' | 'url';
  id?: string | null;
  title?: string | null;
  thumbnail?: string | null;
  duration?: number | null;
  webpage_url?: string | null;
  url?: string | null;
  entries?: Array<ProbeResult | null>;

  extractor?: string | null;
  extractor_key?: string | null;
  original_url?: string | null;
  fulltitle?: string | null;
  display_id?: string | null;
  description?: string | null;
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
  format?: string | null;
  format_id?: string | null;
  ext?: string | null;
  resolution?: string | null;
  width?: number | null;
  height?: number | null;
  fps?: number | null;
  vcodec?: string | null;
  acodec?: string | null;
  playlist?: string | null;
  playlist_index?: number | null;
  formats?: ProbeFormat[];
  subtitles?: Record<string, ProbeSubtitleTrack[]> | null;
  chapters?: ProbeChapter[] | null;
  _version?: {
    version: string;
    repository: string;
    current_git_head?: string | null;
    release_git_head?: string | null;
  };

  extra?: {
    isPending: boolean;
    isError: boolean;
    error?: string;
  };
}

export type { ProbeChapter, ProbeFormat, ProbeRequest, ProbeResult, ProbeSubtitleTrack };
