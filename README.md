# 大学英语六级在线题库

纯前端单页应用，无需服务器：在线答题、客观题自动判分、逐题解析、听力播放、写作翻译对照范文，答题进度通过浏览器 localStorage 自动保存。

## 目录结构

```
六级题库/
├── index.html        # 网页入口（双击即可本地使用）
├── data/
│   └── papers.js     # 题库数据（试卷、选项、答案、解析、范文）
└── assets/
    └── audio/        # 听力音频（本地使用，默认不入库）
```

## 本地使用

直接双击 `index.html`，用浏览器打开即可，听力音频可正常播放。

## 三种学习模式

- **做题模式**：不限时自由作答，随时交卷查看解析，适合日常练习。
- **模拟模式**：按真实考试 130 分钟倒计时，到点自动交卷；开始时间保存在本机，关闭或刷新页面后继续计时，剩余 10 分钟倒计时变红提醒。
- **单项训练**：规划中，将所有试卷按听力、阅读、写作、翻译等题型跨卷聚合。

## 部署到 GitHub Pages

1. 在 GitHub 新建 Public 仓库（如 `cet6`）。
2. 在本目录执行：

```bash
git init
git add .
git commit -m "init: 六级在线题库"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

3. 打开仓库 **Settings → Pages**，Source 选择 `Deploy from a branch`，分支选 `main` / 根目录 `(root)`，保存。
4. 约 1 分钟后刷新页面，即可得到 `https://<你的用户名>.github.io/<仓库名>/` 访问地址。

> 注意：`assets/` 已在 `.gitignore` 中排除，在线版无法播放听力；需要在线听力时可移除该忽略规则，但音频总量较大且涉及版权，请自行评估。

## 新增试卷

将新试卷数据按 `papers.js` 中现有结构追加到 `window.CET6_PAPERS` 数组即可，首页会自动生成卡片。
