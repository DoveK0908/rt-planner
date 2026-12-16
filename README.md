# WH40K Rogue Trader 角色规划器 · 本地版

上游站点：<https://rt-planner.pages.dev/>（本目录是它的离线镜像，约 34MB）

断网也能用。**预设队友的加点已经解锁**：预设数值仍然保留，但可以随意改动。

安装位置：`D:\DSH\RT-Planner-Local\`。桌面快捷方式 `RT Planner` 指向这里的 `start.bat`，整个目录可以随意搬走，搬完改一下快捷方式的「目标」即可。

---

## 怎么运行

1. 双击桌面的 **`RT Planner`** 快捷方式，或本目录里的 **`start.bat`**
2. 浏览器会自动打开 <http://127.0.0.1:8123/>
3. 用完想关服务器：关掉那个最小化的 `RT Planner Server` 窗口，或双击 **`stop.bat`**

需要 Node.js 或 Python 二者之一（本机两个都有）。`start.bat` 会优先用 `node server.js`，找不到 Node 就退回到 `py -3 -m http.server`，再退到 `python -m http.server`。端口上已经有服务器在跑时，它只会打开页面，不会重复启动。

> 直接双击 `index.html` 是不行的：页面启动时会去 `/localization/facts/*.json` 取本地化文本，`file://` 协议下会被浏览器拦住，必须走本地 HTTP。

---

## 改了什么

对 `_app/immutable/nodes/2.CAdulc1G.js` 做了 6 处解锁（原文件备份在 `_backup/2.CAdulc1G.js.orig`）：

| 原判定 | 改成 | 效果 |
| --- | --- | --- |
| `Pe.disabled = prebuild != null` | `!1` | 等级加点条目可点 |
| `vt.disabled = prebuild != null` | `!1` | 属性 `–` 可点 |
| `At.disabled = prebuild != null` | `!1` | 属性 `+` 可点 |
| `Le.disabled = prebuild != null` | `!1` | 起源路径按钮可点 |
| `m.disabled = prebuild?.minLevel >= choice.level` | `!1` | 超过预设等级的天赋/技能/属性条目可点 |
| `Y.disabled = !FirstCareerPath \|\| prebuild?.minLevel >= 16` | `!FirstCareerPath` | 第二职业路径（Archetype）在预设下也能换 |

预设本身的数据没有删：`prebuild.bonusFacts` 还在起作用，所以队友的固有天赋加值不会丢，只是界面不再锁死。

另外把首次运行的默认界面语言设成中文（`index.html` 里写一段小脚本，只在 localStorage 里还没有 `lang` 时写入 `cn`；之后用顶部的语言按钮随时切换）。

再加了一处只读增强：早期版本里「英勇冲锋 / Endure / 无畏突破」这类固定特性是硬编码成 disabled 的按钮，点了没反应，而站点自带的说明数据其实是有内容的（`localization/facts/description/<locale>.json` 里这些条目都有几百字）。现在同目录多了个 `feature-desc.js`，它复用站点自己的语言数据，把这些固定特性行变成可点、弹窗显示说明；原有加点/选择逻辑一点没动，也不联网。

## 模组内容开关（可选）

页面右下角有一个「模组内容」浮动面板（可折叠），为四个有新内容的已装模组提供独立开关，**默认全部关闭**（关闭时规划器与原版完全一致）：

| 开关 | 对应模组 | 新增内容 |
| --- | --- | --- |
| 新家园世界 | `HomeworldsOfTheExpanse` | 8 个新起源故乡（农业世界、文明世界、蛮荒世界、边境世界、判罪世界、愉悦世界、神殿世界、腐化世界）及 40 个相关天赋 |
| 灵能者扩展 | `PsykersOfTheExpanse` | 6 个新灵能学派、3 个合法灵能职业（御电术士、念动者、虚空霜行者）、升格特性与相关天赋/能力 |
| 生物系扩展 | `MS_BiomancyPlus` | 生物系灵能者的新能力（生物闪电）与天赋（细胞掌控、突触加速，需满足各自属性/前置天赋条件） |
| 出身扩展 | `OriginsOfTheExpanse` | 3 个新出身：Pariah、Augmenticist（Augmentist Unchained），以及玩家可选的非法灵能者（Unsanctioned Psyker）；包含各自专属的胜利时刻/至暗时刻选项、技能与天赋等。非法灵能者同时开放 5 个基础灵能职业；与「灵能者扩展」同开时再追加 6 个模组新增的灵能选项 |

- 开关状态存在浏览器 `localStorage`（键 `rtplanner.mods.v1`），只认 `true`；切换时会先把当前构筑同步存入 `sessionStorage` 再刷新页面，所以正在编辑的构筑不会丢失。
- 关闭某个模组时，该模组相关的已选内容会被自动移除，其余选择（包括其他模组的内容）保留。
- 构筑码兼容：只使用原版选择时仍输出原来的版本 3，旧构筑码在模组开启或关闭时都能原样解码；选中模组新增 fact，或从模组追加到基础 fact 的选项组里选取（例如「出身扩展」加入玩家起源列表的非法灵能者及其灵能职业）时输出扩展版本 4。关闭模组后，模组相关选择会被移除，重新编码回到版本 3。
- 模组数据（fact 增量、扩展字典、8 种语言的名称与描述）由 `mods-data.js` 承载，随页面一起加载；`mods-runtime.js` 只把已启用模组的内容合并进规划器，基础本地化文件未被改写。图标方面，模组新增 fact 没有对应的上游图标文件，沿用规划器原本的「缺失则隐藏图标」降级。
- 新出身里简单字面值的 `AddContextStatBonus`（如 Pariah 的敏捷/智力 +5、来自出身时刻的技能加值）会作为静态加成进入规划器，与上游规划器对原版出身的算法一致；带条件 getter 的加成不计入。仅用于视觉表现的内部占位 fact（无名称/描述/选项）已从模组数据中剔除，不显示为空白按钮。
- `OriginsOfTheExpanse` 自带的 `zhCN.json` 内容实际是英文，因此中文界面下该模组新增条目按英文显示，没有另做翻译；其余语言使用模组自带文本，缺失时回退英文。
- 重新生成数据：`node _modlab/build_mods.js`（需本机仍装有这四个模组；模板与统计见 `_modlab/build_report.txt`）。`_modlab/` 里的测试与抓取脚本只是临时工具，不影响运行，可以整体删除。

---

## 几点须知

- **加点上限还是原版规则**：总共 6 次（每次 +5）、单项最多 2 次。预设队友正好用满 6 次，所以载入后显示「可用点数: 0」；点 `–` 退回一点，`+` 就能重新分配。想突破这个上限，说一声，把常量改掉即可。
- 界面上 Charge / Endure / Daring Breach 这类灰掉的条目不是「锁住」，是职业路径自动授予的固定特性，本来就不该选；现在点一下能弹出它们的完整说明（由 `feature-desc.js` 提供的只读弹窗，不影响原有逻辑）。
- 存档存在浏览器 localStorage 里，换浏览器/清缓存就没了。用 `Copy build code` 导出文本更保险。
- 本地镜像是抓取时的快照，上游更新后不会自动同步。
- 图标与背景是额外抓取的（`icons/` 1177 个、`backgrounds/` 2 张），上游本来就缺的那批仍会显示空白小方块。

---

## 目录结构

```
start.bat / stop.bat        启动 / 停止本地服务器（纯 ASCII，CRLF）
server.js                   零依赖静态服务器，node server.js [port]，默认 8123
index.html                  入口（含默认语言 cn 的小脚本）
mods-data.js                模组内容数据（build_mods.js 生成）
mods-runtime.js             模组开关面板、数据/本地化过滤与构筑码扩展
_modlab/                    模组数据生成脚本、测试脚本与临时工具（可删除）
__data.json                 角色与预设数据
_app/immutable/             前端 JS/CSS
localization/facts/         8 种语言的技能/天赋文本
icons/ backgrounds/         抓取补齐的图片资源
_backup/                    原始未改动文件（含 _backup/rtmods/ 下本次追加开关前的 index.html 与 2.CAdulc1G.js）
```

---

## 手机上用（GitHub Pages）

线上版：<https://dovek0908.github.io/rt-planner/>

仓库：<https://github.com/DoveK0908/rt-planner>（公开，`main` 分支即站点根目录）

手机浏览器直接打开上面那条链接就能用，不必装任何东西。存档存在浏览器 `localStorage` 里，**手机和电脑各存各的**，互不同步；想跨设备搬档案，用页面上的 **Copy build code** / **Load Code** 复制粘贴一段配置即可。

为了能放在 `/<仓库名>/` 这种子路径下运行，另外改了三处绝对路径（原文件备份在 `_backup/ghpages/`）：

| 文件 | 原 | 改 |
| --- | --- | --- |
| `_app/immutable/nodes/0.cFHp6BUV.js` | `fetch(\`/localization/facts/...\`)` | `fetch(\`localization/facts/...\`)` |
| `_app/immutable/nodes/2.CAdulc1G.js` | 同上 | 同上 |
| `index.html` | 同上 + `src="/nexus-logo.svg"` | 同上 + `./nexus-logo.svg` |
| `_app/immutable/nodes/2.CAdulc1G.js` | `src=\`/icons/...\``（4 处）、`src=\`/backgrounds/...\``（2 处） | 去掉开头的 `/`，图标与背景图才在子路径下加载 |

仓库根目录还放了 `.nojekyll`——没有它，GitHub Pages 的 Jekyll 会吃掉 `_app/` 这种下划线开头的目录，页面直接白屏。改完这些，根路径（本地 `127.0.0.1:8123`）和子路径（Pages）都能跑。

## 目录里有什么

```
index.html            单页入口
__data.json           角色/职业/天赋数据（devalue 扁平数组）
_app/immutable/       SvelteKit 前端代码（打过补丁）
icons/                1217 张图标（天赋、装备、职业）
backgrounds/          attribute_background.png / skill_background.png
localization/facts/   8 种语言的名称与描述文本
server.js             零依赖静态服务器
start.bat / stop.bat  本地启动 / 停止（英文名，双击即用）
_backup/              被改文件的原始副本
```
