# 六级题库项目 · Trae 接手说明

> 文档更新时间：2026-12-13
> 用途：向后续接手的 AI（Trae）或开发者说明项目当前进度、架构、部署方式与注意事项。读完本文即可在不依赖历史对话的情况下继续开发。

## 一、一句话现状

项目**已上线运行，且已打包出 Android 安装包**：59 套大学英语六级真题（2016 年 6 月 – 2025 年 6 月，共 22 个考次），每套 55 道客观题答案 100% 覆盖、均可自动判分；含做题、模拟考试、单项训练三种模式；**33 套听力音频已在网页端上线可直接播放**（其余 26 套因源文件缺失/损坏/存疑暂缺）；网页版手机与电脑端均已验证可用；APP 已出 v1.2 安装包（242 MB），数据与这 33 套音频全部内置，离线可开可听。当前无未完成的功能性缺口，后续以增量优化为主。

## 二、项目概览

| 项 | 内容 |
| --- | --- |
| 项目名称 | 大学英语六级在线题库（6test） |
| 技术栈 | 纯前端单页应用：原生 HTML + CSS + JavaScript，**无任何前端框架、无运行时依赖、无后端** |
| 本地路径 | `D:\六级\六级题库\` |
| Git 仓库 | `https://github.com/1rc2/6test`（默认分支 main，共 41 个提交） |
| 线上地址 | `https://1rc2.github.io/6test/`（GitHub Pages，源为 main 分支根目录） |
| 运行环境 | 任意现代浏览器；双击 `index.html` 即可本地使用，无需启动服务 |
| 本机工具链 | Node.js v22.23.2、npm 10.9.8（仅 ES5 转译构建时需要） |

关联项目（独立仓库，不要混改）：个人导航站 `D:\io页面\`，仓库 `1rc2/1rc2.github.io`，线上 `https://1rc2.github.io/`，其「网页」栏内有指向本题库的入口卡片。

## 三、目录结构与文件职责

```
D:\六级\六级题库\
├── index.html          # 网页入口，含全部样式、页面骨架与业务逻辑（当前为 ES5 版本，见第六节）
├── data\
│   ├── papers-index.js # 首屏索引（约 41 KB，单行）：id/date/set/title/audio/answerCount/answers 等，挂在 window.CET6_PAPERS
│   └── papers\<id>.js  # 单套完整题面（约 28 KB × 59），挂在 window.CET6_PAPER_MAP，进卷时按需注入
├── assets\
│   └── audio\          # 听力音频：33 个 <paper-id>.m4a（AAC 40kbps 单声道，共 238 MB）已入库；原始 mp3/wav 被 .gitignore 排除
├── tools\build-index.js # 由单套文件重建索引的脚本（Trae 引入）
├── .gitignore          # 只忽略 assets/audio/*.mp3、*.wav 与系统文件，m4a 正常入库
├── Trae接手说明.md     # 本文
└── README.md           # 面向用户的使用说明（「题库进度」章节是早期内容，已过时，现状以本文为准）
```

数据加载方式：首屏只同步加载 `<script src="data/papers-index.js?v=版本号">`（`onerror` 置 `window.__CET6_DATA_FAIL=true`）；点开某套试卷时 `loadPaper(id)` 动态创建 `<script src="data/papers/<id>.js?v=版本号">` 注入，加载完写入 `paperCache` 再渲染。没有 fetch/AJAX，所以本地 `file://` 双击也能跑（音频走 `<audio>` 标签，同样不受跨域限制）。

## 四、数据结构（索引 + 单套文件）

`data/papers-index.js` 是单行 `window.CET6_PAPERS=[…]`，59 条元数据；`data/papers/<id>.js` 是单行 `window.CET6_PAPER_MAP["<id>"]={…}`，含完整题面。两边的 `audio` 字段必须同步改，否则首页与卷内显示不一致。

索引条目形如：

```js
{"id":"2025-06-1","date":"2025年6月","set":1,"title":"…","audio":"assets/audio/2025-06-1.m4a",
 "answerCount":55,"totalCount":55,"gradeable":true,"answers":{"1":"C","2":"B",…,"55":"B"}}
```

改完可用 `node tools/build-index.js` 重建索引（该脚本读单套文件生成索引，具体用法见脚本内注释）。

### 4.1 试卷对象顶层字段

