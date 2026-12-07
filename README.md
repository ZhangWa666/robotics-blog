# 娃仔的机器人算法札记

已按 V2“学习记录型博客”设计实现本地站点。Hugo Extended + PaperMod，橙色强调、细网格背景，覆盖八类技术专题和多种学习记录。当前未公开部署。

## 打开网站

- 双击 **start-blog.cmd**，访问 http://localhost:1313/ ：正常网站，不显示草稿。
- 双击 **preview-drafts.cmd**，访问 http://localhost:1314/ ：本地草稿预览，顶部有明显提示条。
- 首批已导入 MuJoCo 第01课和第01至37课目录，都是草稿；第01课附 12 个图示与 2 个 Python 片段。原始 Obsidian 文件未修改。
- 保持预览窗口开启，Ctrl+C 停止。若端口已由本站使用，直接访问即可，不必重复启动。

## 你需要准备什么

见 [站主准备清单](docs/owner-checklist.md)。目前最重要的是校对 MuJoCo 第01课草稿：哪些是课程材料，哪些是你的实际运行、问题与解决过程。头像、简介和 GitHub 可以后补。

## 网站内容

导航：首页、学习笔记、代码实践、软件教程、专题、关于我。搜索与归档保留。

专题：机械臂、Stewart 平台、具身智能、机器视觉、机器学习、规划与避障、控制算法、软件与工具。暂无内容的专题显示整理中，不填充虚构文章。

记录类型由 `recordType` 指定：学习笔记、代码实践、排障记录、软件教程、原理推导、项目复盘。`categories` 是技术专题，`tags` 是软件和算法关键词，三者独立。

支持行内/块公式、源码高亮与复制、附件下载、图片大图查看、GIF 原格式和视频播放。已移除实验室和在线算法工作台。建站示例均有“示例”标记，不作为个人项目经历。

## 写作与导入

- [写作与媒体指南](docs/writing.md)：新文章、图片、GIF、视频和源码用法。
- [Obsidian 导入说明](docs/obsidian-import.md)：默认只检查，指定写入后创建草稿，绝不覆盖原笔记或已有文章。
- [V2 实现说明](docs/design.md)：设计与内容结构。

没有自动双向同步，也没有浏览器后台编辑器。原始笔记继续在 Obsidian 中维护，博客使用经过整理的发布版本。

## 常用命令（项目根目录 PowerShell）

```powershell
npm run preview
```

`npm` 是 Node Package Manager；`run` 执行 `package.json` 中的脚本，`preview` 是本地预览脚本。内部调用 Hugo 的 `server` 子命令；`--bind 127.0.0.1` 仅监听本机，`--port 1313` 指定端口，`--destination .tools/preview` 指定预览输出目录，`--disableFastRender` 保证新增内容能完整重建。预期：在浏览器访问本地地址。

其他项目脚本同样使用 `npm run 名称`（`npm test` 是测试脚本简写），均无额外参数：

| 脚本 | 作用与预期结果 |
|---|---|
| setup | 下载固定版本 Hugo Extended 并核验官方 SHA-256 校验值 |
| preview:drafts | 包含草稿的本地预览；额外使用 `--buildDrafts` 收录草稿、`--environment drafts` 显示提示条、`--port 1314` 与正常站点区分 |
| experiment | 重新生成建站数值示例的结果与 SVG 图表 |
| package:lab | 历史脚本名，现仅打包离线源码到 downloads，不创建实验室页面 |
| test | 运行数值与导入器测试 |
| build | 构建 public 目录；`--minify` 压缩输出，`--cleanDestinationDir` 清理过期产物 |
| check:site | 检查页面、链接、媒体、附件、公式、草稿隔离与实验室移除 |

SHA 为 Secure Hash Algorithm；SVG 为 Scalable Vector Graphics。开发工具放在 `.tools`，生成目录和导入检查报告都不加入版本库。

## 更换电脑与以后上线

需要 Node.js 22+、Git、Hugo Extended 0.171.1。主题作为 Git 子模块固定版本；新电脑使用 Git 工具拉取子模块后执行 setup。项目无 npm 生产依赖。

GitHub Pages 的配置已保留，见 [部署入门](docs/github-pages.md)。当前不需要购买域名或服务器。MathJax 公式脚本需要网络，其他页面、搜索和本站媒体从站点本身加载。

首次发布按 [图形界面发布步骤](docs/github-pages.md) 操作；新增文章、修改资料、插入媒体和更新 Obsidian 内容见 [日常维护手册](docs/maintenance.md)。

## 修改个人资料

`hugo.toml` 中的 author 已设为“娃仔”，站名和介绍可继续修改。`content/about.md` 为关于页。头像与联系方式尚未填入，不创建虚假链接。

已生成的设计 PNG 位于 `design/concepts`；本站没有把包含文字的设计图当成网页截图直接嵌入，而是用 HTML、CSS 与实际资源实现。
