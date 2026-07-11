# Probly

Probly 是一个非金钱化的群体预期信息平台。

说人话就是：很多事情还没发生时，大家心里其实已经有了判断。Probly 想把这些“我觉得会这样”认真地收集起来，变成可以观察、可以比较、可以回头验证的群体预期。

它不是水晶球，也不是许愿池。它更像一块未来事件观察板：事实出现之前，看人们怎么想；事实出现之后，看这些判断有没有被验证。

## Probly 在做什么

Probly 关注的是未来可验证事件。

用户用 Yes / No 表达判断，用每天免费的信心点数表达判断强度。这里的 Yes / No 不是简单的“支持”或“反对”，它可能代表预测、理解、期待、风险感知，或者一句很诚实的“我觉得大概会这样”。

信心点数只是一种表达工具：

- 免费获得。
- 用来表达判断强度。
- 不具备财产属性。
- 不代表任何现实价值。
- 用于计算社区概率和辅助预测能力评价。

Probly 的核心闭环：

```text
未来事件 -> 用户判断 -> 社区概率 -> 事实验证 -> 回看预期
```

如果说事实信息回答的是“发生了什么”，Probly 更关心的是：在事情发生前，人们是怎么判断它的。

## 当前 MVP 已包含

- 首页：展示正在形成群体预期的未来事件。
- 事件列表：支持分类、状态筛选和排序。
- 事件详情：展示背景、截止时间、结算规则、结算来源、社区概率、代表性理由和预测入口。
- 我的预测：按进行中、等待验证、已验证、无效事件分组。
- 排行榜：展示预测能力、命中率和代表性用户。
- 用户主页：展示用户画像、擅长领域和代表性预测。
- 关于页：说明 Probly 的定位和边界。
- 管理后台：创建、编辑、截止、验证和标记无效事件。
- Prisma + SQLite 本地数据持久化。
- Server Actions：处理预测提交和管理员事件生命周期操作。
- 内部预测能力评分：事件验证后更新用户表现。
- App Router 的 error / not-found 状态页。
- 真实账户登录：用户名、密码哈希、数据库会话与 `user/admin` 两级权限。
- 邀请码注册：持有服务器邀请码的用户可以创建普通账号并自动登录。
- 每日信心点数：按中国自然日读取数据库流水，展示剩余额度并限制预测输入上限。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- SQLite 本地开发

## 本地运行

请使用 Node.js 24。项目提供了 `.nvmrc`，使用 nvm 时可先运行 `nvm use`。

安装依赖：

```powershell
npm.cmd install
```

创建本地环境文件：

```powershell
Copy-Item .env.example .env
```

如需重建本地示例数据库，可以在 `.env` 中设置两个可选的本地测试密码：

```text
PROBLY_SEED_ADMIN_PASSWORD=至少 12 位的本地管理员密码
PROBLY_SEED_MEMBER_PASSWORD=至少 12 位的本地普通用户密码
```

如需开放邀请码注册，在 `.env` 中设置至少 16 位的随机邀请码：

```text
PROBLY_REGISTRATION_INVITE_CODE=仅通过私下渠道发送的邀请码
```

该邀请码当前是可轮换的共享码。泄露后需要立即更换并重启服务。

初始化并写入示例数据：

```powershell
npm.cmd run db:reset
```

升级已有数据库时不要执行 `db:reset`，改为运行无损迁移：

```powershell
npm.cmd run db:migrate
```

为已有用户设置密码和角色：

```powershell
$env:PROBLY_ACCOUNT_PASSWORD="至少 12 位的新密码"
npm.cmd run user:set-password -- --handle nova-insight --role admin
Remove-Item Env:PROBLY_ACCOUNT_PASSWORD
```

密码只会以 `scrypt` 哈希写入数据库，修改密码会同时注销该用户的旧会话。

启动开发服务：

```powershell
npm.cmd run dev
```

打开：

```text
http://localhost:3000
```

生产环境默认只通过 HTTPS 发送登录 Cookie。如果个人测试阶段只能通过公网 IP 的 HTTP 访问，可以在服务器的 `/etc/probly/probly.env` 中临时设置：

```text
PROBLY_SESSION_COOKIE_SECURE=false
```

这会让登录 Cookie 通过明文 HTTP 传输，只适合短期个人测试。启用 HTTPS 后必须改回 `true` 并重启服务。

## 常用命令

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
npm.cmd run db:reset
npm.cmd run db:studio
```

`db:reset` 会重建本地 SQLite 数据库，并写入 MVP 示例数据。它很适合在本地玩坏之后一键回到出厂状态。

## 核心路由

- `/`
- `/events`
- `/events/[id]`
- `/login`
- `/register`
- `/me/predictions`
- `/leaderboard`
- `/users/[id]`
- `/about`
- `/admin/events`
- `/admin/users`

## 数据里记录什么

本地数据库主要记录：

- 用户资料和预测能力相关字段。
- 未来事件、分类、截止时间、结算规则和可验证结果。
- 用户预测：Yes / No、信心点数、预测理由、提交时社区概率。
- 社区概率快照。
- 信心点数使用记录，方便本地审计和后续扩展。
- 用户角色、密码哈希和可失效的数据库会话。

## V1 检查清单

准备作为 v1 checkpoint 前，先跑：

```powershell
npm.cmd run db:reset
npm.cmd run test
npm.cmd run lint
npm.cmd run build
```

然后手动确认：

- 首页和事件列表能看到进行中的未来事件。
- 事件详情能提交一次 Yes / No 预测。
- 提交后，我的预测页能看到这条记录。
- 管理后台能创建、编辑、截止、验证和标记无效事件。
- 已验证事件能展示结果卡片，并更新预测能力展示。
- 页面文案保持“群体预期信息平台”的定位，不让人误解成别的东西。

## 当前限制

- 当前采用共享邀请码注册，尚未实现一次性邀请码、找回密码、短信或第三方登录。
- 普通 `user` 参与预测，`admin` 独占事件创建、编辑、截止、验证和账号邀请权限。
- 生产环境登录 Cookie 默认只通过 HTTPS 发送；纯 HTTP 个人测试需要显式关闭 Secure 属性，并承担明文传输风险。
- 登录接口尚未增加 IP 级失败限流，正式开放公网前必须补齐。
- SQLite 当前用于 MVP 单实例运行，后续多用户或多节点部署时可以切到 PostgreSQL。
- 事件验证由管理员手动录入。
- 预测能力评分只展示结果层信息，不公开完整公式。保持一点神秘感，但不是玄学。

任何后续版本都必须同时满足：无钱、无兑付、无交易、无充值。信心点数只能免费获得并用于表达判断强度，预测正确只影响记录、能力、排名或徽章。

## 一句话

Probly 想做的不是替你判断未来，而是让你看见：在未来变成事实之前，大家到底是怎么想的。