| 字段 | 含义 |
| --- | --- |
| `id` | 唯一标识，规则 `年份-月份-套号`，如 `2025-06-1`，全库唯一 |
| `date` | 考次，如 `2025年6月` |
| `set` | 套号（整数 1/2/3） |
| `title` | 完整标题，如 `2025年6月大学英语六级真题（第1套）` |
| `writing` | 写作：`{ prompt: 题干, sample: 参考范文 }` |
| `listening` | 听力：`{ groups: [ { intro, questions: [...] } ] }`，共 7 个分组、25 题 |
| `banked` | 选词填空：`{ passage: 文章, bank: [{letter, word}] x15, questions: [{no, answer, analysis}] x10 }` |
| `matching` | 长篇匹配：`{ paragraphs: [{letter, text}] x14, questions: [{no, statement, answer}] x10 }` |
| `careful` | 仔细阅读：2 个 `{ passage: 文章, questions: [...] }`，每篇 5 题、共 10 题 |
| `translation` | 翻译：`{ prompt: 中文题干, reference: 参考译文 }` |
| `audio` | 音频相对路径，如 `assets/audio/2025-06-1.m4a`；无音频为空字符串 `""`（当前 33 套有、26 套为空，前端据此决定是否渲染播放器） |
| `source` | 数据来源 PDF 文件名，便于溯源 |
| `answerCount` / `totalCount` | 均为 55 |
| `gradeable` | `true`，表示可自动判分 |

### 4.2 题目对象与答案位置

答案**内嵌在每道题的 `answer` 字段**，没有独立的答案表：

- 选择题（听力、仔细阅读）：`{ no, stem, options: [..4项..], answer: "C", analysis: "" }`
- 选词 / 匹配题：`{ no, answer: "J" }`（匹配题另有 `statement`）
- 题号规则：听力 1–25，选词 26–35，匹配 36–45，仔细阅读 46–55，合计 55 题。
- 已用脚本核验：59 套 × 55 题，每题都有 `answer`，无缺失。
- 部分题目的 `analysis`（解析）为空字符串，属正常现状；`answer` 均经过 PDF 原文与联网多源交叉核对，**不允许编造或臆测答案**。

## 五、功能与三种模式

1. **做题模式（practice）**：不限时自由作答，随时交卷看判分与解析，适合日常练习。
2. **模拟模式（exam）**：开始前弹窗配置——
   - 完整模拟：含写作翻译，130 分钟；
   - 仅客观题：默认 70 分钟，可在 10–300 分钟自定义，写作翻译区块自动隐藏。
   - 开始时间与剩余时长持久化，刷新/关闭后继续计时，剩余 10 分钟变红提醒，到点自动交卷。
3. **单项训练（train）**：按听力、选词、匹配、仔细阅读四个题型跨全部试卷聚合，一次练一套；作答只记录选择，点该大题的「显示答案」才统一批改并显示解析（听力每个对话/短文一组，选词、匹配各一组，仔细阅读按两篇各一组），跨套累计正确率，可刷新恢复。

其他已实现特性：阅读类题型桌面端左文右题双栏独立滚动（选词左侧带词库、点文章空格可跳转题目），手机端自动上下堆叠；交卷后生成判分报告（55 道客观题百分制，写作翻译为主观题不计分，需对照范文自评）。

### 路由与本地存储

- Hash 路由：`#/home`（首页）、`#/paper/<id>`（试卷）、`#/train`（训练首页）、`#/train/<part>`（训练答题），监听 `hashchange`，刷新可恢复视图。深链里的试卷 id 或训练题型不存在时，弹提示并退回对应列表页（`openPaper`、`startTrainPart` 里各有一处兜底）。
- localStorage 键：
  - `cet6_app_mode`：当前选择的模式；
  - `cet6_<试卷id>`：该套作答状态（answers、texts、submitted、模拟考试时间等）；
  - `cet6_train_<part>`：单项训练进度（idx、answers、revealed），revealed 记录已点「显示答案」核对过的题，未核对的作答不计入正确率。

### 关键函数地图（index.html 内）

