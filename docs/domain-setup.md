# youjiali.dev 接入指南

域名注册完成后，把 `youjiali.dev` 接到 Cloudflare Pages 站点。每一步都写清**为什么**、**怎么做**、**怎么验证**、**出问题怎么办**。

## 现状

2026-12-15 核实（注册局 RDAP）：

| 项 | 值 |
|---|---|
| 域名 | `youjiali.dev` |
| 注册商 | Dynadot LLC |
| 注册时间 | 2026-12-15 04:14 UTC |
| 到期时间 | 2027-12-15 |
| 状态 | `add period`（注册后 5 天内）、`inactive`（尚未设置 NS） |
| NS | 无 |
| 站点配置 | `src/site.config.mjs` 已是 `url: 'https://youjiali.dev'`、`email: 'hi@youjiali.dev'`，无需改代码 |

## 全链路长什么样

```text
浏览器
  │  查 youjiali.dev 的 DNS
  ▼
Cloudflare DNS（权威解析，NS 指向这里）
  │  返回 Cloudflare 边缘 IP
  ▼
Cloudflare CDN / SSL（终止 HTTPS）
  │
  ▼
Cloudflare Pages 项目  →  public/ 里的静态文件

Dynadot 只负责一件事：告诉全世界“youjiali.dev 的 DNS 归 Cloudflare 管”
```

理解这张图，后面每一步的顺序就清楚了：**先让 Cloudflare 有能力管这个域名（步骤 1–3），再让 Pages 认这个域名（步骤 4–5），最后配邮箱（步骤 6）。**

## 步骤 0：前置条件

- Cloudflare 账号（免费版够用）。
- 站点仓库已推到 GitHub：`github.com/youjialil/youjiali-site`。
- Dynadot 账号里有 `youjiali.dev`。

**为什么**：Pages 从 GitHub 拉代码构建；Cloudflare 账号是 DNS、CDN、Pages、邮箱的共同入口。

---

## 步骤 1：在 Cloudflare 添加站点

### 为什么

- Pages 要把**根域名**（`youjiali.dev`，不带 www）指向项目，前提是这个域名是当前 Cloudflare 账号里的一个 **zone**（Cloudflare 官方原话：apex 域名必须是该账号下的 zone）。子域名才可以用外部 DNS 的 CNAME。
- 域名在 Dynadot 注册，不影响它成为 Cloudflare 的 zone——Cloudflare 只要你把 NS 委派过来。
- 添加站点时会拿到 Cloudflare 分配的两个权威 NS，步骤 2 要用。

### 怎么做

