# 集合设计

当前按微信云开发集合设计，不再按传统关系型表直连开发。

## 核心集合

- `users`
  - 员工、代理管理员、超级管理员
- `stores`
  - 门店基础信息、归属员工、经纬度、开店时间、最近巡店时间
- `store_open_photos`
  - 门店首次开店照片
- `visit_records`
  - 巡店记录主集合
- `visit_photos`
  - 巡店照片
- `store_transfer_logs`
  - 门店移交日志
- `system_configs`
  - 系统设置
- `operation_logs`
  - 通用操作日志

## stores 建议字段

- `_id`
- `name`
- `contactName`
- `contactPhone`
- `addressText`
- `latitude`
- `longitude`
- `ownerUserId`
- `openedAt`
- `lastVisitAt`
- `status`

## visit_records 建议字段

- `_id`
- `storeId`
- `userId`
- `remark`
- `visitAt`
- `photoCount`

## system_configs 建议字段

- `_id`
- `configKey`
- `configValue`
- `updatedAt`