- 首页与模式：`setAppMode`、`renderHome`、`goHome`
- 数据加载：`loadPaper`、`getPaperMeta`、`showLoading`、`hideLoading`、`paperCache`
- 试卷与路由：`openPaper`、`openExamModal`、`confirmExamModal`、`renderAll`、`renderNav`、`jumpPart`
- 渲染各题型：`renderBody`、`renderWriting`、`renderListening`、`mcqQHtml`、`bankedQHtml`、`matchingQHtml`、`renderBanked`、`renderMatching`、`renderCareful`、`renderTranslation`、`bindAudio`
- 作答局部更新：`setAnswer` → `patchAnswered`（`qPatchOf` 按题号找 DOM，`syncBankedMarks` 同步词库与空格），找不到目标节点才回退 `renderSoon` 整卷重渲染
- 存档：`saveState`（立即写）、`saveStateSoon`（写作/翻译输入 400ms 防抖）、`flushState`（切视图、pagehide、beforeunload 时落盘）
- 判分：`submitPaper`、`renderReport`、`resultTag`、`allObjective`、`resetPaper`
- 考试计时：`startExamTimer`、`stopExamTimer`、`fmtClock`
- 单项训练：`enterTrain`、`renderTrainHome`、`startTrainPart`、`renderTrainDoing`、`trainGo`、`trainAnswer`、`revealTrainGroup`、`trainGroupFootHtml`、`trainPartStat`、`trainStats`、`restartTrainPart`、`partQuestions`
- 兼容守卫：`cet6DataReady`、`cet6Guard`、`cet6ShowDataError`

## 六、ES5 兼容与转译（改动代码前必读）

### 背景

线上曾出现手机端「题目不渲染、点击无反应」：原因是用户手机浏览器内核较旧，不支持箭头函数、`const/let`、`includes`、`padStart` 等 ES6 语法，导致整个脚本解析失败（静态 HTML 仍能显示，所以页面框架在、内容空）。

**当前仓库里的 `index.html` 已经是 Babel 转译后的 ES5 产物**，开头内联了手写 polyfill（覆盖 `Array.prototype.find/includes/flatMap`、`String.prototype.includes/startsWith/padStart`、`Object.values`、`Array.from`、`requestAnimationFrame`，仅在浏览器原生缺失时补）。目标兼容：IE11、Chrome 49、Safari 9、iOS 9、Android 4.4、Edge 16、Firefox 52。

### 修改业务逻辑的正确流程

不要直接在 ES5 产物上做大规模改写，容易出错。推荐：

1. 从 git 历史取出转译前的 ES6 版本作为编辑底稿（提交 `d144f32` 中的 `index.html`），或在副本上用现代语法编写。
2. 安装转译工具：`npm install @babel/core @babel/preset-env`。
3. 用 `@babel/core` 的 `transformSync` 转译，参数：
   `presets: [["@babel/preset-env", { targets: { ie:"11", chrome:"49", edge:"16", safari:"9", ios:"9", android:"4.4", firefox:"52" }, modules:false, loose:true, bugfixes:true }]]`
4. 在三个入口保留数据守卫调用（`setAppMode` 开头、`hashchange` 回调开头、init IIFE 开头）：`if(cet6Guard()) return;`
5. 把 polyfill 拼接在转译结果最前面，再替换进 `index.html`。
6. 转译后检查产物中不得残留 `=>`、`const/let` 声明、模板字符串反引号。
7. **数据脚本的版本号**：有三个地方要一起递增——首屏 `<link rel="preload">` 的 `data/papers-index.js?v=YYYYMMDDHHMM`、首屏 `<script>` 的同一地址，以及 `index.html` 里 `loadPaper` 拼的 `PAPER_DIR + id + ".js?v=YYYYMMDDHHMM"`。只改一处会导致预加载不命中或部分用户拿到旧缓存、旧索引配新单卷。同时保留索引 `<script>` 上的 `onerror="window.__CET6_DATA_FAIL=true"`。
8. 数据加载失败时 `cet6ShowDataError` 会在首页显示「题库数据加载失败 + 重新加载」按钮，修改首页结构时注意不要破坏 `#paperList` 容器。
9. 首屏已预加载索引，首页卡片用 `DocumentFragment` 一次挂载；鼠标悬停或触摸试卷卡片会提前加载对应单卷。`loadPaper` 带 15 秒超时，修改后需保留重复请求合并与 `paperCache` 缓存。
10. 做题/模拟模式**作答不再整页重建**：`setAnswer` 只替换被点那道题的 DOM（题号对应的 `#pq-<no>`、`#bq-<no>`、`#mq-<no>`；选词文章里的空格用 `data-slot="<no>"` 标记，因为个别试卷同一号码在文章中出现多次，不能靠 id）。这样听力不会被打断、左右栏与页面滚动位置不会跳。整页 `renderBody` 只在打开试卷、交卷、重置时执行，它仍会先把 `<audio id="audioPlayer">` 摘出、渲染后原位放回。改渲染逻辑时别把作答改回 `renderAll`，也别删掉音频保留逻辑，并保持 `bindAudio` 按实际倍速回填高亮。
11. 写作/翻译输入走 `saveStateSoon`（400ms 防抖），切视图、`pagehide`、`beforeunload` 时 `flushState` 立即补写；`saveState` 会清掉未触发的防抖定时器。若新增其它存储字段，记得走同一套，否则刷新可能丢最后几个字。
12. `jumpPart` 的分区跳转偏移要同时算顶栏与倒计时条（两者都 sticky）；离开试卷（进训练、回首页）会 `stopExamTimer()`，返回时 `renderAll` 依 `examStart` 重新起表。
13. 词库「已选」只按本卷 26–35 的作答统计（`renderBanked` 用 `b.questions` 取值），不要改成全量扫描 `state.answers`，否则听力、匹配、仔细阅读的 A–O 答案会把词库字母误标为已用；`bindAudio(root)` 必须传入当前渲染容器，训练页音频 id 是 `audioPlayerTrain`，避免与试卷页的 `audioPlayer` 重复。写作字数由 `setText` 在输入时同步刷新。

