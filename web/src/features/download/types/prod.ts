interface ProbeRequest {
  url: string;
  extractFlat?: 'in_playlist' | 'discard_in_playlist';
  username?: string;
  password?: string;
  cookieFile?: string;
  cookiesFromBrowser?: string;
  videoPassword?: string;
}

interface ProbeResult {
  _type?: 'video' | 'playlist' | 'multi_video' | 'url';
  id?: string | null;
  title?: string | null;
  thumbnail?: string | null;
  duration?: number | null;
  webpage_url?: string | null;
  url?: string | null;
  entries?: Array<ProbeResult | null>;
}

export type { ProbeRequest, ProbeResult };
