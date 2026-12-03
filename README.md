# 给她的一份生日礼物网页

手机优先的生日礼物单页：封面 → 在一起的天数 → 时间轴 → 美好瞬间轮播 → 打字机情书 → 生日快乐结尾。
纯静态、零依赖、不引用任何外部字体/CDN，整站约 111KB，弱网也能开。

仓库已经按 **GitHub Pages 自动部署** 配置好了（含 GitHub Actions），推到 GitHub 就会自动上线。

---

## 一、长什么样

| 模块 | 内容 |
| --- | --- |
| 封面 | 她的名字 +「轻触开启」，点击后飘爱心、开始放背景音乐 |
| 首页 | 在一起的第 N 天（自动计算）+ 此刻时间 + 每 9 秒轮换的小句子 |
| 时间轴 | 一条竖线 + 4 段回忆（内容可自由改） |
| 美好瞬间 | 横向轮播：定时自动切换，左右是虚化的前后张，点中间图片放大；手机可左右滑动 |
| 情书 | 滚动到位置后一个字一个字打出来 |
| 小游戏 | 记忆配对：每翻一张都有一句鼓励，全部配对成功后解锁一段奖励文字 |
| 结尾 | 生日快乐 + 愿望 + 点一下爱心撒一片心 |
| 附加 | 可选密码锁、可「添加到主屏幕」当 App 打开、支持系统「减少动态效果」 |

---

## 二、文件结构

```
Birthday-Gift/
├─ index.html                  页面骨架（一般不用动）
├─ manifest.webmanifest        「添加到主屏幕」用
├─ robots.txt                  禁止搜索引擎收录（隐私向）
├─ .nojekyll                   防止 GitHub Pages 走 Jekyll 处理
├─ .github/workflows/pages.yml GitHub Actions：推送后自动部署 Pages
├─ assets/
│  ├─ css/style.css            样式（改主题色看开头 :root）
│  ├─ js/config.js             ★ 所有文案/日期/照片/音乐都在这里改
│  ├─ js/app.js                交互逻辑（一般不用动）
│  ├─ img/
│  │  ├─ favicon.svg / icon-*.png / apple-touch-icon.png
│  │  └─ photos/               放你们的照片
│  └─ music/                   放背景音乐（可选）
└─ README.md
```

---

## 三、本地预览

方式一（最简单）：直接双击 `index.html`。

方式二（更接近线上）：

```bash
# 在 Birthday-Gift 目录下
python -m http.server 8000
# 手机连同一个 WiFi，访问 http://电脑局域网IP:8000
```

> 手机上真要测试，用局域网方式更准（`file://` 对音频、字体有限制）。

---

## 四、只改 `assets/js/config.js` 就够了

| 字段 | 作用 |
| --- | --- |
| `name` | 她的名字，出现在封面和结尾 |
| `since` | 在一起的日子，`YYYY-MM-DD`，用来算天数 |
| `birthday` | 她的生日，`YYYY-MM-DD`（页面目前不展示生日相关内容，仅留档备用） |
| `coverSub` / `enterText` / `coverHint` | 封面三行文案 |
| `lines` | 首页每 9 秒轮换的句子，可多可少 |
| `gate` | 密码锁，`enabled: false` 关掉；`answer` 只比对数字 |
| `music` | 背景音乐路径；留空用内置音乐盒 |
| `timeline` | 时间轴，数组，每项 `{date, title, text}` |
| `photos` | 轮播照片，数组，每项 `{src, caption}`；caption 可留空 |
| `moments` | 轮播文案：`title` 标题、`lines` 两行文字、`interval` 自动切换间隔（毫秒） |
| `letter` | 情书段落，数组，会逐字打出 |
| `letterSign` | 情书落款 |
| `game` | 小游戏：图案、每翻一张的鼓励语、配对成功语、通关奖励文字；`enabled: false` 可整个关掉 |
| `wishes` | 结尾的愿望段落 |
| `signature` / `footer` | 结尾落款和页脚 |

改完保存、刷新即可，不需要构建。

---

## 五、换照片（重点）

「美好瞬间」是一组横向轮播：中间一张大图、左右两张是虚化的前后张，每隔几秒自动切下一张，点中间那张可以放大。

1. 先把照片压小：**长边 1200px 左右、JPEG 质量 80 或 WebP，单张 150~300KB**。
   手机原图动辄 5MB，直接放上去会让她等很久。
2. 拷进 `assets/img/photos/`，文件名用英文或数字，例如 `1.jpg`、`us-02.webp`。
3. 在 `config.js` 里填（`caption` 可留空，留空就只在放大时显示图片、不显示文字）：

```js
photos: [
  { src: "assets/img/photos/1.jpg", caption: "" },
  { src: "assets/img/photos/2.jpg", caption: "" }
]
```

