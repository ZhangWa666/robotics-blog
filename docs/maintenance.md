# 网站日常维护手册

网站使用 Markdown 文件维护，没有网页管理后台。推荐用 Visual Studio Code 打开整个“技术博客”文件夹，日常写作不需要修改 HTML、CSS 或主题。

## 想改什么，就找哪个文件

| 内容 | 文件 |
|---|---|
| 网站名称、署名、首页简介、导航名称 | `hugo.toml` |
| 关于我、个人介绍和公开链接 | `content/about.md` |
| 文章标题、摘要、日期、标签、正文 | `content/posts/文章英文短名/index.md` |
| 插图、GIF、视频和源码 | 该篇目录与其中的 `code` 子目录 |
| 专题名称、顺序、简介 | `data/topics.json`，与 `content/topics` 页面保持对应 |
| 首页大标题和预览卡片文案 | `layouts/home.html`，涉及模板时可交给助手修改 |
| 配色、字号、间距和布局 | `assets/css/extended/journal.css` |

编辑已发布文章时，保留原目录名和 slug，可以避免链接失效。

## 新增学习记录

1. 在 `content/posts` 新建英文短名目录，例如 `mujoco-joint-control`。
2. 将 `archetypes/posts.md` 复制到该目录，命名为 `index.md`。
3. 未准备公开时，在根目录 `.gitignore` 加一行 `/content/posts/mujoco-joint-control/`；导入脚本创建草稿时会自动添加。
4. 修改标题、日期、摘要、分类、类型、标签，正文写学习目标、环境、原理、代码、运行结果和问题。
5. 双击 `preview-drafts.cmd`，访问 http://localhost:1314/ 校对。
6. 准备公开时改成 `draft: false`，并移除该篇对应的 `.gitignore` 行，然后提交、推送。

复制模板后，须将 title、date、slug 中的模板表达式替换为实际标题、发布日期和英文短名。文章日期不能晚于当前时间。技术分类从“机械臂、Stewart 平台、具身智能、机器视觉、机器学习、规划与避障、控制算法、软件与工具”中选一个；记录类型选择“学习笔记、代码实践、排障记录、软件教程”，标签填工具或语言。

## 当前 MuJoCo 草稿

- `content/posts/mujoco-01/index.md`：首课原文、12 个图示、2 个 Python 片段。
- `content/posts/mujoco-course-index/index.md`：课程目录。

两篇仍待校对，代码没有重新运行验证；当前已排除源码上传。可先发布现有示例站点，再逐篇整理自己的笔记。

## 插入图片、GIF、视频和源码

把媒体放在与 `index.md` 相同的目录，正文写：

图片：

```markdown
![模型与坐标系说明](screenshot.png)
```

GIF：

```text
{{< media src="motion.gif" alt="单关节运动过程" caption="给定输入后的运动" >}}
```

视频（推荐常见 H.264 编码 MP4）：

```text
{{< media src="process.mp4" type="video" alt="运行记录" caption="仿真运行过程" >}}
```

源码放在该篇目录的 `code/main.py`，正文写：

```text
{{< source file="code/main.py" lang="python" >}}
```

网页会生成高亮代码、复制和下载入口。文件名及大小写要一致。更多模板和公式用法见 [写作指南](writing.md)。

## Obsidian 的后续使用

继续在 `D:\obsidian\笔记` 学习和保存原始过程，选取适合公开的内容整理成本站文章。

当前是选择性导入，**不是自动同步**。修改 Obsidian 不会自动更新网站，导入脚本也不会覆盖已有文章。首次导入见 [导入说明](obsidian-import.md)。以后可以直接编辑网站的 `index.md`，或将源笔记位置和对应文章告诉助手，整理差异后再发布。

## 固定发布流程

修改 → 本地预览 → 检查文章与附件 → GitHub Desktop Commit → Push origin → 等待 Actions 成功。

GitHub Desktop 的 History 可查看历次修改与还原入口。公开仓库的历史提交可能仍保留旧内容，因此原始草稿应在首次上传前排除。已发布内容要明确区分参考结论与自己的运行结果。
