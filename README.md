# 《SITE-19 廊道突圍》v9.0 — Three.js 全 3D 重製版

- **基準版本**：完整繼承 v8.7（89 張高畫質 WebP 素材、Web Audio v3.0 16 首搖滾樂譜與 16 組 SFX、8 大關卡與 4 隻巨型魔王、DOOM 三分頁整備、肉鴿三選一強化、冰火屬性連鎖、本機軍功強化與 PeerJS 雙機連線）。
- **全 3D 改造**：Three.js WebGL 8 大區域 3D 模組化場景、90 度轉角 Spline 運鏡、3D 防爆門、動態警示燈與體積霧、3D 敵人／魔王能量環與 3D 旋轉弱點靶心球、3D 高爆油桶／補給箱／分歧門牌，以及 `THREE.Raycaster` 精準 3D 射擊判定。

## 免 Antigravity・一鍵發佈到 GitHub Pages
1. 在 GitHub 建立一個新 Repository（例如 `site19-3d`），將此壓縮包解壓縮後全部上傳到 `main` 分支。
2. 進入 Repository 的 **Settings → Pages → Build and deployment → Source**，改選 **GitHub Actions**。
3. GitHub 會自動執行 `npm install` 與 `npm run build` 並發佈公開網址，手機與平板打開網址即可流暢遊玩！
