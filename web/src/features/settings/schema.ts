import { z } from 'zod';

const settingsSchema = z.object({
  saveDir: z.string().trim().min(1),
  format: z.string().trim().min(1),
  mergeOutputFormat: z.string().trim().min(1),
  audioCodec: z.string(),
  embedThumbnail: z.boolean(),
  rateLimitKbps: z.number().int().min(0),
  cookieFile: z.string(),
  cookiesFromBrowser: z.string(),
  username: z.string(),
  password: z.string(),
  videoPassword: z.string(),

  includeAutoSubtitles: z.boolean(),
  embedSubtitles: z.boolean(),
  subtitleLangs: z.string(),
  tempDir: z.string(),
  outputTemplate: z.string().regex(/%\(ext\)s/),
  archiveFile: z.string(),
  concurrentTasks: z.number().int().min(1),
  concurrentFragments: z.number().int().min(1),
  ffmpegPath: z.string().trim().min(1),
  denoPath: z.string(),
  nodePath: z.string(),
  bunPath: z.string(),
  quickjsPath: z.string(),
  proxy: z.string(),
});

export { settingsSchema };
