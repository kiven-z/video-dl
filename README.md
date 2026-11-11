本地单用户视频下载工具：浏览器负责交互，本地 FastAPI 进程负责探测与下载，下载由 yt-dlp 执行、无鉴权、无多租户、无远程部署

## 技术栈

| 层 | 技术 | 版本约束 |
| --- | --- | --- |
| 接口 | FastAPI | `>=0.115` |
| 契约模型 | pydantic | `>=2.14` |
| ASGI | uvicorn | `>=0.32` |
| 下载引擎 | yt-dlp | `>=2026.10.26` |
| 服务端运行时 | Python | `>=3.11` |
| 前端框架 | React | `^19` |
| 构建 | Vite | `8` |
| 语言 | TypeScript | `5.6` |
| 样式 | Tailwind CSS + shadcn/ui | Tailwind `4.3` |
| 路由 | react-router-dom | `6.23` |
| 状态 | zustand | `5` |
| 请求 | axios | `^1.21` |

### 进程配置

进程级配置只来自环境变量，由 `config.py` 一次性读取为不可变 `Config`。定义 Python 类 `Config` 包含以下字段：

| 变量              | 默认值                    | 说明           |
| --------------- | ---------------------- | ------------ |
| `host`          | `127.0.0.1`            | 监听地址         |
| `port`          | `8787`                 | 监听端口         |
| `data_dir`      | `server/data`          | 设置、任务、临时目录的根 |
| `download_dir`  | `<data>/downloads`     | 默认保存目录       |
| `settings_path` | `<data>/settings.json` | 保存的配置        |
| `web_dist`      | `<repo>/web/dist`      | 生产静态资源目录     |
