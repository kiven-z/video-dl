## 接口说明

### 7.4 接口清单

| 方法   | 路径                           | 说明                              |
|--------|--------------------------------|-----------------------------------|
| `GET`  | `/api/health`                  | 服务状态与 yt-dlp 版本            |
| `GET`  | `/api/settings`                | 读取当前设置                      |
| `GET`  | `/api/settings/defaults`       | 读取默认设置                      |
| `PUT`  | `/api/settings`                | 整体保存设置，返回保存后的设置    |
| `POST` | `/api/settings/pick-directory` | 打开目录选择器，取消返回 `null`   |
| `POST` | `/api/settings/pick-file`      | 打开文件选择器，取消返回 `null`   |
| `POST` | `/api/settings/ffmpeg/detect`  | 检测 ffmpeg，返回路径与版本       |
| `GET`  | `/api/extractors`              | 支持平台列表，可选 `name` 过滤    |
| `POST` | `/api/probe`                   | 探测 URL，同步返回结果            |
| `POST` | `/api/downloads`               | 提交下载，按 URL 建任务，立即返回 |
| `GET`  | `/api/tasks`                   | 任务列表，可按 `status` 过滤      |
| `GET`  | `/api/tasks/{id}`              | 单个任务                          |
| `POST` | `/api/tasks/{id}/cancel`       | 取消任务                          |
| `GET`  | `/api/tasks/stream`            | 任务变更 SSE                      |

## 下载任务

操作列表包含查询、开始、暂停、删除、重试、清楚全部记录

**展示字段**

| 字段                                | 展示                 | 说明                                                                                      |
|-------------------------------------|----------------------|-------------------------------------------------------------------------------------------|
| `title`                             | 标题                 | 主标题，占满一行                                                                          |
| `filename`                          | 文件名               | 标题下一行，超出截断                                                                      |
| `status`                            | 状态徽章             | `queued` \| `running` \| `success` \| `failed`                                            |
| `stage`                             | 阶段                 | 跟在状态后面的纯文本，如 `downloading`                                                    |
| 进度                                | 进度条 + 百分比      | `total_bytes > 0` 时为 `(downloaded_bytes / total_bytes) × 100`，保留两位小数；否则为 `0` |
| `downloaded_bytes` / `total_bytes`  | 已下载 / 总量        | 原始字节数，原样显示                                                                      |
| `speed`                             | 速度                 | 原始数值，原样显示                                                                        |
| `fragment_index` / `fragment_count` | 分片                 | `fragment_index` 为空时显示 `0`，形如 `12/20`                                             |
| `url`                               | 地址                 | 一行，超出截断                                                                            |
| `created_at` \| `updated_at`        | 创建时间 \| 更新时间 | 同一行，中间用 `\|` 分隔                                                                  |
| `error`                             | 错误信息             | 仅当 `status === 'failed'` 且 `error` 非空时显示                                          |

### 状态机

```
queued ──> running ──> completed
   │          ├──────> failed
   └──────────┴──────> canceled
```

## 配置页面

配置项固定，后端负责读取与写入。Pydantic 里在字段上写默认值，再 `Settings()` 就能当默认配置返回。前端获取后可直接修改，校验全部在后端的
pydantic 模型内完成。

### Settings 字段

> [!IMPORTANT]
> 在前端页面中获取和传入使用同一个 Settings 类型

