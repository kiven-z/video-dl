import type { Settings } from '@/features/settings/types';
import type { MockMethod } from 'vite-plugin-mock';

const RESPONSE_DELAY = 300;

const MOCK_DEFAULTS: Settings = {
  saveDir: '/home/user/Videos/video-dl',
  tempDir: '',
  outputTemplate: '%(title)s [%(id)s].%(ext)s',
  archiveFile: '',
  options: {
    format: 'bv*+ba/b',
    mergeOutputFormat: 'mp4',
    audioCodec: 'none',
    subtitleLangs: '',
    includeAutoSubtitles: false,
    embedSubtitles: true,
    embedThumbnail: true,
    embedMetadata: true,
    embedChapters: true,
  },
  concurrentTasks: 2,
  concurrentFragments: 4,
  rateLimitKbps: 0,
  retries: 10,
  ffmpegPath: '',
  proxy: '',
  cookieFile: '',
  cookiesFromBrowser: 'none',
  extraArgs: '',
};

let current = structuredClone(MOCK_DEFAULTS);

function invalidSettingsMessage(body: Settings): string | null {
  if (body.concurrentTasks < 1) {
    return '同时任务数不能小于 1';
  }

  if (body.concurrentFragments < 1) {
    return '分片并发不能小于 1';
  }

  if (body.retries < 0) {
    return '重试次数不能小于 0';
  }

  if (body.rateLimitKbps < 0) {
    return '限速不能小于 0';
  }

  if (!body.outputTemplate.includes('%(ext)s')) {
    return '文件名模板必须包含 %(ext)s';
  }

  return null;
}

interface MockReply {
  res: { statusCode: number };
}

export default [
  {
    url: '/api/settings/defaults',
    method: 'get',
    timeout: RESPONSE_DELAY,
    response: () => ({ code: 0, message: '', data: MOCK_DEFAULTS }),
  },
  {
    url: '/api/settings',
    method: 'get',
    timeout: RESPONSE_DELAY,
    response: () => ({ code: 0, message: '', data: current }),
  },
  {
    url: '/api/settings',
    method: 'put',
    timeout: RESPONSE_DELAY,
    response: function (this: MockReply, { body }: { body: Settings }) {
      const message = invalidSettingsMessage(body);

      if (message) {
        this.res.statusCode = 422;

        return { detail: message };
      }

      current = body;

      return { code: 0, message: '', data: body };
    },
  },
  {
    url: '/api/settings/pick-directory',
    method: 'post',
    timeout: RESPONSE_DELAY,
    response: () => ({ code: 0, message: '', data: { path: '/home/user/Videos' } }),
  },
  {
    url: '/api/settings/pick-file',
    method: 'post',
    timeout: RESPONSE_DELAY,
    response: () => ({ code: 0, message: '', data: { path: '/home/user/cookies.txt' } }),
  },
  {
    url: '/api/settings/ffmpeg/detect',
    method: 'post',
    timeout: RESPONSE_DELAY,
    response: function (this: MockReply, { body }: { body: { path: string } }) {
      if (body.path === '' || body.path.endsWith('ffmpeg')) {
        return { code: 0, message: '', data: { version: '7.1.1' } };
      }

      this.res.statusCode = 404;

      return { detail: `未找到 ffmpeg：${body.path}` };
    },
  },
] satisfies MockMethod[];
