# 千帆渡：用一份玩法制作两个版本

**简体中文** · [English](README.en.md)

这是一款中文竖屏小游戏，包含五片海域和一百个航站。选择领航人、护航船和阵型后出港。第一站点击中央灯塔，船队会自动与附近红帆交战；首波过后选择补给，守住灯标直到第二波结束。拖动可领航，快划可突进，也可以一指拖动、另一指开护阵。通关后在支持存储的宿主记录进度。

<a id="build"></a>
## 构建和运行

在核心仓库根目录使用 Node.js 24.22.2+（24.x）、pnpm 12.11.2 与支持稀疏检出的 Git。首次构建需要连接 GitHub，后续使用 `.cache/qianfan-du` 下的版本缓存。

```sh
pnpm install --frozen-lockfile
pnpm demo:fleet
pnpm exec vite preview --outDir artifacts/qianfan-du/web --host 127.0.0.1
```

浏览器打开 Vite 打印的地址。运行容器版需要 Rust 和[模拟器构建依赖](../../../crates/container-simulator/README.md)：

```sh
cargo run -p container-simulator --features quickjs-native -- \
  dev --pack artifacts/qianfan-du/pack --viewport 360x696
```

[构建脚本](build.mjs) 先检查类型，再由 Vite 生成浏览器页面 `web/` 和小游戏入口 `game/`。仓库打包器以 `mode: 'game'` 读取 `game.json` 与 `game.js`，生成 schema v4 目录 `pack/` 和可导入的 `qianfan-du.zip`。这些产物都在 `artifacts/qianfan-du/` 下。浏览器使用原生 Canvas，不等同于在原生容器中运行。

<a id="implementation"></a>
## 从首帧到通关

1. [入口](src/games/fleet.ts) 用 `getViewportContent()` 扣除安全区，再把画布触点变换到 360 × 696 的场景。切后台时暂停并清空未结束的操作。
2. [启航画面](src/games/fleet/departure.ts) 用场景树先画出帆船，再逐张加载图集。载入失败时仅重试缺失的图片。[容器入口](src/container.ts) 把两张 PNG 内联到 `imageSources`，不要求宿主把清单资源映射为文件；[Web 入口](src/web.ts) 使用同源静态图片。
3. [航行规则](src/games/fleet/voyage.ts) 用固定时间步推进船队。改变 `spawn()` 和 `follow()` 可设计新的来船路线与队形。[海面](src/games/fleet/sea.ts) 复用精灵显示位置、耐久和效果，补给选择期间停止计时。

<a id="sources"></a>
## 来源和许可

游戏、图集与水墨题签取自[《千帆渡》原始案例](https://github.com/weapp-vite/weapp-vite/tree/568964306fd49a2384a80c7f05d47f1eedb50e7f/apps/wevu-graphics-games)，图像使用生成式工具制作并经裁切、抠图和合图。图形库取自[同一版本的 @wevu/pixijs](https://github.com/weapp-vite/weapp-vite/tree/568964306fd49a2384a80c7f05d47f1eedb50e7f/packages-runtime/wevu-pixijs)，保留 [MIT 许可](graphics/LICENSE.upstream)。[取源脚本](graphics/prepare.mjs) 只检出图形库源码，不改动仓库固定的编译器子模块。