## 七、部署与验证流程

1. 本地改动后先验证，再提交：
   `git add .` → `git commit -m "类型: 中文说明"`（提交类型沿用 fix/feat 等风格）。
2. 推送 main。**不要把 token 写进 remote 配置**；如必须用 Personal Access Token，用一次性 URL 推送：
   `git push https://<用户名>:<token>@github.com/1rc2/6test.git main`，推送后确认 `git remote get-url origin` 仍是不含 token 的干净地址。
3. GitHub Pages 会随 main 推送自动构建（约 1 分钟内）。可用 GitHub API 查构建状态：
   `GET https://api.github.com/repos/1rc2/6test/pages/builds/latest`（请求头带 `Authorization: Bearer <token>`、`Accept: application/vnd.github+json`、`User-Agent`），`status` 为 `built` 即成功。
4. 验证清单：
   - 访问 `https://1rc2.github.io/6test/` 返回 200，含最新版本号；
   - 用无头浏览器以手机视口（390×844）截图，确认试卷列表、模式切换、打开试卷、作答判分正常、控制台无报错。本机 Edge 路径：
     `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`，参数示例：
     `--headless=new --disable-gpu --window-size=390,844 --user-data-dir=<独立临时目录> --virtual-time-budget=12000 --screenshot=<输出.png> <url>`
   - 必要时对比线上文件与本地文件的 SHA256（注意 git 会把 CRLF 规范化为 LF，远程文件比本地小、差值约等于行数，属正常）。

## 八、已知限制

1. **听力音频不是全覆盖**：33 套已上线（`assets/audio/<id>.m4a`），26 套 `audio` 为空，页面上显示「本套听力音频暂缺」。缺的构成：2016 全年 6 套、2017 两考次 6 套（本地源文件两个年份完全同源，无法判定归属，故都不上）、以及各考次未采集到的第 3 套等；`2018-12-1` 源 mp3 尾部损坏（26.9 分钟的声明只解到 21:39），同样置空。补音频时把文件按 `<id>.m4a` 放进 `assets/audio/`，再把索引与单卷的 `audio` 字段填上即可，前端无需改。
2. 音频是 40 kbps 单声道 AAC（24 kHz，`+faststart`），一套约 6–7 MB、全库 238 MB；`preload="none"`，不点播放不消耗流量，但首次播放需要缓冲几秒（手机流量网络更明显）。要再压体积可用 `ffmpeg -vn -ac 1 -ar 24000 -c:a aac -b:a 32k -movflags +faststart`。
2. 写作、翻译无法自动判分，只能对照参考范文/译文自评。
3. 相当一部分题目没有逐题解析（`analysis` 为空）。
4. 数据来自 PDF 提取与 OCR，个别英文文本存在历史 OCR 噪声（空格、标点），已做过多轮清理，如再发现应定点修正并记录来源。
5. **选词填空数据已按原卷重建（2026-12-13）**，涉及 11 套：`2016-12-3`、`2017-06-1`、`2019-06-1`、`2019-12-2`、`2019-12-3`、`2020-09-2`、`2020-12-2`、`2021-06-1`、`2021-06-2`、`2022-09-1`、`2023-06-3`。原来这些问题：正文数字被误标成空格（如 "up to {{30}} kilometers"）、文章缺空格（`2020-09-2` 缺 31、`2021-06-1` 缺 32–34、`2022-09-1` 缺 34–35）、`2021-06-2` 整段混进别的文章、`2019-12-2`/`2019-12-3` 两套答案键互换。现每套均为 26–35 各一次、金额 15 词选 10、答案字母不重复，正文按原卷措辞与分段重排。
   - 答案修正依据：`2019.12六级答案速查.pdf`（两套互换）、`2020年12月英语六级解析第2套.pdf`（27 由 G 改 I，词库 I 由 Amtrak 修为 scale）、原卷 PDF（`2019-12-3` 词库 I 由 Researchers 修为 particles）。
   - **推断项，日后有权威材料需复核**：`2016-12-3`（26/27/28/29 由 F/B/M/H 改为 D/C/A/K）与 `2017-06-1`（30 由 F 改为 H）。这两套原卷答案表本身自相矛盾（同一字母重复使用，违背"一词只用一次"），改后按词库唯一匹配与固定搭配（climatic envelope、learning outcome）成立，但不是照抄官方答案。
   - 前端仍用 `data-slot` 标记空格（不依赖 id），避免将来再次出现同号多处时同步失效。

