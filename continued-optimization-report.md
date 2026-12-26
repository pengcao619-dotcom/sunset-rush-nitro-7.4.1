# 7.4.1 · 画质与流畅度继续优化报告

日期：2026-12-26

## 本轮范围
本轮只改渲染与天气 FX，不改操控物理、赛道数据、存档、Android 壳、签名和版本号。

## 实际改动

### 1. 高画质阴影 pass 帧间复用
文件：`stage.js`

- 保留原质量档阴影分辨率：`balanced=1024`、`ultra/cinematic=2048`；低质量档继续不做阴影 pass。
- 新增 shadow cadence：正常约 30 Hz 更新，阴影贴图与 `shadowMatrix` 在其余帧复用；赛道、画质档、阴影尺寸、太阳方向或光照强度变化会立即标记 dirty 并刷新。
- 阴影尺寸重建时立即刷新，旧 render target/depth texture 仍按原流程释放。
- `collectShadow()` 的材质替换与可见性恢复逻辑未改变。

这减少的是高画质每帧完整 depth pass 的调用频率，不是已经测得的真机 FPS 提升；真实收益需在 Android/WebGL 设备用 GPU timer 或帧时间分布确认。

### 2. 质量档显式渲染 DPR / 像素预算
文件：`audio-settings.js`

- 新增 `targetRenderDpr()`：fast/low-tier 目标 1.5；balanced/ultra 默认 2；cinematic 仅 high-tier 且物理短边达到阈值时允许 3。
- balanced 像素上限收至 2.0M，ultra 2.8M，cinematic 3.6M，fast 1.2M。
- HUD、输入命中和 CSS 布局仍保持原生 CSS 尺寸；adaptive render scale 仍作为掉帧后的第二层保护。
- 设置页画质说明同步为“按设备自动控制渲染分辨率”。

### 3. 天气粒子空池短路
文件：`weather-fx.js`

- 每个预分配粒子池新增 dirty 标志。
- `emit()` 后标记 dirty；`step()` 在已确认空池时直接返回；有新粒子时照常完整更新。
- 池容量、随机发射、生命周期、材质和视觉参数不变。

## 验证结果

通过：

- `node --check stage.js audio-settings.js weather-fx.js post.js display.js`
- `node continued-optimization-test.cjs`
- `node post-test.cjs`
- `node nitro-performance-test.cjs`
- `node physics-test.cjs && node traffic-test.cjs`
- `node model-upgrades/check.cjs`
- `node model-upgrades/audit-map.cjs`
- `node build-performance.cjs`
- 构建产物资源烟测：28 个 inert 资源块、纹理占位、JPEG base64 资源均存在
- `node details-test.cjs`
- `node ambient-test.cjs`

关键资源回归仍保持：13 个主题、300 个细节特征、692,311 triangles、836,230 vertices；地图审计 `passed:true`，`minClearance=7.75`。

构建产物：

- `SunsetRush-Nitro-7.4.1-performance.html`
- 字节数：8,189,090（公开发布构建已排除本地歌曲）
- SHA-256：`173dd32ce9a522df2848bc38c1f0bb6310de5030324bc44fb7d76257e0b21862`

源码 SHA-256：

- `stage.js`：`1c868e4709b6d1a9fbc0781d28a599ef987c8f11f3fc5a6aece87b654a5b6aad`
- `audio-settings.js`：`0671bbbe29c42debbf4c418798a92c8f2be0388e516f8213502c212883c2d633`
- `weather-fx.js`：`8011cc2c210fb9dff02a0b3d4f00d6850a2f02a2a92694060a477d18440e13d1`

## 当前环境限制

以下浏览器段未能执行，不归因于本轮源码失败：运行环境缺少 Playwright Chromium `headless_shell`（`/root/.cache/ms-playwright/chromium_headless_shell-1194/...`）。受影响的脚本包括 `test.cjs`、`settings-test.cjs`、`optimize-test.cjs`、`polish-test.cjs`、`career-test.cjs`、`split-test.cjs` 等浏览器集成测试。

因此本报告没有宣称真机 FPS、GPU 帧时间、温度或画面截图改善。下一步应在 Android 真机/硬件 WebGL 环境重点检查：

1. cinematic 雨天阴影是否有可见的 30 Hz 更新痕迹；
2. 1080p / 1440p 设备的目标 DPR 与实际 drawing buffer；
3. 质量切换时阴影是否立即刷新；
4. 120 Hz 屏下环境 cube / planar reflection 与阴影叠加时的 P95 帧时间。

后续可单独评估审计发现的更大改动：按时间限频环境反射、balanced 档关闭 SSAO、以及把自适应降载阈值与当前 0.90 下限对齐。本轮没有擅自加入这些视觉取舍。