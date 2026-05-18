# 小程序云函数契约

当前小程序已切到真云：`useMockServices: false`。云函数按以下字段对齐，避免前端再改字段名。

## 通用调用上下文

除登录和配置读取外，小程序会随请求带 `currentUser`：

```js
{
  id,
  name,
  account,
  role,
  roleLabel
}
```

后台不能只信任前端传入的用户身份；真云联调时应结合 openid/session 做校验。前端传该字段主要用于保持 mock 与真云接口字段一致。

## storeList

入参：

```js
{
  keyword,
  currentUser
}
```

规则：

- `EMPLOYEE` 只返回自己名下门店。
- `AGENT_ADMIN` 返回可管理范围内全部门店。

门店返回字段：

```js
{
  id,
  name,
  ownerId,
  ownerName,
  ownerAccount,
  address,
  latitude,
  longitude,
  contactName,
  contactPhone,
  openedAt,
  lastVisitAt,
  patrolDays,
  statusText
}
```

## storeDetail

入参：

```js
{
  storeId,
  currentUser
}
```

返回字段在 `storeList` 基础上增加：

```js
{
  firstPhotoLabel,
  firstPhotoDesc,
  firstPhotos: [
    { id, label, url, fileID, tempFilePath }
  ],
  visitRecords: [
    {
      id,
      visitAt,
      visitorId,
      visitorName,
      visitorAccount,
      remark,
      photoCount,
      latitude,
      longitude,
      accuracy,
      locationText,
      photos: [
        { id, label, url, fileID, tempFilePath }
      ]
    }
  ]
}
```

## storeCreateCheckDuplicate

入参：

```js
{
  storeName,
  latitude,
  longitude,
  duplicateRadiusMeters,
  currentUser
}
```

规则：

- 有经纬度时：同名且距离小于等于 `duplicateRadiusMeters` 才算重复。
- 无经纬度时：只返回同名提示，提交前仍必须按坐标再次校验。
- 查重建议按全量门店判断，不受员工可见列表限制。

返回：

```js
{
  duplicateStore,
  duplicateRadiusMeters
}
```

## storeCreate

入参：

```js
{
  name,
  ownerId,
  ownerName,
  ownerAccount,
  contactPhone,
  address,
  latitude,
  longitude,
  accuracy,
  locationText,
  remark,
  uploadedPhotos: [
    { id, label, url, fileID, tempFilePath, size, uploadedAt }
  ],
  currentUser
}
```

后台需要保存：

- 门店基础信息。
- 当前用户归属：`ownerId / ownerName / ownerAccount`。
- 创建人：建议存 `createdById / createdByName / createdByAccount`。
- 现场定位：`latitude / longitude / accuracy / locationText`。
- 开店首照：`firstPhotos`。

## visitCreate

入参：

```js
{
  storeId,
  visitorId,
  visitorName,
  visitorAccount,
  selectedPhotos: [
    { id, label, url, fileID, tempFilePath, size, uploadedAt }
  ],
  latitude,
  longitude,
  accuracy,
  locationText,
  remark,
  currentUser
}
```

规则：

- 必须有 `storeId`。
- 必须有照片，数量不少于配置规则。
- 必须有现场经纬度。
- 员工只能给自己名下门店提交巡店。

后台需要保存巡店记录，并更新门店：

- `lastVisitAt`
- `patrolDays`
- `statusText`

## 其他接口

- `miniLogin`：返回 `{ token, user }`，`user` 字段需包含通用调用上下文字段。
- `mapStores`：入参与 `storeList` 一致，返回含经纬度的门店列表。
- `dashboardOverview`：入参含 `currentUser`，按用户权限返回首页统计。
- `configDetail`：返回系统配置，至少支持最少照片数、重复门店半径、地图默认中心和缩放。
