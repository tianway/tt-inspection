# cloudfunctions

这里存放云函数。

当前第一批函数建议：
- `miniLogin`
- `storeList`
- `storeDetail`
- `mapStores`
- `dashboardOverview`
- `storeCreateCheckDuplicate`
- `storeCreate`
- `visitCreate`
- `adminUserPage`
- `adminStorePage`
- `adminVisitPage`
- `configDetail`
- `configUpdate`

约定：
- 每个函数目录至少包含 `index.js` 和 `package.json`
- 公共逻辑优先复用 `../shared/`
