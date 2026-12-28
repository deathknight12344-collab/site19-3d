# 《SITE-19 廊道突圍》v9.5.3 — Three.js 全 3D 重製版

- **公開遊玩網址**：https://deathknight12344-collab.github.io/site19-3d/
- **基準版本**：完整繼承 v8.7（89 張高畫質 WebP 素材、Web Audio v3.0 16 首搖滾樂譜與 16 組 SFX、8 大關卡與 4 隻巨型魔王、DOOM 三分頁整備、肉鴿三選一強化、冰火屬性連鎖、本機軍功強化與 PeerJS 雙機連線）。
- **全 3D 改造**：Three.js WebGL 8 大區域 3D 模組化場景、90 度轉角 Spline 運鏡、3D 防爆門、動態警示燈與體積霧、3D 敵人／魔王能量環與 3D 旋轉弱點靶心球、3D 高爆油桶／補給箱／分歧門牌，以及 `THREE.Raycaster` 精準 3D 射擊判定。

## v9.5.3 手機實測修復
- **整備大廳 3 位幹員立繪預載與雙層 fallback**：`<head>` preload 與 JS 高優先級預載 `hero_mtf` / `hero_heavy` / `hero_sniper`，切換角色時加上防競態 `heroImgReqId`、載入中遮罩避免殘留上一張圖，並於 `onerror` 自動退回 `u_*` 備用圖與代表色 SVG 卡片，絕不留黑框。
- **`boss_610.glb` 載入百分比進度、25 秒逾時與順序載入**：URL 標準化去重，先單獨下載 `boss_610.glb`（延遲 350ms 啟動讓大廳立繪優先載完），不再與不存在的其他魔王檔互搶連線；透過串流讀取即時回報 `GLB:45%` / `GLB:解析中`，逾時或失敗時明確顯示 `GLB:逾時(25s)` / `GLB:失敗(原因)` 並自動退回 2D 魔王立牌。
- **手機直向大廳（393×851）排版修正**：將紅色 `#lobbyQuickBossDBtn` 移出 `.tab-nav-row`，讓藍色 `#nextToWeaponsBtn` 滿寬橫排不再被擠成極窄直排；`#versionWatermark` / `#diagStatus` 在大廳固定於最底部邊緣，僅在戰鬥中抬高避開 `#bottomPods`，零遮擋按鈕。

## v9.5.2 緊急修復
- **啟動競態與阻塞修復（`bootApp()`）**：移除僅依賴 `window.addEventListener('load', ...)` 的啟動邏輯，改為 `document.readyState !== 'loading'` 立即啟動或於 `DOMContentLoaded` 觸發（具冪等保護），避免手機版因外部 `unpkg.com/peerjs` 延遲或 `load` 事件已過而導致 Three.js 與 `requestAnimationFrame` 主迴圈完全未啟動（無報錯但中央全黑、3D 徽章消失）。
- **`webglcontextlost` 監聽與 2D 即時備援**：新增 `webglcontextlost` / `webglcontextrestored` 事件與每幀 `isContextLost()` 檢查；若手機 GPU（Adreno 620）遺失 WebGL context，立即隱藏 `#webglCanvas` 退回 `#gameCanvas` 2D 畫面避免全黑，並標記高面數 GLB 避免復原時重複當機。
- **行動端 PBR / GLB 記憶體與燈光瘦身**：行動裝置自動將程序化 PBR 貼圖縮放至 256×256（VRAM 降低 4×），關閉手機 MSAA；將 3D 魔王額外 3 盞 `PointLight` 精簡為 1 盞主光，並於掛載超過 10 萬面模型（`boss_610.glb` 為 15.5MB / 501,268 面）時自動將手機 `pixelRatio` 上限鎖定為 `1.0`。
- **即時診斷狀態列與 3D 徽章同步**：於 `#versionWatermark` 旁加入極簡 `#diagStatus`（`GL:OK/LOST/2D | GLB:載入中/OK/失敗 | 2D:幀數`），並優先載入 `boss_610.glb`，載入完成後立即觸發 `updateHudDom(true)` 顯示血條旁 **「3D」** 徽章。

