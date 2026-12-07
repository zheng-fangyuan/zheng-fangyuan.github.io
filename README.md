# 郑芳源 · Fangyuan Zheng 学术主页

整理日期：2026-12-06。当前版本采用横向 B 款 Logo：左侧菱形、右侧粉圆，交叠透明留白。

这是无需 npm、数据库或编译的静态网站。HTML、CSS、JavaScript 和全部当前图片已独立保存，方便修改与发布。

## 本地查看

回到外层文件夹，双击 `本地预览.command`。脚本使用 Python 3，只在本机启动预览服务并自动打开浏览器；关闭终端或按 Control+C 即停止。图片和论文可以离线使用，ORCID、Google Scholar、小红书和期刊链接仍需联网。

也可以在本目录的终端运行：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

然后访问 http://127.0.0.1:8000 。建议用此方式查看，直接双击 index.html 时浏览器可能限制小猫的 canvas 图片读取。

## 上传 GitHub 并发布网页

1. 在 GitHub 创建仓库。个人根站点可用 `你的用户名.github.io`；普通仓库名也可以。
2. 上传本 `website` 目录内的全部文件与子目录，让 `index.html` 位于仓库根目录。不要把外层备份目录或 ZIP 当作网页入口。
3. 仓库 Settings → Pages → Build and deployment，Source 选择 Deploy from a branch，Branch 选择 `main`，Folder 选择 `/ (root)`，保存。
4. 等部署完成后，在 Pages 页面打开 Visit site。未执行这一步之前，文件仍只是本地备份或仓库文件。

GitHub Free 的 Pages 通常使用公开仓库。个人站点网址形如 `https://用户名.github.io/`，普通项目站点形如 `https://用户名.github.io/仓库名/`；本网站全部本地资源使用相对路径，两种方式均适用。

## 以后修改哪里

- `index.html`：个人介绍、中英文内容、教育经历、论文、项目、荣誉、联系方式，以及研究图的 HTML/SVG。
- `assets/css/style.css`：排版、字号、颜色、导航毛玻璃与响应式布局。
- `assets/js/main.js`：中英文切换、导航深浅适配、姓名动效、粒子、小猫和研究图交互。
- `assets/images/`：22 个当前使用的图片文件；保持文件名即可直接替换图片。
- `assets/fangyuan-logo.svg`：独立可编辑 B 款 Logo。修改它后还需同步 index.html 导航中的内联 SVG。
- `papers/`：当前 5 个 PDF。若删去其中某份，应同步删除对应下载链接。

## 发布网页与开源代码

公开网页、公开仓库、授予开源许可是不同的选择。目前没有自动为项目添加 MIT 等许可证，也没有授权他人复用你的照片、作品和论文。若决定开源，可另选代码许可证，并在授权范围中排除个人素材和第三方素材；详见 NOTICE.md。

说明来源：
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository
