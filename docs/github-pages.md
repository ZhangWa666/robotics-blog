# 第一次发布：GitHub Desktop + GitHub Pages

当前网站仍在本机，尚未发布到公网。自动构建与部署文件已配置好；不需要购买服务器或域名。

## 1. 安装并登录

安装 [GitHub Desktop Windows 版](https://desktop.github.com/download/)，登录自己的 GitHub 账号；没有账号时先注册。

## 2. 添加本地项目并提交

打开 **File → Add local repository → Choose**，选择：

```text
C:\Users\73857\Documents\ChatGPT\技术博客
```

点击 **Add repository**。这里已有 Git 仓库，不用新建项目或创建另一个文件夹。

在 **Changes** 查看文件，左下角 **Summary** 填“首次发布机器人算法博客”，点击 **Commit to master**（若显示 main，以实际分支为准）。如果提示配置提交姓名和邮箱，选择希望公开关联提交的身份，可使用 GitHub 提供的 noreply 邮箱。

## 3. 上传并创建远程仓库

点击顶部 **Publish repository**：

- **Name** 填 `robotics-blog`；若自己已有同名仓库，换一个名称。
- **Description** 可填“娃仔的机器人算法与学习记录”。
- **Account** 选择自己；**Organization** 选择 None。
- 使用 GitHub Free 时，取消勾选 **Keep this code private**，以公开仓库使用 Pages。
- 点击 **Publish Repository**。

这会创建仓库并上传提交，不需要提前在网页上创建空仓库。

两篇未校对的 MuJoCo 草稿目录已加入 `.gitignore`，不会随本次源码上传。Obsidian 原始库不在此仓库中，`.tools`、生成站点和导入报告也已排除。

注意：`draft: true` 只阻止生成网页，不能阻止源文件进入公开仓库。新的未整理草稿也应先排除整个目录；选择性导入脚本现在会自动添加忽略规则。

## 4. 开启 Pages

在 Desktop 选择 **Repository → View on GitHub**，网页进入：

**Settings → Pages → Build and deployment → Source → GitHub Actions**

已有部署工作流，不需要再新建模板文件。

## 5. 运行第一次部署

仓库 **Actions → Build and deploy blog → Run workflow**，选择当前 master/main 分支并运行；如果提示启用工作流，先按提示启用。

第一次上传可能发生在 Pages 开启之前而失败；完成上一步后重新运行即可。后续推送会自动触发。

等待 build、deploy 都显示绿色，进入 **Settings → Pages → Visit site**。以这里给出的正式网址为准，通常为：

```text
https://你的GitHub用户名.github.io/robotics-blog/
```

若失败，打开第一个红色步骤查看原因，可以将报错交给助手定位。

## 6. 保存正式网址

将根目录 `hugo.toml` 的 `baseURL` 改成实际网址，保留末尾 `/`；在 Desktop 再提交并点击 **Push origin**。线上工作流也会自动检测 Pages 地址。

打开正式网址检查首页、文章、搜索、图片和视频，再用手机访问。localhost 只供本地预览，不是公开网址。

## 以后每次更新

修改内容 → 双击 `start-blog.cmd` 并打开 http://localhost:1313/ → Desktop 查看差异 → 填摘要并 Commit → **Push origin** → 等待 Actions 成功。

草稿预览双击 `preview-drafts.cmd`，打开 http://localhost:1314/；预览命令窗口保持运行。Commit 保存本地历史，Push 才是上传。只保存文件、只修改 Obsidian 或只 Commit 都不会更新线上网站。

具体改哪些文件见 [日常维护手册](maintenance.md)。当前还没有远程仓库或线上部署结果。

参考：[GitHub Desktop 发布已有项目](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop)、[GitHub Pages 发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
