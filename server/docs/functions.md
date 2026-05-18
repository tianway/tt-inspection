# 云函数职责清单

## 小程序端

- `miniLogin`
  - 登录并返回当前用户和角色信息
- `storeList`
  - 查询当前员工名下门店
- `storeDetail`
  - 查询门店详情、首次照片和巡店记录
- `storeCreate`
  - 开店提交、查重、首照登记
- `visitCreate`
  - 巡店提交、照片登记、最近巡店时间更新
- `mapStores`
  - 返回地图点位数据

## 后台端

- `dashboardOverview`
  - 返回总览统计
- `adminUserPage`
  - 返回员工列表
- `adminStorePage`
  - 返回门店列表
- `adminVisitPage`
  - 返回巡店记录列表
- `configDetail`
  - 返回系统设置
- `configUpdate`
  - 保存系统设置

## 当前落地方式

- 所有云函数已经统一接到 `server/shared/data-service.js`
- 若运行在微信云函数环境，优先读写云数据库
- 若当前没有云环境或本地调试缺少云 SDK，则自动回退到 `mock-data.js`
- 当前已跑通的真实落库闭环重点是：
  - 小程序登录
  - 门店列表 / 门店详情
  - 开店提交
  - 巡店提交
  - 后台员工 / 门店 / 巡店 / 系统设置读取

## 部署提醒

- 正式上传到微信云开发前，需确保云函数依赖里可用 `wx-server-sdk`
- 首次进入真实云环境时，会自动将当前演示数据补到集合中，便于直接验证闭环
