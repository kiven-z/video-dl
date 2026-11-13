# 架构

## 前后端分层

### 后端目录

```
server/video_dl_server/
├── app.py                  # 组装：Config、router、静态托管、lifespan
├── config.py               # 环境变量 → Config，唯一的进程配置入口
├── response.py             # ApiResponse、错误体、业务异常
├── domain/                 # 跨 feature 的契约，不依赖任何内部模块
│   ├── settings.py         # DownloadOptions / Settings / DownloadOverrides / 默认值 / 校验
│   ├── download.py         # Probe 结果类型、Task、TaskStatus、TaskProgress
│   └── errors.py           # 业务异常与错误码
├── feature/
│   ├── settings/
│   │   ├── router.py       # /api/settings/*
│   │   ├── service.py      # 读取、保存、挑选路径、检测 ffmpeg
│   │   └── models.py       # 该 feature 私有的请求/响应 DTO
│   ├── extractors/
│   │   └── router.py       # /api/extractors
│   ├── download/
│   │   ├── router.py       # /api/probe、/api/downloads
│   │   ├── service.py      # 探测与提交任务
│   │   └── ydl.py          # 契约 → yt-dlp 选项的唯一映射
│   └── task/
│       ├── router.py       # /api/tasks*
│       ├── scheduler.py    # 任务调度与取消
│       ├── store.py        # 任务快照读写的调用入口
│       └── bus.py          # SSE 订阅与广播
├── lib/                    # 无状态工具，不含领域模型
│   ├── ffmpeg.py
│   ├── picker.py
│   └── paths.py
└── store/                  # 持久化 IO，不定义模型、不做业务校验
    ├── settings_json.py
    └── tasks_json.py
```

### 前端目录

```
web/src/
├── api/
│   ├── client.ts           # axios 实例、错误归一化
│   ├── type.ts             # ApiResponse、错误体类型
│   └── types/              # 与服务端契约一一对应的 TS 镜像
│       ├── settings.ts
│       ├── probe.ts
│       └── task.ts
├── router/
│   ├── index.ts            # createBrowserRouter
│   ├── routes/
│   │   ├── static.ts       # 页面路由表与菜单
│   │   └── error.tsx
│   └── access/             # 路由表 → RouteObject、菜单转换
├── layouts/                # 应用外壳：header、sidebar、main、footer
├── features/<name>/        # 一个功能一个目录
│   ├── api/index.ts        # 该功能的请求函数
│   ├── components/         # 该功能的 UI
│   ├── stores/             # 该功能的状态
│   ├── lib/                # 该功能的纯函数
│   ├── constants.ts
│   └── index.tsx           # 页面入口
├── components/             # 跨 feature 的通用组件
│   └── ui/                 # shadcn 原子组件
├── store/                  # 全局 UI 偏好（持久化到 localStorage）
├── core/                   # 启动期装配（偏好 hydration）
├── hooks/ lib/ config/ styles/
└── main.tsx
```

### 依赖方向

只允许沿箭头方向 import。`domain` 只依赖 pydantic。

```mermaid
flowchart LR
    app["app"] --> feature["feature"]
    feature --> domain["domain"]
    feature --> lib["lib"]
    feature --> store["store"]
    store --> domain
```

### 分层约束

| 层                  | 职责                             | 禁止                               |
|---------------------|----------------------------------|------------------------------------|
| `app`               | 建 app、挂载、生命周期           | 业务逻辑、直接读写文件             |
| `feature/*/router`  | 解析参数、调用 service、返回响应 | 写 yt-dlp 选项、直接读写 JSON      |
| `feature/*/service` | 业务编排                         | 直接 import 其它 feature           |
| `domain`            | 契约与校验                       | import fastapi / yt_dlp / 内部模块 |
| `lib`               | 无状态工具                       | 出现领域模型、读写数据目录         |
| `store`             | 原子读写 JSON                    | 定义模型、做校验、抛 HTTP 语义     |
| `task/scheduler`    | 调度与线程                       | 直接构造 yt-dlp 选项               |

## 接口规范

### 通用

- 所有接口以 `/api` 开头。
- 请求与响应体为 JSON；`camelCase`；`null` 表示未知，不省略字段名。
- 不使用查询参数传复杂结构；列表过滤只允许简单标量。
- 时间统一为 ISO 8601 UTC 字符串，例如 `2026-01-01T00:00:00Z`。

| 方法  | 路径          | 说明                   |
|-------|---------------|------------------------|
| `GET` | `/api/health` | 服务状态与 yt-dlp 版本 |

### 全局异常处理

后端需要添加全局异常处理，定义一个业务异常基类，再按错误码写子类，业务代码里 `raise`，在 `app.py` 里统一捕获。异常放
`domain/errors.py`，只有 router / app 才能碰 FastAPI。

### 字段校验处理

后端做字段校验处理，Python返回格式如下：

```
错误类型“literal_error”，“msg”`合成就是“错误类型：literal_error，Input should be 'm4a', 'mp3', 'opus' or 'flac”
```

### 成功与错误

响应体固定为四个字段，成功与失败结构一致：

| 字段      | 类型      | 说明                                   |
|-----------|-----------|----------------------------------------|
| `success` | `boolean` | 业务结果，与 HTTP 状态码一致           |
| `code`    | `string`  | 成功为 `SUCCESS`，失败取值见《错误码》 |
| `message` | `string`  | 失败时可直接展示                       |
| `data`    | `any`     | 成功时为业务数据；失败时为 `null`      |

- 不使用 HTTP `200` 包裹业务失败。
- 成功固定 `success: true`，HTTP `200` / `201` / `202`。
- 失败固定 `success: false`，HTTP `4xx` / `5xx`。

成功：

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "",
  "data": {}
}
```

失败：

```json
{
  "success": false,
  "code": "SETTINGS_INVALID",
  "message": "文件名模板必须包含 %(ext)s",
  "data": null
}
```

响应体统一由全局异常处理器产生，覆盖三类来源：

- 业务异常 → 对应的错误码。
- 请求体校验失败 → `VALIDATION_FAILED`，替换 FastAPI 默认的 `{"detail": [...]}` 结构。
- 未捕获异常 → `INTERNAL`。

前端 `api/client.ts` 在拦截器内判断 `success`：为 `false` 时抛出带 `code` 属性的 `Error`，组件层只展示 `message`。

### 错误码

| code                  | 状态码                | 场景                      |
|-----------------------|-----------------------|---------------------------|
| `SUCCESS`             | `200` / `201` / `202` | 成功                      |
| `VALIDATION_FAILED`   | `422`                 | 请求体不符合契约          |
| `SETTINGS_INVALID`    | `422`                 | 设置跨字段校验失败        |
| `NOT_FOUND`           | `404`                 | 资源或路径不存在          |
| `TOOL_MISSING`        | `500`                 | ffmpeg / 文件选择器不可用 |
| `UPSTREAM_FAILED`     | `502`                 | yt-dlp 提取或下载失败     |
| `TASK_NOT_CANCELABLE` | `409`                 | 任务已进入终态            |
| `INTERNAL`            | `500`                 | 未分类的服务端错误        |
