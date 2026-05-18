# 真云联调差异清单

对照小程序侧 `docs/cloud-api-contract.md`，当前后台目录：

`C:\Users\LTY\Documents\Codex\2026-04-21-files-mentioned-by-the-user-20260421113213\server`

已存在云函数目录 `server/cloudfunctions`。以下差异已在后台 `server/shared/data-service.js` 和相关云函数入口中处理，文档保留为联调核对清单。

## 已存在的云函数

- `miniLogin`
- `storeList`
- `storeDetail`
- `mapStores`
- `dashboardOverview`
- `configDetail`
- `storeCreateCheckDuplicate`
- `storeCreate`
- `visitCreate`

## 处理结果

### storeList

现状：

- `server/cloudfunctions/storeList/index.js` 调用 `listStores(event.keyword)`。
- `server/shared/data-service.js` 的 `listStores(keyword)` 只按关键词过滤。

已处理：

- 接收 `currentUser`。
- `EMPLOYEE` 只返回自己名下门店。
- `AGENT_ADMIN` 返回管理范围内门店。

### mapStores

现状：

- `mapStores` 直接返回 `listMapStores()`，没有用户过滤。

已处理：

- 接收 `currentUser`。
- 过滤规则同 `storeList`。

### dashboardOverview

现状：

- `getDashboardOverview()` 基于全量门店统计。

已处理：

- 接收 `currentUser`。
- 员工首页只统计自己名下门店。

### storeDetail

现状：

- `storeDetail` 只按 `storeId` 取详情。
- 巡店记录返回 `latitude / longitude / accuracy / locationText`，但缺 `visitorId / visitorName / visitorAccount`。

已处理：

- 接收 `currentUser` 并校验查看权限。
- 返回巡店人字段，和小程序详情页展示对齐。

### storeCreateCheckDuplicate

现状：

- 只调用 `checkDuplicateStore(event.storeName)`。
- `data-service` 只按店名查重。

已处理：

- 接收 `storeName / latitude / longitude / duplicateRadiusMeters`。
- 有坐标时按“同名 + 半径范围”判断。
- 无坐标时只返回同名提示。
- 查重建议按全量门店，不受员工可见列表限制。

### storeCreate

现状：

- `ownerUserId` 取 `payload.ownerUserId || payload.userId || 1`。
- 小程序当前提交的是 `ownerId / ownerName / ownerAccount / currentUser`。
- 保存了 `remark / accuracy / firstPhotos`，但没有保存 `locationText / createdBy* / ownerAccount`。

已处理：

- 兼容 `ownerId`。
- 保存 `ownerAccount`。
- 保存 `locationText`。
- 保存 `createdById / createdByName / createdByAccount`。
- 查重改为“店名 + 经纬度范围”。

### visitCreate

现状：

- 巡店人使用门店负责人：`employeeId: store.ownerId`、`employeeName: store.ownerName`。
- 没有强制要求定位。
- 保存 visits 时没有 `visitorAccount`。

已处理：

- 使用 `visitorId / visitorName / visitorAccount`，或从 `currentUser` 派生。
- 员工只能给自己名下门店提交巡店。
- 必须有现场经纬度。
- 保存巡店人、定位、照片、备注。

## 小程序侧已完成

- mock 和真云调用都会传 `currentUser`。
- 开店提交已带：
  - `ownerId / ownerName / ownerAccount`
  - `locationText`
  - `remark`
  - `uploadedPhotos`
- 巡店提交已带：
  - `visitorId / visitorName / visitorAccount`
  - `latitude / longitude / accuracy / locationText`
  - `selectedPhotos`
- 云调用错误已改成可读中文，`Env Not Exists` 会提示当前 `cloudEnvId`。
