# API 清单

## 小程序端

- `POST /api/mini/auth/login`
- `GET /api/mini/store/list`
- `POST /api/mini/store/create`
- `GET /api/mini/store/detail`
- `POST /api/mini/visit/create`
- `GET /api/mini/map/stores`

## 后台端

- `POST /api/admin/auth/login`
- `GET /api/admin/dashboard/overview`
- `GET /api/admin/user/page`
- `POST /api/admin/user/create`
- `GET /api/admin/store/page`
- `GET /api/admin/store/{id}`
- `POST /api/admin/store/transfer`
- `GET /api/admin/visit/page`
- `GET /api/admin/visit/export`
- `GET /api/admin/config/detail`
- `POST /api/admin/config/update`

## 说明

- 第一阶段前端可先使用 mock 数据驱动页面
- 正式后端落地时，保持以上路径不变
- 小程序与后台端的接口前缀分离，避免数据权限混用
