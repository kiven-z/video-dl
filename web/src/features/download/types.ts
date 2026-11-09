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

interface Probe {
  _type: 'video';
  id: string;
  title: string;
  extractor: string;
  extractor_key: string;
  webpage_url: string;
  original_url: string;
  formats: ProbeFormat[];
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
  format?: string | null;
  format_id?: string | null;
  ext?: string | null;
  resolution?: string | null;
  width?: number | null;
  height?: number | null;
  fps?: number | null;
  vcodec?: string | null;
  acodec?: string | null;
  subtitles?: Record<
    string,
    {
      ext: string;
      url?: string;
      data?: string;
      name?: string | null;
    }[]
  > | null;
  playlist?: string | null;
  playlist_index?: number | null;
  entries?: {
    id: string;
    title: string | null;
    duration: number | null;
    url?: string | null;
  }[];
}

interface ProbeRequest {
  url: string;
}

export type { DownloadRequest, Probe, ProbeFormat, ProbeRequest };