1. 登录 [dash.cloudflare.com](https://dash.cloudflare.com)。
2. **Domains → Onboard a domain**（旧界面叫 **Add a site**）。
3. 输入 `youjiali.dev`，选择 DNS 记录导入方式 → **Continue**。
4. 计划选 **Free**。
5. 记下分配的两个 NS，形如 `xxx.ns.cloudflare.com`、`yyy.ns.cloudflare.com`。之后在 zone 的 **Overview** 页也能再看到。
   - NS 是 Cloudflare 自动分配的，不能自选。

### 怎么验证

- Cloudflare 的 Domains 页里 `youjiali.dev` 显示 **Pending Nameserver Update**，说明 zone 已建、就等 NS 委派。

### 出问题怎么办

- 提示域名无效：必须填根域名 `youjiali.dev`，不能带 `www.` 或 `https://`。
- 扫描到的旧 DNS 记录：新域名没有任何记录，直接跳过即可。

---

## 步骤 2：在 Dynadot 把 NS 改成 Cloudflare 的

### 为什么

- **NS 委派**决定“谁的 DNS 说了算”。现在 `youjiali.dev` 的状态是 `inactive`（没有 NS），全世界都查不到它。
- 改成 Cloudflare 的 NS 后，解析记录、CDN、SSL、邮箱路由都在 Cloudflare 一处管理；Pages 的根域名绑定也依赖这一点。
- 为什么不用 CNAME：根域名（zone apex）在 DNS 规范里不能配 CNAME；Cloudflare 自己靠“CNAME 展平”解决，前提是 zone 归它管。所以走 NS 委派，不走 CNAME。

### 怎么做（Dynadot 官方步骤）

1. 登录 [dynadot.com](https://www.dynadot.com)。
2. 左侧 **My Domains → Manage Domains**。
3. 勾选 `youjiali.dev`，点 **Action** 按钮。
4. 选 **DNS Settings**。
5. DNS 页顶部下拉框选 **Name Servers**。
6. 选 **Enter new or existing Name Servers**，填入步骤 1 拿到的两个 NS（**逐字符照抄**，抄错一个字符解析就不通）。
7. 点 **Save Name Server**。

### 怎么验证

```bash
# 任选其一，能看到两个 *.ns.cloudflare.com 就说明委派已生效
dig ns youjiali.dev @1.1.1.1
nslookup -type=ns youjiali.dev 1.1.1.1
```

### 出问题怎么办

- **保存失败**：Dynadot 说明“域名设置不完整或状态异常时无法保存”。按页面报错处理，或找 Dynadot 在线客服。
- **改 NS 前必须关 DNSSEC**（Cloudflare 明确要求）：如果注册商那边 DNSSEC 开着就换 NS，域名会直接无法解析。新注册域名默认没开；确认一下 Dynadot 的 DNSSEC 设置为关闭，域名 Active 之后可以在 Cloudflare 里重新开启。
- **保存成功但查不到**：NS 传播需要时间，Cloudflare 给的上限是 24 小时，实际通常几分钟到几十分钟。

---

## 步骤 3：等 zone 变成 Active

### 为什么

- 只有 Cloudflare 确认 NS 委派生效（状态 **Active**），后面绑 Pages 域名、签证书、配邮箱才能成功。

### 怎么验证

- Cloudflare 会发邮件通知。
- Domains 页里 `youjiali.dev` 状态从 **Pending Nameserver Update** 变 **Active**。
- 步骤 2 的 `dig ns` 命令能看到 Cloudflare 的两个 NS。
- RDAP 里的 `inactive` 状态也会随之消失。

### 出问题怎么办

- 一直卡在 Pending：用上面的 `dig` 确认委派是否真的生效；没生效就回 Dynadot 检查 NS 是否抄对。Cloudflare 有专门的 [Pending Nameserver Update 排查页](https://developers.cloudflare.com/dns/zone-setups/troubleshooting/pending-nameservers/)。

---

## 步骤 4：确认 Cloudflare Pages 项目存在

### 为什么

- 自定义域名是挂在 **Pages 项目**上的；项目不存在就没处绑。Pages 免费版足够，本项目是纯静态输出。

### 怎么做（项目还没建的话）

1. **Workers & Pages → Create → Pages → Connect to Git**。
2. 选仓库 `youjialil/youjiali-site`。
3. 构建配置：

   | 项 | 值 |
   |---|---|
   | Build command | `npm run build` |
   | Output directory | `public` |
   | Node 版本 | 22（仓库里 `.nvmrc` 已声明） |

4. 部署完成后会得到一个 `xxx.pages.dev` 的默认地址，先用它确认站点能正常打开。

### 怎么验证

- 打开 `https://<项目名>.pages.dev`，首页、/writing、/projects、/about 都能访问。

---

## 步骤 5：给 Pages 绑定自定义域名

### 为什么

- 让 `youjiali.dev` 指向 Pages 项目，而不是 `xxx.pages.dev`。
- 证书由 Cloudflare 自动签发和续期，不用自己管。
- `.dev` 整个顶级域在浏览器 **HSTS 预加载列表**里（hstspreload.org 查询结果：`status: preloaded`），意思是浏览器会强制只走 HTTPS，HTTP 会被直接升级为 HTTPS。Cloudflare Pages 自带 HTTPS，正好满足。

### 怎么做

1. **Workers & Pages → 你的项目 → Custom domains**。
2. **Set up a custom domain**。
3. 填 `youjiali.dev` → **Continue**。NS 已指向 Cloudflare，Cloudflare 会自动创建所需的 CNAME 记录并签发证书。
4. 需要 `www.youjiali.dev` 的话，重复一遍，填 `www.youjiali.dev`。

### 怎么验证

```bash
curl -sI https://youjiali.dev | head -5      # 期望 200
curl -sI https://www.youjiali.dev | head -5  # 配了 www 才有
```

浏览器打开 `https://youjiali.dev`，地址栏有锁、页面正常。

### 出问题怎么办

- **522 错误**：最常见原因是只手动加了 CNAME 指向 `xxx.pages.dev`，却没走上面的 “Set up a custom domain” 流程。Cloudflare 明确说手动加 CNAME 会导致 522。删掉手动记录，按流程重新绑。
- **证书签发失败**：检查有没有 CAA 记录限制了签发机构。有的话按 Cloudflare 文档补上允许 `letsencrypt.org`、`pki.goog`、`ssl.com` 的 CAA 记录。
- **想关掉 `xxx.pages.dev`**：不能直接删；官方做法是用 Bulk Redirect 把 `pages.dev` 地址重定向到自定义域名。

---

## 步骤 6：配置 `hi@youjiali.dev` 邮箱

### 为什么

- 站点配置里公开的联系方式是 `hi@youjiali.dev`，需要一个真实可用的收件地址。
- Cloudflare Email Routing 免费，把发到 `@youjiali.dev` 的邮件转发到你已有的邮箱，不需要自建邮件服务器。
- 前提：域名必须使用 Cloudflare DNS（步骤 2 已满足）。

### 怎么做（Cloudflare 官方步骤）

1. **Compute → Email Service → Email Routing** → **Onboard Domain**。
2. 选 `youjiali.dev`，确认 Cloudflare 将自动添加的记录：
   - MX 记录：把入站邮件路由到 Cloudflare
   - TXT（SPF）：授权 Cloudflare 转发
   - TXT（DKIM）：给转发邮件做身份认证
3. **Done**。DNS 变更通常 5–15 分钟生效，最长 24 小时。
4. **Destination Addresses** → 填你的常用邮箱 → 提交。
5. 去那个邮箱打开 Cloudflare 的验证邮件，点 **Verify email address**。
6. 回到 **Email Routing → 选 `youjiali.dev` → Routing Rules → Create routing rule**：
   - **Email pattern**：`hi`（域名选 `youjiali.dev`）
   - **Action**：Send to an email
   - **Destination**：刚验证过的邮箱
7. **Save**。

### 怎么验证

- 用**另一个**邮箱给 `hi@youjiali.dev` 发一封测试邮件（不要用目标邮箱自己发，部分服务商会丢弃看起来“自己发给自己”的邮件），看目标收件箱（顺便看垃圾箱）。

### 注意

- Email Routing 只负责**收和转发**。用 `hi@youjiali.dev` **发**邮件需要另外的发送服务（如 Cloudflare Email Service 的发信功能或第三方 SMTP）。
- 域名上若已有其他邮件服务商的 MX 记录，接入会报 `2008 Non-Cloudflare MX records exist`，需按“Move to Email Routing from another provider”流程迁移。新域名没有这个问题。

---

## 步骤 7：上线前检查清单

```bash
dig ns youjiali.dev @1.1.1.1          # Cloudflare 的两个 NS
curl -sI https://youjiali.dev         # 200 + 证书正常
curl -s  https://youjiali.dev/robots.txt
curl -s  https://youjiali.dev/sitemap.xml
curl -s  https://youjiali.dev/rss.xml
```

仓库 README 的 “Before launch” 剩余项：

- [ ] 确认 `github.com/youjialil` 是对的账号（显示名 `youjiali`）
- [ ] 配好 `hi@youjiali.dev`（步骤 6）
- [ ] `npm run build` 后逐个检查链接
- [ ] 用社交预览调试器检查 `og:image`
- [ ] 手机 + 中国大陆网络实测
- [ ] 项目页的 benchmark 数字只填实测值

## 常见误区

| 别做 | 原因 |
|---|---|
| 在 Dynadot 里配 A / CNAME 记录 | NS 改到 Cloudflare 后这些记录全部失效，解析以 Cloudflare 为准 |
| 手动加 CNAME 指向 `pages.dev` | 不走 “Set up a custom domain” 会得到 522 |
| 改 NS 时 DNSSEC 还开着 | 域名会无法解析；先关，Active 后再在 Cloudflare 开 |
| 用根域名的 CNAME | 根域名不能配 CNAME；靠 NS 委派 + Cloudflare 的 CNAME 展平 |
| 急着做 ICP 备案 | 站点托管在 Cloudflare（境外），不需要备案；迁到境内机房才需要 |

## 费用

| 项 | 价格 |
|---|---|
| `.dev` 注册（Dynadot） | $8.00 |
| `.dev` 续费（Dynadot） | $12.50 |
| Cloudflare DNS / CDN / Pages / Email Routing | 免费版够用 |

## 参考

- [Cloudflare：Set up a primary zone (Full setup)](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- [Cloudflare Pages：Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- [Cloudflare：Route emails](https://developers.cloudflare.com/email-service/get-started/route-emails/)
- [Dynadot：How do I set my name servers for my domain?](https://www.dynadot.com/help/question/set-name-servers)
- [hstspreload.org：`.dev` 预加载状态](https://hstspreload.org/)
