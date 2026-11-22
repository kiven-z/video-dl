## 配置页面

配置项固定，后端负责读取与写入。Pydantic 里在字段上写默认值，再 `Settings()` 就能当默认配置返回。前端获取后可直接修改，校验全部在后端的

pydantic 模型内完成。

### Settings 字段

> [!IMPORTANT]
> 在前端页面中获取和传入使用同一个 Settings 类型

| 字段名                      | 含义                                          | 默认值                                                  | 校验格式                                          |
|--------------------------|---------------------------------------------|------------------------------------------------------|-----------------------------------------------|
| `temp_dir`               | 下载过程中的临时目录。空字符串表示使用 yt-dlp 默认位置             | `""`                                                 | 字符串，允许空                                       |
| `output_template`        | 文件名模板。标题按字节截断，给格式号和 `.part` 留出空间            | `%(playlist_index)02d %(title).80B [%(id)s].%(ext)s` | 非空字符串，必须包含 `%(ext)s`                          |
| `archive_file`           | 已下载记录文件。空字符串表示不记录                           | `""`                                                 | 字符串，允许空                                       |
| `concurrent_tasks`       | 同时进行的下载任务数。每个任务都会再请求一次页面元数据                 | `1`                                                  | 整数，≥ 1                                        |
| `concurrent_fragments`   | 单个任务同时拉取的分片数，用于 m3u8 / mpd                  | `4`                                                  | 整数，≥ 1                                        |
| `ffmpeg_path`            | ffmpeg 可执行文件路径。空字符串表示从 PATH 查找              | `""`                                                 | 字符串，允许空                                       |
| `deno_path`              | Deno 可执行文件。空字符串表示启用并从 PATH 查找               | `""`                                                 | 字符串，允许空                                       |
| `node_path`              | Node 可执行文件。空字符串表示启用并从 PATH 查找               | `""`                                                 | 字符串，允许空                                       |
| `bun_path`               | Bun 可执行文件。空字符串表示启用并从 PATH 查找                | `""`                                                 | 字符串，允许空                                       |
| `quickjs_path`           | QuickJS 可执行文件。空字符串表示启用并从 PATH 查找            | `""`                                                 | 字符串，允许空                                       |
| `proxy`                  | 代理地址。空字符串表示不使用代理                            | `""`                                                 | 字符串，允许空；非空时为代理 URL，例如 `http://127.0.0.1:7890` |
| `save_dir`               | 成品保存目录                                      | 由 `VIDEO_DL_DOWNLOAD_DIR` 注入                         | 非空字符串                                         |
| `format`                 | 格式选择器，例如 `bv*+ba/b`                         | `bv*+ba/b`                                           | 非空字符串                                         |
| `merge_output_format`    | 音视频合并后的容器                                   | `mp4`                                                | `mp4` \| `mkv` \| `webm`                      |
| `audio_codec`            | 音频转码目标。空字符串表示不转码                            | `""`                                                 | `m4a` \| `mp3` \| `opus` \| `flac`，允许空        |
| `include_auto_subtitles` | 同时下载自动生成的字幕。`subtitle_langs` 为空时无效          | `False`                                              | 布尔值                                           |
| `embed_subtitles`        | 把字幕封进视频，不另存字幕文件                             | `True`                                               | 布尔值                                           |
| `embed_thumbnail`        | 把封面封进视频文件                                   | `True`                                               | 布尔值                                           |
| `playlist_items`         | 播放列表条目，例如 `1,3,5-10`。空字符串表示范围内全部            | `""`                                                 | 字符串，允许空                                       |
| `subtitle_langs`         | 字幕语言，逗号分隔，例如 `zh.*,en.*`。空字符串表示不下载字幕        | `zh.*,en.*`                                          | 字符串，允许空，多项用逗号分隔                               |
| `rate_limit_kbps`        | 限速，单位 KiB/s。`0` 表示不限速                       | `0`                                                  | 整数，≥ 0                                        |
| `cookie_file`            | Netscape cookies.txt 路径。空字符串表示不使用 Cookie 文件 | `""`                                                 | 字符串，允许空                                       |
| `cookies_from_browser`   | 从指定浏览器读取 Cookie。空字符串表示不读取                   | `""`                                                 | `chrome` \| `firefox` \| `edge`，允许空           |
| `username`               | 站点登录用户名。空字符串表示不登录                           | `""`                                                 | 字符串，允许空                                       |
| `password`               | 站点登录密码。空字符串表示不登录                            | `""`                                                 | 字符串，允许空                                       |
| `video_password`         | 单个视频的访问密码。空字符串表示没有视频密码                      | `""`                                                 | 字符串，允许空                                       |

**接口定义**

1. 在后端 `store` 目录下定义 `settings.py` 主要负责读取和写入
2. 在后端 `domain` 下定义 `settings.py` 定义 `Settings`Python 类，在这个类里面需要有默认值、校验
3. 在后端 `lib` 文件夹下定义 `picker.py`，负责**打开文件、打开目录函数封装**
4. 在后端 `lib` 文件夹下定义 `ffmpeg.py`，负责**检测 ffmpeg，返回路径与版本**
5. 在后端 `feature` 下定义 `router.py` 包含这几个接口：
