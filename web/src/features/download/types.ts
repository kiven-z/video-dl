interface DownloadRequest {
  url: string;
  output: {
    kind: 'video' | 'audio';
    format: {
      type: 'auto' | 'exact';
      maxHeight: number | null;
      preferVcodec: 'h264' | 'h265' | 'vp9' | 'av01' | null;
    };
    container: 'mp4' | 'mkv' | 'webm';
  };
  subtitles: {
    enabled: boolean;
    languages: string[];
    includeAuto: boolean;
    embed: boolean;
  };
  embedThumbnail: boolean;
  embedMetadata: boolean;
  playlist: {
    enabled: boolean;
    items: string | null;
  };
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

interface ProbeVideo extends ProbeBase {
  _type: 'video';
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

interface ProbePlaylist extends ProbeBase {
  _type: 'playlist' | 'multi_video';
  entries: ProbeVideo[];
}

type Probe = ProbeVideo | ProbePlaylist;

interface ProbeRequest {
  url: string;
}

export type {
  DownloadRequest,
  Probe,
  ProbeChapter,
  ProbeFormat,
  ProbePlaylist,
  ProbeRequest,
  ProbeSubtitleTrack,
  ProbeVideo,
};