## 九、APP 打包（Android 原生安装包）

网页版全部保留，另已用 **Capacitor 6** 将同一套网页（含本地数据）打成 Android APK。数据随包内置、无需联网下载，打开即加载，解决手机网页版加载慢的问题。

| 项 | 内容 |
| --- | --- |
| APP 工程目录 | `D:\6test-app\`（注意必须是纯英文路径，AGP 拒绝非 ASCII 项目路径） |
| 框架版本 | Capacitor 6.2.4（要求 Node 18+，故未用需 Node 24 的 Capacitor 7/8） |
| 应用 ID / 名称 | `com.rc2.cet6` / `六级题库` |
| 版本 | versionCode 3，versionName 1.2（1.0 仅数据无音频，1.1 首次内置音频） |
| minSdk / targetSdk / compileSdk | 22（Android 5.1）/ 34 / 34 |
| 权限 | 仅 INTERNET（Capacitor 默认），无其他敏感权限 |
| 内置 Web 资源 | `www\`（index.html、data/papers-index.js、data/papers\*.js、assets/audio\*.m4a），构建时同步到 `android\app\src\main\assets\public` |
| 最终安装包 | `D:\6test-app\六级题库-v1.2.apk`（254,031,366 字节，约 242 MB；v1/v2/v3 签名齐全，证书 SHA-256 `2b9a2e9c…1d40` 与 v1.1 相同，可覆盖升级；内置 33 套音频，离线可听） |
| 下载发布 | v1.1 资产：`https://github.com/1rc2/6test/releases/download/v1.1/cet6-v1.1.apk`；v1.2 上传后为 `https://github.com/1rc2/6test/releases/download/v1.2/cet6-v1.2.apk`（截至本次出包尚未上传，GitHub 单文件 100 MB 限制只作用于 git 仓库文件，Release 资产可到 2 GB） |
| 下载入口 | 导航站 `https://1rc2.github.io/` 的「APP」栏，卡片按钮直接指向上面的资产地址 |
| 旧包 | `D:\6test-app\六级题库-v1.1.apk`（242 MB，已被 v1.2 取代）、`D:\6test-app\六级题库-v1.0.apk`（3.5 MB，全量 papers.js，无音频） |
| 签名密钥库 | `D:\6test-app\release.keystore`，别名 `cet6`，库口令与密钥口令均为 `cet6123456`，有效期 10000 天 |
| 本机 JDK | `D:\android-tools\jdk-17.0.21.1+2`（Temurin 17，便携版；系统默认的 JDK 25 与 AGP 8.2 不匹配，构建时用 JAVA_HOME 指定 17） |
| Android SDK | `C:\Users\82708\AppData\Local\Android\Sdk`（platform android-34、build-tools 34.0.0、platform-tools、cmdline-tools） |

工程要点：