## v9.5.1 緊急修復
- **修復 v9.5 全黑畫面（`ReferenceError: createProceduralPbrTextures is not defined`）**：補回 `src/main.js` 漏掉的 `createProceduralPbrTextures` 匯入，恢復 Three.js 初始化、`boss_610.glb` 自動掛載、`3D` 徽章顯示與主渲染迴圈。
- **PBR 地板貼圖同步捲動**：改為同步捲動 `activeFloorSet` 的 `map` / `bumpMap` / `roughnessMap` / `emissiveMap`，並移除舊的重複熔岩捲動碼，避免熔岩裂縫與底圖錯位。
- **全面防崩潰隔離保護與頂部除錯條**：於 `ThreeEngine` 初始化／渲染各子階段、主迴圈 `update` / `render` 與全域 `error` / `unhandledrejection` 加入 `try/catch` 保護，確保任何單一 3D 異常皆不會拖垮 `#gameCanvas` 2D 槍枝與準星，並於真正發生例外時在頂部顯示單行紅色除錯訊息方便截圖回報。

## v9.5 升級內容
- **GLB 路徑必中修正與「3D」驗收徽章**：透過 `new URL('../models/<file>', import.meta.url)`、`import.meta.env.BASE_URL` 與 `document.baseURI` 多重解析，確保 GitHub Pages 子路徑（`/site19-3d/models/boss_610.glb`）必中載入；成功載入 3D 魔王時於血條旁顯示 **「3D」** 小徽章方便驗收。
- **3D 魔王專屬三點打光與進階動態**：加入上方冷白主光＋下方暗紅熔岩反光＋背面輪廓光（Rim Light）並微調 PBR 粗糙度／金屬度，避免模型黑成剪影；拉近鑑賞距離並加大左右繞行角度。無骨骼動畫時補上明顯呼吸起伏、左右轉身威嚇（蓄力抖動）、攻擊前傾撲擊與受擊後仰閃紅動態。
- **512×512 程序化 PBR 場景重做**：全面移除舊版橫條紋地板與兩側紅色多邊形球，改用程式碼即時生成的 512×512 PBR 貼圖組（`map`、`bumpMap`、`roughnessMap`、`emissiveMap`）：
  - **A/C/F/G 區**：帶汙漬的混凝土牆、鉚釘鋼板、黃黑警戒邊線地板、頭頂管線骨架與旋轉警示燈。
  - **B/D 區**：暗黑焦黑黑曜岩地面搭配不規則發光熔岩裂縫，以及立體玄武岩柱／血肉蠕動柱。
  - **E 區**：海底玻璃拱肋與水波焦散光斑。
  - **H 區**：低粗糙度積水反光的濕滑柏油路。
- **魔王戰視野優化**：魔王登場與對決時減少 2D 小怪數量並強制分流至左右側翼，不擋在魔王正前方；準星縮小並半透明化，避免遮住魔王臉部。
- **手機直向底部 HUD 防重疊**：重新配置 `#bottomPods`、`#routeTrack`、`#versionWatermark`（`BUILD v9.5`）、`#radioSub` 與 `#thumbDock` 垂直層級，維持 Pixel 5 手機直向與 Android 平板橫向相容及 `dpr <= 1.5`。

## v9.4 保留功能
- **畫質切換（「畫質：標準／省電」）**：右上角切換鈕可降低 3D/2D 粒子密度與渲染倍率（皆維持 `dpr <= 1.5`）。
- **SCP-001 輕量 3D 聖光柱**：H 區最終魔王 `SCP-001 守門人` 金色 3D 聖光柱與地面聖環特效。

## 放入 `public/models/boss_610.glb` 說明
1. 將 D 區魔王「SCP-610 血肉巨像」3D 模型命名為 `boss_610.glb`。
2. 放入專案的 `public/models/boss_610.glb`。
3. 提交並推送到 `main` 分支（GitHub Actions 會自動建置發佈至 GitHub Pages）；程式啟動時會自動偵測並掛載，檔案不存在時靜默退回 2D 立牌不噴錯。

## 免 Antigravity・一鍵發佈到 GitHub Pages
1. 在 GitHub 建立一個新 Repository（例如 `site19-3d`），將此壓縮包解壓縮後全部上傳到 `main` 分支。
2. 進入 Repository 的 **Settings → Pages → Build and deployment → Source**，改選 **GitHub Actions**。
3. GitHub 會自動執行 `npm install` 與 `npm run build` 並發佈公開網址，手機與平板打開網址即可流暢遊玩！
