# 真云部署检查清单

## 1. 小程序环境

文件：
`C:\Users\LTY\WeChatProjects\miniapp\config\env.js`

当前已切到真云：

```js
cloudEnvId: 'cloudbase-d7ggzkclr1e1e935d',
useMockServices: false
```

如果报 `Env Not Exists`，优先检查：

- 当前小程序 appid 是否绑定该云环境。
- 微信开发者工具顶部选择的云环境是否一致。
- `cloudEnvId` 是否填了环境 ID，而不是环境名称。
- 当前微信账号是否有该云环境权限。

本次已确认：

- appid：`wx7ca2e2e534db2c01`
- 云环境：`cloudbase-d7ggzkclr1e1e935d`
- 旧值 `cloudbase-d7gqzkclr1e1e935d` 不存在。

## 2. 云函数部署目录

微信开发者工具 CLI 本次验证不接受项目外 `cloudfunctionRoot`，并且函数目录内带 `shared/` 子目录时部署会报：

```text
EISDIR: illegal operation on a directory, read
```

当前可部署方案是使用小程序项目内的部署副本：

```text
C:\Users\LTY\WeChatProjects\miniapp\cloudfunctions
```

`project.config.json` 配置：

```json
{
  "appid": "wx7ca2e2e534db2c01",
  "compileType": "miniprogram",
  "cloudfunctionRoot": "cloudfunctions/"
}
```

每个云函数目录采用平铺结构：

```text
cloudfunctions/
  miniLogin/
    index.js
    package.json
    data-service.js
    mock-data.js
    result.js
```

入口引用应为：

```js
require('./data-service')
require('./result')
```

## 3. 后台打包来源

后台原始打包目录仍可作为来源：

```text
C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server\dist-cloudfunctions
```

如果后续重新运行：

```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server
npm.cmd run prepare:deploy
```

也可以直接运行已固化的微信开发者工具部署目录同步命令：

```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server
npm.cmd run prepare:wechat
```

该命令会生成后台 `dist-cloudfunctions`，再自动同步并平铺到小程序项目内：

```text
C:\Users\LTY\WeChatProjects\miniapp\cloudfunctions
```

## 4. 已部署主链路云函数

已成功部署到 `cloudbase-d7ggzkclr1e1e935d`：

- `miniLogin`
- `storeList`
- `storeDetail`
- `mapStores`
- `dashboardOverview`
- `configDetail`
- `storeCreateCheckDuplicate`
- `storeCreate`
- `visitCreate`

微信开发者工具 CLI 查询状态均为：

```text
status: Active
runtime: Nodejs16.13
```

后台管理链路函数也已部署到同一云环境：

- `adminLogin`
- `adminUserPage`
- `adminUserSave`
- `adminStorePage`
- `adminStoreDetail`
- `adminStoreTransfer`
- `adminVisitPage`
- `adminVisitDetail`
- `configUpdate`

当前 18 个云函数均已查询确认：

```text
status: Active
runtime: Nodejs16.13
```

## 5. 数据库集合

云函数会使用以下集合：

- `users`
- `stores`
- `visit_records`
- `system_configs`
- `store_transfer_logs`

首次云环境为空时，共享数据层会尝试用演示数据初始化这些集合。

## 6. 当前验证结果

已完成：

- 小程序 JSON 解析通过。
- 小程序和云函数 JS 语法检查通过。
- 微信开发者工具 CLI 预览构建通过。
- 本地云函数入口契约测试通过：
  `miniLogin`, `storeList`, `storeDetail`, `mapStores`, `dashboardOverview`, `configDetail`, `storeCreateCheckDuplicate`, `storeCreate`, `visitCreate`
- 线上 9 个主链路云函数状态均为 `Active`。
- 线上 9 个后台管理云函数状态均为 `Active`。
- 后台管理函数本地入口契约检查通过：
  `adminLogin`, `adminUserPage`, `adminUserSave`, `adminStorePage`, `adminStoreDetail`, `adminStoreTransfer`, `adminVisitPage`, `adminVisitDetail`, `configUpdate`

仍需在微信开发者工具模拟器或真机里做真实云调用联调。

## 7. 切云后最小验证路径

1. 登录：`zhangqiang / 123456`
2. 首页统计是否正常。
3. 门店列表是否只显示员工名下门店。
4. 门店详情是否可打开。
5. 地图是否只显示可见门店。
6. 开店：上传照片、定位、提交、回列表确认新门店。
7. 巡店：选择门店、上传照片、定位、提交、回详情确认记录。

## 8. 回滚方式

如果真云联调失败，先把小程序切回：

```js
useMockServices: true
```

然后重新编译。这样 UI 和 mock 业务流程不受云环境影响。
