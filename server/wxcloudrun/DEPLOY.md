# wxcloudrun 线上网关部署说明

## 当前部署形态

后台 HTTP 网关入口在 `wxcloudrun/local-gateway.js`，但入口依赖同级上层的 `cloudfunctions/` 和 `shared/`，因此线上部署根目录必须是 `server/`，不要只部署 `server/wxcloudrun/`。

`server/package.json` 已提供：

```json
{
  "scripts": {
    "start": "node wxcloudrun/local-gateway.js"
  }
}
```

服务默认读取：

- `PORT`：运行端口，默认 `8080`
- `HOST`：监听地址，默认 `0.0.0.0`
- `TCB_ENV` 或 `WX_CLOUD_ENV`：云开发环境 ID，线上应配置为 `cloudbase-d7ggzkclr1e1e935d`

如果没有配置云环境变量，数据层会回退 mock 数据，只能验证 HTTP 契约，不能算真云联调。

## CloudBase Run / 云托管部署

推荐部署根目录：

```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server
```

部署前确认：

```powershell
npm.cmd run start
```

云托管配置建议：

- 服务名：`tt-admin-gateway` 或项目已有命名
- 端口：`8080`
- 启动命令：`npm start`
- 环境变量：
  - `TCB_ENV=cloudbase-d7ggzkclr1e1e935d`
  - `WX_CLOUD_ENV=cloudbase-d7ggzkclr1e1e935d`

如果使用 CloudBase CLI：

```powershell
tcb cloudrun deploy
```

如果使用控制台上传本地代码：选择 `server/` 目录作为代码根目录，确保包含 `package.json`、`Dockerfile`、`cloudfunctions/`、`shared/`、`wxcloudrun/`。


## CLI 快速部署脚本

当前机器需要先完成 CloudBase 登录：

```powershell
npx -y -p @cloudbase/cli tcb login
```

登录成功后运行：

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server\wxcloudrun\deploy-cloudrun.ps1
```

脚本会执行等价命令：

```powershell
npx -y -p @cloudbase/cli tcb -e cloudbase-d7ggzkclr1e1e935d cloudrun deploy `
  --serviceName tt-admin-gateway `
  --port 8080 `
  --source C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server `
  --installDependency false `
  --force
```

拿到线上地址后运行：

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server\wxcloudrun\verify-cloudrun.ps1 -BaseUrl "https://<线上网关地址>"
```
## 上线后验证

拿到线上网关地址后先验证健康检查：

```powershell
Invoke-RestMethod -Method Get -Uri "https://<线上网关地址>/health"
```

再验证后台登录：

```powershell
Invoke-RestMethod -Method Post -Uri "https://<线上网关地址>/api/admin/login" `
  -ContentType "application/json" `
  -Body '{"account":"admin","password":"123456"}'
```

两个接口都通过后，再把 `admin-web/src/config/env.ts` 的 `apiBaseUrl` 改成线上网关地址并重新构建后台 Web。



## 已知错误处理

### `[CreateCloudRunServer] 云托管资源未开通`

这表示代码包已经提交到创建云托管服务阶段，但目标环境还没有开通 CloudBase Run / 云托管资源。处理方式：

1. 打开腾讯云 CloudBase 控制台。
2. 进入环境 `cloudbase-d7ggzkclr1e1e935d`。
3. 找到「云托管」或「CloudBase Run」。
4. 按控制台提示开通云托管资源，地域建议保持官方文档支持的上海地域。
5. 开通后重新运行 `wxcloudrun/deploy-cloudrun.ps1`。
6. 服务创建后，在服务配置中确认端口为 `8080`，环境变量包含：
   - `TCB_ENV=cloudbase-d7ggzkclr1e1e935d`
   - `WX_CLOUD_ENV=cloudbase-d7ggzkclr1e1e935d`

这不是代码错误，也不是 Dockerfile 错误；本地 Docker 构建和容器 HTTP 验证已经通过。
## 后台 Web 指向线上网关构建

`admin-web/src/config/env.ts` 已支持 Vite 环境变量：

- `VITE_API_BASE_URL`
- `VITE_USE_MOCK_SERVICES`

拿到线上网关地址并验证通过后，运行：

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\admin-web\scripts\build-production.ps1 -ApiBaseUrl "https://<线上网关地址>"
```

构建产物仍在 `admin-web/dist/`。

