# 罗小黑桌面伙伴

Xiaohei Desktop Companion 是一个 Windows 10/11 x64 本地桌面电子宠物。小黑以程序绘制的动态黑猫占位形象活动，可响应点击、拖动、Codex/测试/构建/Git 事件，并以空间传送、金属控制和嘿咻分身等视觉动作反馈。所有数据默认只留在本机。

> 截图占位：当前仓库不附带官方素材。运行 `npm run dev` 后可截取透明宠物窗口和控制面板；正式 README 截图应使用用户自制或获授权素材。

## 技术栈与环境

- Electron、React、TypeScript、Vite、PixiJS、Zustand
- electron-store、Zod、Vitest、ESLint、Prettier、electron-builder
- Windows 10/11 x64，Node.js 20 或 22，npm 10+

renderer 开启 `contextIsolation`，关闭 `nodeIntegration`，启用 sandbox；preload 只暴露白名单 API。本地服务仅绑定 `127.0.0.1`，不加载远程页面或 CDN。

## 安装、开发与验证

```powershell
npm install
npm run dev
```

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run verify
```

开发模式同时启动 Vite、主进程 TypeScript 监听和 Electron。Windows NSIS 安装包：

```powershell
npm run dist:win
```

产物位于 `release/`。安装器支持选择目录、创建桌面与开始菜单快捷方式和卸载；不会强制开启开机启动。

## 数据位置与隐私

默认数据位于 `%APPDATA%\Xiaohei Desktop Companion`（Electron 的 `userData` 目录；实际名称受打包配置影响），包括：

- `xiaohei-data.json`：状态、设置、窗口位置、冷却和最近 20 条安全事件摘要
- `event-token.txt`：本地事件 token，禁止提交到 Git 或粘贴到普通日志
- `logs/`：限制大小并轮换的诊断日志

应用不记录按键内容、剪贴板、截图、浏览历史、源代码、完整终端日志或完整项目路径；无需账号和云服务。事件历史仅保存类型、时间和可选短标签。

本项目仅供个人、非商业用途。仓库不附带、抓取或分发《罗小黑战记》的官方图片、动画帧、台词、音乐或音效。正式使用前请自行绘制、委托绘制或使用合法授权的角色素材。

## 本地事件接口

默认服务地址：`http://127.0.0.1:17321`。

- `GET /health`：健康检查
- `GET /status`：只返回版本、当前状态、服务开关
- `POST /events`：提交经过验证的安全事件

请求体上限 16 KiB，每分钟最多 120 次。`metadata` 最多 20 个标量字段，不接收源代码、完整日志或任意文件路径。token 可在控制面板“Codex 联动”页查看/重新生成，也可读取 `event-token.txt`。

PowerShell：

```powershell
$token = Get-Content "$env:APPDATA\Xiaohei Desktop Companion\event-token.txt"
Invoke-RestMethod `
  -Method Post `
  -Uri "http://127.0.0.1:17321/events" `
  -Headers @{ "X-Xiaohei-Token" = $token } `
  -ContentType "application/json" `
  -Body '{"type":"test_passed","label":"unit tests"}'
```

curl：

```bash
curl -X POST http://127.0.0.1:17321/events \
  -H "Content-Type: application/json" \
  -H "X-Xiaohei-Token: YOUR_LOCAL_TOKEN" \
  -d '{"type":"build_succeeded","label":"production build"}'
