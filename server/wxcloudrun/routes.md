# 本地网关已映射接口

## 已映射

- `POST /api/admin/login`
- `GET /api/admin/dashboard/overview`
- `POST /api/admin/user/page`
- `POST /api/admin/user/save`
- `POST /api/admin/store/page`
- `GET /api/admin/store/detail`
- `POST /api/admin/store/transfer`
- `POST /api/admin/visit/page`
- `GET /api/admin/visit/detail`
- `GET /api/admin/config/detail`
- `POST /api/admin/config/update`

## 当前用途

- 让后台前端可以先按真实 HTTP 接口形态联调
- 不依赖正式云环境，也不需要先上正式云托管
- 后续可把同样的路径迁入真正的云托管服务

## 当前演示约定

- 后台默认账号：`admin`
- 后台默认密码：`123456`
- 系统设置保存后会在当前网关进程内即时生效，便于本地联调演示
- 门店移交支持批量处理，但一次只允许操作同一名员工名下的门店
