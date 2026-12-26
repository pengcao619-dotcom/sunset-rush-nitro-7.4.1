# 7.4.1 performance：氮气性能专项

## 范围与实际变更
- 只修改 `nitro-fx.js`、`post.js`；未修改 scene/stage、输入、物理、存档、Android 签名或版本号。`race.js` 与 `display.js` 和执行前副本 SHA-256 完全相同。
- Nitro 原来已经是 4 个预分配 Mesh，并非每帧创建粒子的实现；保留它的资源复用。fast/balanced 使用同一 index buffer 的 drawRange 限制火花与边缘速度线。四个尾焰、点火冲击波、动画时间和物理信号不变；速度线按有效数量重分布，避免只保留屏幕一侧/局部。ultra/cinematic 完全保留原始数量，画质设置切换会恢复全量。
- Post：两轮 bloom 的 spread 数组改为标量计数循环，去掉每次 render 一个显式临时数组；复用 composite 的中心场景采样到 sharpening，维持既有电影调色和零速度模糊。
- 新增 `build-performance.cjs`（仅独立输出名区别），未覆盖原版 HTML。

## 数字证据（非真机 FPS）
`node nitro-performance-test.cjs`：使用项目真实 Three BufferGeometry + ShaderMaterial，断言实际提交 index 数量；9 次各 100,000 次 update 的 Node CPU 微基准。

| 画质 | 点火全部特效三角形：前→后 | 稳态尾焰+速度线：前→后 |
|---|---:|---:|
| fast | 234→106（-54.7%） | 104→56（-46.2%） |
| balanced | 234→154（-34.2%） | 104→72（-30.8%） |
| ultra/cinematic | 234→234 | 104→104 |

这些是特效提交预算，不是整场景 draw call 或帧耗时降幅。点火 draw call 仍最多 4，稳态 2；未声称减少 draw call。每档 10,000 次稳态更新后，geometry/material/position/index 对象恒等，pressure CSS 写入累计只有 1 次；减少动态效果模式及质量切换恢复测试通过。

CPU 中位数：修改前 7.770 ms / 100,000 次，修改后 8.598 ms / 100,000 次；新增质量检测有约 0.0083 μs/次开销，**没有宣称 JS 更新更快**。收益主要是低/中档 GPU 特效提交预算。此微基准无浏览器绘制，不能代表真机 FPS 或卡顿改善幅度。

Post：零 motion + 开启 sharpening 的 scene texture 显式采样由 6→5（仅该子路径）；编译器可能早已消除重复采样，因此不是已测 GPU 加速。每帧 bloom 显式 spread 数组分配 1→0。

## 热点分析与没有动的部分
stage.js 的高画质 cube capture 一次更新会渲染 6 个方向，ultra/cinematic 正常每 4 帧触发；cinematic 湿地另有隔帧 planar capture，且正常还有 shadow pass 与 9-pass post。它们与氮气点火叠加可形成峰值，但当前并发建筑工作可能修改 stage，因此本任务没有改反射调度、分辨率或场景文件。高档仍可能出现这些尖峰，这是明确保留的后续工作，不是已经解决的项目。

## 验证结果
通过：
- nitro-performance-test.cjs：四档提交预算、质量恢复、减少动态效果、菜单清空、资源复用、CSS 写入、race/display 字节一致。
- post-test.cjs：HDR/SSAO/bloom/FXAA、targets 复用/resize 释放和既有电影参数。
- physics-test.cjs：boost/漂移/模式/HUD 与 13 条路线终点。
- traffic-test.cjs：13 路线。
- nearmiss-test.cjs。
- build-performance.cjs；独立 HTML 28 个本地 inert 资产块、JS 语法解析及占位符检查。

未通过/未能执行，不隐瞒：
- drift-test.cjs 的老断言期待 total=109/sprays=109/wall=0，实际 total=659/sprays=0/wall=192；使用修改前 race.js 重跑完全相同。与本次未改物理一致，未擅自修改测试或物理。
- drift-frame、recovery、optimize 的浏览器段缺少 Playwright Chromium executable；optimize 源级检查已先走完，但不能计整项通过。
- long-track-test.cjs 依赖不存在的 eurobeat-261/scene.js 历史对照。
- 无浏览器 WebGL 实测、无真机 FPS、无视觉对比结论。

## 产物
- `SunsetRush-Nitro-7.4.1-performance.html`：公开发布构建已移除未核实授权的第三方歌曲：8,189,090 bytes，SHA-256 `173dd32ce9a522df2848bc38c1f0bb6310de5030324bc44fb7d76257e0b21862`。该单文件不含背景歌曲，但保留游戏内合成赛车音效。
- `nitro-performance-results.json`：机器可读预算和微基准。
- `nitro-performance-regression.log` / `nitro-performance-baseline-drift.log`：完整失败与成功证据。
- `backups/nitro-performance-baseline/`：修改前四份源文件。

如果建筑子任务随后更新 stage/scene，父任务应待其完成后重新运行 `node build-performance.cjs` 以合并最终源文件，再更新文件长度和 hash；本报告的 hash 对应本次构建快照。
