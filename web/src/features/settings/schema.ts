import { z } from 'zod';

/**
 * 创建设置校验 schema，校验消息由调用方传入已翻译的文案
 */
const createSettingsSchema = (messages: { concurrentTasksMin: string; concurrentTasksMax: string }) =>
  z.object({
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
    concurrentTasks: z
      .number()
      .int()
      .min(1, { error: messages.concurrentTasksMin })
      .max(20, { error: messages.concurrentTasksMax }),
    concurrentFragments: z.number().int().min(1),
    ffmpegPath: z.string().trim().min(1),
    denoPath: z.string(),
    nodePath: z.string(),
    bunPath: z.string(),
    quickjsPath: z.string(),
    proxy: z.string(),
  });

export { createSettingsSchema };