| 字段名                   | 含义                                                         | 默认值                          | 校验格式                                                       |
|--------------------------|--------------------------------------------------------------|---------------------------------|----------------------------------------------------------------|
| `temp_dir`               | 下载过程中的临时目录。空字符串表示使用 yt-dlp 默认位置       | `""`                            | 字符串，允许空                                                 |
| `output_template`        | 文件名模板，例如 `%(title)s [%(id)s].%(ext)s`                | `%(title)s [%(id)s].%(ext)s`    | 非空字符串，必须包含 `%(ext)s`                                 |
| `archive_file`           | 已下载记录文件。空字符串表示不记录                           | `""`                            | 字符串，允许空                                                 |
| `concurrent_tasks`       | 同时进行的下载任务数                                         | `2`                             | 整数，≥ 1                                                      |
| `concurrent_fragments`   | 单个任务同时拉取的分片数，用于 m3u8 / mpd                    | `4`                             | 整数，≥ 1                                                      |
| `ffmpeg_path`            | ffmpeg 可执行文件路径。空字符串表示从 PATH 查找              | `""`                            | 字符串，允许空                                                 |
| `deno_path`              | Deno 可执行文件。空字符串表示启用并从 PATH 查找              | `""`                            | 字符串，允许空                                                 |
| `node_path`              | Node 可执行文件。空字符串表示启用并从 PATH 查找              | `""`                            | 字符串，允许空                                                 |
| `bun_path`               | Bun 可执行文件。空字符串表示启用并从 PATH 查找               | `""`                            | 字符串，允许空                                                 |
| `quickjs_path`           | QuickJS 可执行文件。空字符串表示启用并从 PATH 查找           | `""`                            | 字符串，允许空                                                 |
| `proxy`                  | 代理地址。空字符串表示不使用代理                             | `""`                            | 字符串，允许空；非空时为代理 URL，例如 `http://127.0.0.1:7890` |
| `save_dir`               | 成品保存目录                                                 | 由 `VIDEO_DL_DOWNLOAD_DIR` 注入 | 非空字符串                                                     |
| `format`                 | 格式选择器，例如 `bv*+ba/b`                                  | `bv*+ba/b`                      | 非空字符串                                                     |
| `merge_output_format`    | 音视频合并后的容器                                           | `mp4`                           | `mp4` \| `mkv` \| `webm`                                       |
| `audio_codec`            | 音频转码目标。空字符串表示不转码                             | `""`                            | `m4a` \| `mp3` \| `opus` \| `flac`，允许空                     |
| `include_auto_subtitles` | 同时下载自动生成的字幕。`subtitle_langs` 为空时无效          | `False`                         | 布尔值                                                         |
| `embed_subtitles`        | 把字幕封进视频，不另存字幕文件                               | `True`                          | 布尔值                                                         |
| `embed_thumbnail`        | 把封面封进视频文件                                           | `True`                          | 布尔值                                                         |
| `playlist_items`         | 播放列表条目，例如 `1,3,5-10`。空字符串表示范围内全部        | `""`                            | 字符串，允许空                                                 |
| `subtitle_langs`         | 字幕语言，逗号分隔，例如 `zh.*,en.*`。空字符串表示不下载字幕 | `zh.*,en.*`                     | 字符串，允许空，多项用逗号分隔                                 |
| `rate_limit_kbps`        | 限速，单位 KiB/s。`0` 表示不限速                             | `0`                             | 整数，≥ 0                                                      |
| `cookie_file`            | Netscape cookies.txt 路径。空字符串表示不使用 Cookie 文件    | `""`                            | 字符串，允许空                                                 |
| `cookies_from_browser`   | 从指定浏览器读取 Cookie。空字符串表示不读取                  | `""`                            | `chrome` \| `firefox` \| `edge`，允许空                        |
| `username`               | 站点登录用户名。空字符串表示不登录                           | `""`                            | 字符串，允许空                                                 |
| `password`               | 站点登录密码。空字符串表示不登录                             | `""`                            | 字符串，允许空                                                 |
| `video_password`         | 单个视频的访问密码。空字符串表示没有视频密码                 | `""`                            | 字符串，允许空                                                 |

**接口定义**

1. 在后端 `store` 目录下定义 `settings.py` 主要负责读取和写入
2. 在后端 `domain` 下定义 `settings.py` 定义 `Settings`Python 类，在这个类里面需要有默认值、校验
3. 在后端 `lib` 文件夹下定义 `picker.py`，负责**打开文件、打开目录函数封装**
4. 在后端 `lib` 文件夹下定义 `ffmpeg.py`，负责**检测 ffmpeg，返回路径与版本**
5. 在后端 `feature` 下定义 `router.py` 包含这几个接口：

| 方法   | 路径                           | 说明                            |
|--------|--------------------------------|---------------------------------|
| `GET`  | `/api/settings/defaults`       | 读取默认设置                    |
| `GET`  | `/api/settings`                | 读取当前设置                    |
| `PUT`  | `/api/settings`                | 整体保存设置，返回保存后的设置  |
| `POST` | `/api/settings/pick-directory` | 打开目录选择器，取消返回 `null` |
| `POST` | `/api/settings/pick-file`      | 打开文件选择器，取消返回 `null` |
| `POST` | `/api/settings/ffmpeg/detect`  | 检测 ffmpeg，返回路径与版本     |

**前端页面**

1. 表单负责基础的校验
2. 提交时带上完整的 `Settings` 类型字段

## 下载页面

### 探测请求

定义 Python 类名 `ProbeRequest` 在前端请求时进行校验，返回参数做少量返回，但个视频返回全部，多个视频返回基础字段（后端自己判断）

| 字段名               | 含义                                                                           | 是否必填 | 校验格式                                       |
|----------------------|--------------------------------------------------------------------------------|----------|------------------------------------------------|
| `url`                | 要探测的地址                                                                   | 必填     | 非空字符串                                     |
| `extractFlat`        | 播放列表是否只取条目列表。首次探测播放列表时传 `in_playlist`，逐条拉详情时不传 | 否       | `in_playlist` \| `discard_in_playlist`，允许空 |
| `username`           | 站点登录用户名                                                                 | 否       | 字符串，允许空                                 |
| `password`           | 站点登录密码                                                                   | 否       | 字符串，允许空                                 |
| `cookieFile`         | Netscape cookies.txt 路径                                                      | 否       | 字符串，允许空                                 |
| `cookiesFromBrowser` | 从指定浏览器读取 Cookie                                                        | 否       | `chrome` \| `firefox` \| `edge`，允许空        |
| `videoPassword`      | 单个视频的访问密码                                                             | 否       | 字符串，允许空                                 |

1. 前端获取后端 `Settings` 配置，加载 Settings 配置使用 JS 对象展开放在请求对象中。
2. 前端发起请求使用 `ProbeRequest` 类型进行请求，在前端表单需要进行校验 url 是否填写，不填写不能发送请求（只校验是否必填）
3. 请求结束后前端直接接受后端返回的格式，后端不处理也不添加 Python 返回类型，前端定义返回类型，但只留页面会用到的那一层很薄的可选类型，不要对完整返回建模。

### 下载请求

传入 `DownloadRequest`
