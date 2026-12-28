# 《SITE-19 廊道突圍》v9.4 — Three.js 全 3D 重製版

- **公開遊玩網址**：https://deathknight12344-collab.github.io/site19-3d/
- **基準版本**：完整繼承 v8.7（89 張高畫質 WebP 素材、Web Audio v3.0 16 首搖滾樂譜與 16 組 SFX、8 大關卡與 4 隻巨型魔王、DOOM 三分頁整備、肉鴿三選一強化、冰火屬性連鎖、本機軍功強化與 PeerJS 雙機連線）。
- **全 3D 改造**：Three.js WebGL 8 大區域 3D 模組化場景、90 度轉角 Spline 運鏡、3D 防爆門、動態警示燈與體積霧、3D 敵人／魔王能量環與 3D 旋轉弱點靶心球、3D 高爆油桶／補給箱／分歧門牌，以及 `THREE.Raycaster` 精準 3D 射擊判定。

## v9.4 升級內容
- **GLTFLoader 自動掛載機制**：自動以相對路徑探測 `public/models/boss_610.glb`（亦相容 `e_scp610_boss.glb`、`e_scp682.glb`、`e_scp3000.glb`、`e_scp001.glb`），載入成功會自動等比縮放至高約 **5.5 公尺**、水平置中並貼地；若模型無骨骼動畫，自動補上輕微呼吸浮動與受擊閃紅；若檔案不存在或載入失敗則靜默退回原本 2D 立牌，不會拋出錯誤。
- **畫質切換（「畫質：標準／省電」）**：右上角新增切換鈕，省電模式會降低 3D/2D 粒子密度與渲染倍率（所有模式皆維持 `dpr <= 1.5`，並相容 Pixel 5 手機直向與 Android 平板橫向）。
- **SCP-001 輕量 3D 聖光柱**：H 區最終魔王 `SCP-001 守門人` 補上低開銷金色 3D 聖光柱與地面聖環特效。

## 放入 `public/models/boss_610.glb` 說明
1. 將您的 D 區魔王「SCP-610 血肉巨像」3D 模型重新命名為 `boss_610.glb`。
2. 放入專案的 `public/models/boss_610.glb` 目錄。
3. 提交並推送到 `main` 分支（GitHub Actions 會自動執行 `npm run build` 並發佈至 GitHub Pages）；程式在啟動時會以相對路徑 `./models/boss_610.glb` 自動偵測並掛載，無須修改任何程式碼。

## 免 Antigravity・一鍵發佈到 GitHub Pages
1. 在 GitHub 建立一個新 Repository（例如 `site19-3d`），將此壓縮包解壓縮後全部上傳到 `main` 分支。
2. 進入 Repository 的 **Settings → Pages → Build and deployment → Source**，改選 **GitHub Actions**。
3. GitHub 會自動執行 `npm install` 與 `npm run build` 並發佈公開網址，手機與平板打開網址即可流暢遊玩！