- 照片数量不限：**1 张就不轮播，2 张以上自动轮换**，建议 4~9 张。
- 自动切换间隔在 `moments.interval`（毫秒，默认 4200）；手机可以左右滑动切换，鼠标悬停会暂停。
- 不填 `src` 会显示「照片待替换」的占位图，方便先看轮播效果。
- 轮播上方那两行文字在 `moments.lines` 里改。

---

## 六、换音乐

- **什么都不配** = 内置音乐盒（浏览器实时合成的轻音乐，无版权问题、不占体积）。
- 想用你们自己的歌：把 mp3 放到 `assets/music/bgm.mp3`，然后：

```js
music: "assets/music/bgm.mp3"
```

建议 30~60 秒、可循环的片段，128kbps，**控制在 3MB 以内**。个人自用没问题；如果链接会公开转发，注意版权。

> iOS 和微信内置浏览器都不允许网页自动出声，所以页面用封面上的「轻触开启」按钮来触发播放——这是有意设计的，不是 bug。

---

## 七、部署到 GitHub Pages（推荐路线）

### ⚠️ 先说两个必须知道的限制

1. **免费账号的 GitHub Pages 只能给 public（公开）仓库用。** 仓库里的情书、照片、链接都是公开的——虽然已经加了 `robots.txt` + `noindex` 让搜索引擎不收录，但链接一旦被转发，任何人都能看。
2. **`*.github.io` 域名在中国大陆访问不稳定**（经常打不开或很慢）。她大概率在国内，所以**强烈建议绑一个自己的域名**（见 7.3）。GitHub 服务器在境外，绑自定义域名**不需要 ICP 备案**。

如果这两点你都不能接受，看第八章的私有仓库方案。

### 7.1 把代码推到 GitHub

我已经在本地 `git init` 并提交了第一个版本，你只需要建仓库、加 remote、push。

**方式 A：命令行（推荐）**

1. 打开 <https://github.com/new>，新建仓库，名字随意（例如 `birthday-gift`），选 **Public**，不要勾选任何初始化文件。
2. 在 PowerShell 里执行（把用户名、仓库名换成你自己的）：

```powershell
cd "C:\Users\WXQ\Desktop\project\Birthday-Gift"
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

> 如果提示 remote 已存在：`git remote set-url origin https://github.com/<你的用户名>/<仓库名>.git`
> push 时会弹 GitHub 登录窗口，按提示登录即可。

**方式 B：网页上传（不想碰命令行）**

- 新仓库页面 → *Add file* → *Upload files* → 把 `index.html`、`manifest.webmanifest`、`robots.txt`、`assets` 文件夹、`.github` 文件夹拖进去（保持目录结构，`index.html` 在根目录）→ *Commit changes*。
- 注意网页上传默认可能看不到 `.github` 这类隐藏文件，需要手动创建 `pages.yml`；不熟悉的话建议用方式 A。

### 7.2 打开 Pages

1. 仓库 **Settings → Pages**。
2. **Source** 选 **GitHub Actions**（仓库里的 `.github/workflows/pages.yml` 会在每次 push 后自动部署）。
3. 推到 `main` 后，去 **Actions** 标签页能看到 *Deploy to GitHub Pages* 在跑，1~2 分钟完成。
4. 链接格式：`https://<你的用户名>.github.io/<仓库名>/`

- 如果 Actions 第一次跑失败，通常是 Pages 的 Source 还没切到 *GitHub Actions*，切好之后在 Actions 页面点 **Re-run** 即可。
- 不想用 Actions 也可以：Source 选 **Deploy from a branch** → 分支 `main`、目录 `/ (root)` → Save，一两分钟后同样可用。

> 项目页地址会带一层仓库名（`/birthday-gift/`），页面里所有资源都是相对路径，不用改任何东西。

### 7.3 想让国内稳定打开：绑自定义域名（强烈建议）

1. 买一个域名（腾讯云 / 阿里云 / DNSPod 都行，`.top`、`.xyz` 首年通常几十块），完成**域名实名**（注意：这跟 ICP 备案是两件事，绑 GitHub Pages 不需要备案）。
2. 仓库 **Settings → Pages → Custom domain** 填 `gift.你的域名.com` → Save。
3. 去域名 DNS 服务商加一条 **CNAME**：主机记录 `gift`，记录值 `<你的用户名>.github.io`。
4. 回 Pages 页面勾选 **Enforce HTTPS**（证书自动签发，等几分钟生效）。
5. 最终链接：`https://gift.你的域名.com/` —— 这个地址再转成二维码发给她。

> 走了自定义域名后，国内访问一般能打开，速度取决于运营商网络，偶尔会慢。想更稳可以再挂 Cloudflare（免费）做一层 CDN。

### 7.4 以后改了内容怎么更新

```powershell
cd "C:\Users\WXQ\Desktop\project\Birthday-Gift"
git add .
git commit -m "更新照片和文案"
git push
```

推送后 Actions 自动重新部署（约 1 分钟）。手机上如果还是旧版：下拉刷新、关掉重开，或链接后加 `?v=2`。