- `android\local.properties` 内 `sdk.dir` 指向上述 SDK；Gradle wrapper 已改为本机已缓存的 `gradle-8.2-bin`（AGP 8.2.1）。
- 全局 `C:\Users\<用户>\.gradle\init.gradle` 配置了阿里云 Maven 镜像加速依赖下载；wrapper 分发包也可换腾讯/阿里镜像。
- 重新出包流程：更新 `www\` 内容后，在工程目录执行 `npx cap sync android`，再到 `android\` 用 JDK17 跑 `.\gradlew.bat assembleRelease`；产物在 `app\build\outputs\apk\release\app-release-unsigned.apk`，然后用 build-tools 下的 `zipalign` 对齐、`apksigner` 用上述 keystore 签名。
- 未做自定义应用图标（当前为 Capacitor 默认图标），可用 `@capacitor/assets` 替换。
- **APK 已与网页版本对齐**：v1.2 内置数据版本号 `202612131700`，含 11 套选词填空重建与答案修正、作答局部渲染、异常路由兜底等改动；`assets\audio\` 自 v1.1 起未变。再出包时先把 `index.html`、`data\`、`assets\audio\` 三份从仓库同步进 `www\`，再 `npx cap sync android`。
- 包体 242 MB 的来源就是 238 MB 音频；已实测 `assets/public` 内 33 个 m4a 全部进包。若以后嫌大，可改「音频不内置、APP 内直接引用 `https://1rc2.github.io/6test/assets/audio/<id>.m4a`」，包体回落 5 MB 以内，代价是听听力需要联网。
- 发布新包：`gh release create` 或 GitHub 网页「Releases → Draft a new release」新建 tag（如 v1.2），把 APK 作为资产上传；再把导航站 `D:\io页面`（远端 `1rc2/1rc2.github.io`）里 `APPS` 数组的 `url`/`ver`/`size` 改掉。**不要把 >100 MB 的 APK 直接 git add 进仓库**，会被 GitHub 拒绝。
- 签名实操注意：apksigner 的 `--ks-pass`/`--key-pass` 若用 `pass:` 直接写口令会被本机安全策略拦下，改成 `file:` 读取；该文件按「一行一个」解析，keystore 与 key 各需一行（两行同口令就重复写两遍），只写一行会报 `end of file reached`。命令行窗口手输口令时若输入法是中文全角，会报 `Password is not ASCII`。
- 本机无可用模拟器/真机调试环境，APK 已通过结构与签名校验，Web 内容与已验证的线上 ES5 版本完全一致；安装后如遇问题按真机报错排查。

## 十、安全注意

- 曾有一个 GitHub Personal Access Token 在对话中明文出现，**建议用户尽快到 GitHub Settings → Developer settings → Tokens 吊销并重新生成**。
- 任何文档、代码、remote URL 中都不要保存新 token；token 只用于一次性请求或推送。
- 不要在回复或日志中输出用户隐私标识（open_id、手机号等）。

## 十一、后续可选任务（按优先级建议）

1. 补全各题 `analysis` 逐题解析，优先最新真题。
2. 补齐剩余 26 套听力音频（需要用户提供 2017 两考次的正确文件、2018-12-1 的完整源文件），按 `<id>.m4a` 放入 `assets/audio/` 后回填 `audio` 字段。
3. 增加错题本 / 收藏题 / 薄弱题型统计（数据已具备，可基于现有 localStorage 体系扩展）。
4. 新增试卷搜索、按题型/年份筛选、答题卡快速跳转等效率功能。
5. 加入 PWA 离线缓存（注意缓存策略要放过 238 MB 音频，别整库预缓存）。
6. APP 侧：替换自定义应用图标与启动画面、升级版本号出更新包、评估应用商店上架、决定音频是内置还是按需下载。
7. 后续新真题发布后，往 `data/papers/` 加单套文件并重建索引、递增两处版本号即可，首页会自动生成卡片；APP 需重新 sync 出包。

## 十二、给 Trae 的工作约定

- 数据真实优先：答案必须有 PDF 或可靠网络来源，多源交叉验证，**禁止编造**；无法确认就明确标注并向用户说明。
- 改动前先备份或保证可经 git 回滚；只改与任务相关的文件，不要动 `D:\io页面` 等无关项目。
- 保持 ES5 兼容输出，改完按第七节做 390 宽手机视口验证并检查控制台。
- 提交信息用中文、写明类型与内容；推送后清理任何 token 痕迹。
- 每次任务结束时，如进度有变化，同步更新本文档「一句话现状」与相关章节。
