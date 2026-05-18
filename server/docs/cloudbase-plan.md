# 云开发后端实施说明

## 主策略

- 小程序主链路优先走云函数
- 云数据库存业务数据
- 云存储存门店照片与巡店照片
- 云托管只做后续扩展位

## 小程序优先替换顺序

1. `miniLogin`
2. `storeList`
3. `storeDetail`
4. `storeCreate`
5. `visitCreate`
6. `mapStores`

## 后台优先替换顺序

1. `dashboardOverview`
2. `adminUserPage`
3. `adminStorePage`
4. `adminVisitPage`
5. `configDetail`
6. `configUpdate`

## 云托管预留能力

- Excel 导出
- 门店批量移交
- 后台重查询接口
- 图片批处理