### 7.5 隐私说明（重要）

- 公开仓库 = 内容公开：照片、情书、日期都能被看到，`robots.txt` 只能让正规搜索引擎不收录，挡不住人。
- 页面里的密码锁（`config.js` 的 `gate`）只是防「随手点开」，纯前端实现，看源码能绕过去。
- 真想私密：用**私有仓库** + 第八章的 EdgeOne Pages（支持私有仓库导入），或者不上公网、只当面/局域网展示。

---

## 八、备选：私有仓库 + EdgeOne Pages

如果你更在意「内容不公开」，可以把仓库设为私有，用 EdgeOne Pages 从 Git 导入（授权后支持私有仓库），同一份代码直接用。

但 EdgeOne Pages 的默认域名有平台限制（官方文档原文）：

| 项目加速区域 | 默认域名（项目/部署域名） | 绑定自定义域名 |
| --- | --- | --- |
| 中国大陆可用区 | 只能用**系统生成的预览链接**，有效期 **3 小时**，超时 401 | 域名必须完成工信部 ICP 备案 |
| 全球可用区（含中国大陆） | 同上，只能预览链接 | 域名必须完成工信部 ICP 备案 |
| 全球可用区（不含中国大陆） | 非中国大陆可直接访问；**中国大陆网络访问返回 401** | 添加自定义域名**不要求备案** |

来源：[EdgeOne Pages 域名管理概览](https://pre.edgeone.ai/document/175201428435140608)、[构建指南](https://edgeone.cloud.tencent.com/pages/document/162936788693114880)。

也就是说：用 EdgeOne 想给国内的她稳定打开，**同样需要一个自定义域名**（选「全球（不含中国大陆）」可免备案）。默认域名只适合「生日当天用 3 小时预览链接应急」。
（CloudBase 静态托管的默认域名虽免备案，但官方写明有 10KB/s 限速，放照片体验很差，不建议。）

---

## 九、常见问题

**Q：GitHub Pages 打开是 404 / 样式全丢？**
确认三件事：仓库是 public、Settings→Pages 已开启、Actions 里部署成功。项目页地址一定带仓库名（`/仓库名/`），别直接访问 `用户名.github.io/`。

**Q：Actions 报错 `Deploy to GitHub Pages` 失败？**
大概率是 Pages 的 Source 还没选 *GitHub Actions*。改完在 Actions 里点 **Re-run**。

**Q：push 时提示需要登录 / 权限不足？**
会弹 GitHub 登录框；也可以去 GitHub *Settings → Developer settings → Personal access tokens* 生成 token，push 时当密码用（选 `repo` 权限）。

**Q：在微信里打开没声音？**
微信内置浏览器限制自动播放。让她点右上角「在浏览器打开」，或者点页面上 ♪ 按钮手动开。

**Q：照片不显示？**
检查路径大小写、文件名有没有中文或空格、照片是否真的在 `assets/img/photos/` 里。用 `file://` 双击打开时个别浏览器对本地图片有限制，用本地服务器预览更准。

**Q：想改主题颜色？**
`assets/css/style.css` 开头的 `:root` 里改 `--rose` / `--gold` / 背景色。

**Q：打字速度想快一点/慢一点？**
`assets/js/app.js` 里搜 `34`（普通字间隔毫秒）和 `150`（标点后停顿）。

**Q：小游戏想换图案 / 换难度 / 换奖励文字？**
全在 `config.js` 的 `game` 里：`symbols` 是图案（几对就是几张牌，2~8 对都行）、`encouragements` 是每翻一张显示的鼓励、`matched` 是配对成功时的句子、`reward` 是通关展示的奖励文字。不想要游戏就设 `game.enabled: false`。

**Q：密码锁忘了答案怎么办？**
`config.js` 里 `gate.answer` 就是答案（只比对数字），改掉或设 `enabled: false`。

**Q：想加功能（生日倒计时大字、留言板、点击播放语音、九宫格拼图、页面内翻页）？**
可以直接跟我说，这个结构留了扩展空间。

**Q：能做成一个单独的 HTML 文件，直接发文件吗？**
可以，把 CSS/JS/图片都内联进去，但体积会变大、也不方便「添加到主屏幕」。需要的话告诉我。

---

## 十、还需要你提供的内容（给了我就直接改）

1. 她希望你怎么称呼她
2. 在一起的日期、她的生日
3. 时间轴 4~8 件事（日期 + 一句话）
4. 照片（2~9 张，原图给我，我来压）
5. 情书想说什么（给要点我来润色，或你写好我放进去）
6. 要不要密码锁、想要的答案
7. GitHub 用户名 / 仓库名（我帮你确认 Pages 链接格式和扫码地址）
8. 有没有自己的域名（决定要不要做 7.3）
9. 小游戏里的鼓励语和通关奖励文字，要不要换成你们自己的话（现在是我写的示例）
