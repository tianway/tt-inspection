# 前后台接口接入说明

## 当前状态

- 小程序端：已支持 `mock / 云函数` 切换
- 后台端：已支持 `mock / 远端 HTTP API` 切换
- 云函数共享层：已支持“有云环境走云数据库，无云环境自动回退本地 mock”

## 小程序端开关

文件：
- `C:\Users\LTY\WeChatProjects\miniapp\config\env.js`

关键项：
- `useMockServices`
- `cloudEnvId`

切到真实云函数时：
- 将 `useMockServices` 改为 `false`
- 填入真实 `cloudEnvId`

## 后台端开关

文件：
- `C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\admin-web\src\config\env.ts`

关键项：
- `useMockServices`
- `apiBaseUrl`

切到真实后台接口时：
- 将 `useMockServices` 改为 `false`
- 将 `apiBaseUrl` 改为可访问的服务地址

当前默认仍然是：
- `useMockServices: true`
- `apiBaseUrl: mock`

如果要切到本地 HTTP 网关联调：
- 将 `useMockServices` 改为 `false`
- 将 `apiBaseUrl` 改为 `http://127.0.0.1:8080`

## 后台本地网关

当前已经补了一个本地 HTTP 网关骨架：
- `C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server\wxcloudrun\local-gateway.js`

启动方式：
```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server\wxcloudrun
npm run dev
```

默认地址：
- `http://127.0.0.1:8080`

后台默认演示账号：
- 账号：`admin`
- 密码：`123456`

如果你要让后台开始走 HTTP 接口演练：
- 把 `admin-web/src/config/env.ts` 中的 `useMockServices` 改为 `false`
- 把 `apiBaseUrl` 改为 `http://127.0.0.1:8080`

再启动后台前端：
```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\admin-web
npm run dev
```

浏览器访问：
- `http://127.0.0.1:5173`

注意：
- 后台现在有登录态校验，没登录不能直接打开业务页
- 系统设置页已经支持保存，保存结果会即时回写到当前本地网关进程
- 巡店记录页已经支持导出当前列表为 Excel 文件
- 当小程序切到真实云函数模式后，开店/巡店页会按系统设置里的最少照片数和重复门店半径生效
- 小程序地图页已经开始读取系统设置里的默认中心点和默认缩放级别
- 云环境首次启用时，会按当前演示数据自动补一份基础员工、门店、巡店记录和系统设置，便于直接跑通最小闭环

## 建议接入顺序

1. 小程序登录
2. 小程序门店列表
3. 小程序门店详情
4. 小程序地图
5. 小程序开店与巡店
6. 后台总览
7. 后台员工、门店列表、门店详情
8. 后台门店移交
9. 后台巡店记录、系统设置

## 当前已经实际打通的闭环

- 小程序登录
- 小程序开店提交后再次查询能看到新门店
- 小程序巡店提交后门店详情会更新最近巡店记录
- 后台员工新增
- 后台门店列表、门店详情、门店移交
- 后台系统设置读取与保存

这些逻辑现在都已经先接到统一的数据层：
- 有微信云环境时，优先走云数据库
- 没有云环境时，自动回退到本地演示数据

## 本地自检命令

如果后面继续改云函数，可以在这个目录直接跑一遍冒烟验证：

```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server
npm run smoke
```

它会检查：
- 登录
- 开店
- 门店查询
- 巡店
- 员工新增
- 系统设置保存
- 门店移交