```

支持事件：`task_started`、`task_completed`、`codex_thinking`、`tool_started`、`tool_completed`、`file_created`、`file_saved`、`file_deleted`、`test_started`、`test_passed`、`test_failed`、`build_started`、`build_succeeded`、`build_failed`、`git_commit_started`、`git_commit_succeeded`、`git_commit_failed`、`error_detected`、`error_resolved`。

添加新事件时，先扩展 `src/shared/types.ts` 与 `src/shared/schemas.ts` 的白名单，再在 `src/main/services/petRuntime.ts` 添加动作映射并增加测试。事件接口绝不执行 shell 命令。

## 动画资源与替换

占位清单位于 `assets/manifests/`，渲染入口位于 `src/renderer/pet/PlaceholderXiaohei.ts`。状态机只引用 animation id，正式资源不应侵入状态迁移逻辑。

- PNG 序列：在 `assets/xiaohei/cat/<action>/` 放置统一尺寸、连续编号的透明 PNG，将清单 `source` 改为 `frames` 并设置目录、帧率和锚点。
- Sprite Sheet：放置 PNG 与 JSON atlas，将 `source` 改为 `spritesheet`；资源适配器按 animation id 读取帧标签。
- Spine：放置合法拥有的 `.json/.skel`、`.atlas` 和贴图，将 `source` 改为 `spine`；安装匹配 PixiJS 版本的 Spine runtime 后实现对应适配器。

资源加载失败必须回退到 `PlaceholderXiaohei`，不能显示空白窗口。新动作需要：添加清单、将状态定义的 `animation` 指向新 id、在动画控制器适配源格式，并为完成回调/回退添加测试。新台词添加到 `src/pet-core/dialogue/dialogue.ts`，保持短句、原创和五分钟去重规则。

建议资源目录：

```text
assets/
  manifests/
  xiaohei/cat/<action>/
  xiaohei/human/<action>/
  effects/{portal,spirit,metal,stars}/
  audio/
```

## 低性能、多显示器与交互

低性能模式使用 30 FPS、减少金属粒子并将嘿咻限制为最多 1 个；隐藏窗口会停止可见渲染。桌宠位置保存显示器 id 与坐标，显示器断开会迁回主显示器，并始终保留至少 40 像素可见。不同 DPI 下 Electron 使用 DIP 坐标，显示器变化时重新约束位置。

透明区域默认点击穿透，程序轮廓命中后恢复交互；头、身体、尾巴保留独立多边形命中定义。双击打开面板，单击与双击通过延迟协调避免重复触发，右键打开功能菜单。

## 控制面板

状态页展示六维数值、当前动作、陪伴时间和事件摘要；其余页面提供行为、事件服务、提醒、外观、系统和隐私信息。重置状态需要原生二次确认。诊断摘要不包含文件内容或 token。

## 常见问题

- **小黑不出现**：从托盘选择“显示/隐藏小黑”或“重置位置”，确认未处于暂时隐藏状态。
- **事件返回 401**：从控制面板重新查看 token，确保请求头名为 `X-Xiaohei-Token`。
- **端口被占用**：在控制面板修改 1024–65535 范围内的端口并重启应用。
- **透明窗口挡住软件**：移动指针离开角色轮廓；占位阶段使用近似命中，正式 alpha 命中可进一步提高精度。
- **CPU 偏高**：开启低性能模式并关闭复杂能力特效。
- **声音没有播放**：第一版默认静音且不附带音效，这是预期行为。
- **打包提示缺少图标**：electron-builder 会使用默认应用占位图标；发布前请提供自制、非官方 `.ico`。

## 当前架构

```text
src/
  main/          # 窗口、托盘、IPC、事件服务、日志、持久化
  preload/       # 最小白名单桥接 API
  renderer/
    pet/         # PixiJS 动态占位角色与交互
    panel/       # React 控制面板
  pet-core/      # 状态、数值、队列、能力、台词、行为工具
  shared/        # 类型与 Zod 验证
assets/          # 可替换动画清单与素材目录
tests/unit/      # 领域、安全、位置、迁移测试
resources/icons/ # 发布用自制图标
```

## 已知限制

- 当前是程序几何占位动画，不含正式授权角色素材、音频或人形彩蛋。
- 透明命中采用轮廓近似，不是逐像素 alpha 命中。
- 全屏检测、系统节能提示、喝水/学习自定义提醒和设置文件导入导出仅保留基础设置模型，尚未完成完整调度 UI。
- Spine 只定义清单接口，需在获得合法资源和选择 runtime 后接入适配器。
- 第一阶段只打包 Windows x64；macOS 窗口层仍需适配。
- 自动把 Codex 操作发送到事件服务需要另行接入本地插件或 hook。
