# 落日飞驰 · 星港不夜城

## 启动与现状

- Windows 双击 `启动.cmd`，或用支持 WebGL 2 的浏览器打开 `SunsetRush-Nitro-7.4.1-performance.html`。手机横屏操作。主菜单的「路段练习」可直达云顶天桥、水岸栈道或首个右弯。
- `PROJECT.md` 记录当前玩法、版本和验证范围。`README.md` 提供英文操作及构建说明。
- `game.html` 是模板。`build-performance.cjs` 将脚本、样式、纹理及三首配乐打包为独立 HTML。首次安装依赖用 `npm ci`，修改后运行 `node build-performance.cjs`。

## 主要源码

- `scene.js` 定义星港每圈 4.5 公里的主路、两条断桥近道、距离换算、岔口判定、桥面宽度和路面高度。`starport.js` 绘制街区、桥隧、摩天轮、星鲸、发光岔路、断桥与落地区。
- `events.js` 生成三圈赛事、计圈与奖牌配速。`menu.js` 管理竞速和计时选择及纪录。`minimap.js`、`minimap.css` 负责地图。
- `input.js` 处理键盘和触控。`race.js` 负责车辆、后轮转向、漂移弧线与集气、AI、碰撞、岔路选择和汇入预警。`maneuvers.js` 负责闪避、跃车、翻滚、桥面转向辅助、断桥飞行与落点预测、救援和落地喷射。
- `stage.js` 负责镜头、三维渲染和对手显示。`materials.js` 绘制材质。`gt.js` 提供赛车网格。`drift-fx.js`、`impact-fx.js` 和 `nitro-fx.js` 绘制车辆特效。`weather.js` 与 `weather-fx.js` 处理天气。
- `music.js` 控制离线播放、循环和比赛状态同步。`playlist.js`、`playlist.css` 管理车载歌单。`audio-settings.js` 管理音量、难度和驾驶偏好。`powertrain.js` 合成车辆音效。
- `display.js`、`layout.js` 及根目录样式文件管理横屏和触控布局。`events.css` 含练习选单、岔路提示和结算样式。`control.js` 处理路段练习、比赛流程和结算，`career.js` 保存车手档案。
- `physics-test.cjs` 检查驾驶、AI、碰撞、近道与三圈计时。`traffic-test.cjs` 检查车辆等网格。`nitro-performance-report.md` 和 `continued-optimization-report.md` 保存历史性能记录。
- `package.json`、`package-lock.json` 定义构建依赖。`node_modules/` 为本机已安装的依赖。

## 素材与留档

- `assets/` 保存纹理。当前构建使用 `asphalt.jpg`、`clouds.webp`、`detail.webp` 和 `starport.webp`。
- `音乐/` 中三首 MP3 用于打包，`音乐/原声/` 保留生成原件与 WAV。
- `历史版本/星港3.6公里-多地图源文件.zip` 保存旧多地图版源码。`cards/` 保留旧选图封面。旧地图和选图素材不进入当前游戏。
- `预览/` 中 01–13 为旧版开发截图。加宽入口之前的断桥赛道分段渲染图见 [云顶天桥](预览/14-云顶天桥起跳对线.jpg) 和 [水岸栈道](预览/15-水岸栈道断桥翻滚.jpg)。
- `废弃文件/` 暂存开发过程未清除的临时文件。
