# admin-web

后台管理端工程。

当前已完成：
- 登录页
- 登录态路由拦截
- 总览、员工、门店、门店详情、巡店、系统设置页面
- `mock / HTTP API` 双通道数据层
- 本地网关联调模式
- 系统设置保存演示
- 门店批量移交演示
- 员工新增与编辑演示
- 巡店照片查看演示
- 巡店数据 Excel 导出演示

本地启动：
```powershell
cd C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\admin-web
npm run dev
```

默认地址：
- `http://127.0.0.1:5173`

默认演示账号：
- 账号：`admin`
- 密码：`123456`

建议后续目录：
- `src/layouts/`
- `src/pages/`
- `src/router/`
- `src/services/`
- `src/constants/`
- `src/config/`
