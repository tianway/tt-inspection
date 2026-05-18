# TT巡店后台生产构建说明

## 固定使用生产构建脚本

后台发版前必须在 `C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\admin-web` 执行：

```powershell
npm run build:production
```

该命令会调用：

```powershell
scripts/build-production.ps1 -ApiBaseUrl https://cloudbase-d7ggzkclr1e1e935d-1424569295.ap-shanghai.app.tcloudbase.com
```

## 不要直接部署普通构建

不要用普通 `npm run build` 产物直接部署到线上。

原因：普通构建没有显式指定 `VITE_API_BASE_URL` 时，会回退到 `http://127.0.0.1:8080`，线上后台会出现 `Failed to fetch`，无法登录或读取数据。

## 当前已验证产物

- JS：`assets/index-CUL4XA3x.js`
- CSS：`assets/index-BGAGY3zw.css`
- 线上后台页面已读到上述产物。

## 推荐发版顺序

1. 执行 `npm run build:production`。
2. 本地打开生产包或预览站点，确认登录不再请求 `127.0.0.1:8080`。
3. 部署 `dist` 到 CloudBase 静态托管。
4. 部署后打开后台页面，确认 HTML 引用最新 JS/CSS。
5. 用 `admin / 123456` 登录后台，抽查总览、门店、巡店、设置。
