# TT巡店后台最终交付状态（2026-05-12）

## 线上地址

- 后台页面：https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/?v=final-readonly-20260512#/dashboard
- 后台 API：https://cloudbase-d7ggzkclr1e1e935d-1424569295.ap-shanghai.app.tcloudbase.com
- 登录账号：admin / 123456

## 当前线上包

- JS：assets/index-Dj3tj0bx.js
- CSS：assets/index-CuqR6G73.css

## 云函数状态

- adminHttpGateway：Active
- Runtime：Nodejs16.13
- 已包含路由：
  - POST /api/admin/login
  - GET /api/admin/dashboard/overview
  - POST /api/admin/user/page
  - POST /api/admin/user/save
  - POST /api/admin/store/page
  - GET /api/admin/store/detail
  - POST /api/admin/store/save
  - POST /api/admin/store/status
  - POST /api/admin/store/transfer
  - POST /api/admin/visit/page
  - GET /api/admin/visit/detail
  - POST /api/admin/log/page
  - GET /api/admin/config/detail
  - POST /api/admin/config/update

## 已验证数据

- 门店总数：3
- 员工总数：3
- 今日巡店次数：0
- 门店负责人：
  - 东城精品店 / 张强（已停用）
  - 白云批发部 / 刘敏
  - 番禺连锁点 / 张强
- 系统配置：5 条；cleanup_* 内部项由前端隐藏。

## 已验证功能

- 总览页最新包加载正常。
- 员工管理、门店管理、巡店记录、系统设置接口可读。
- 侧边栏品牌为 TT巡店，导航图标已统一为线性 SVG。
- 门店管理每行包含：查看详情、编辑、移交。
- 编辑门店接口已真实写入验证：联系人临时改为“李老板验”，随后恢复为“李老板”。
- 单店移交已真实写入验证：东城精品店从张强临时移交给刘敏，随后移回张强。
- 巡店照片预览已切到真实图片逻辑：详情接口会为云存储 `fileID` 生成 `previewUrl`，前端优先展示真实图片；当前线上 3 条演示巡店记录只有标题/备注/色块字段，没有真实 `url/fileID`，因此页面显示“图片暂不可预览”。
- 操作日志管理已上线只读页面：`/api/admin/log/page` 聚合 `store_transfer_logs` 和预留的 `operation_logs`，前端 `/logs` 页面展示时间、类型、模块、操作人、对象和详情。
- 门店停用/启用能力已上线：后台门店列表每行显示“停用/启用”入口，接口为 `/api/admin/store/status`；停用后小程序门店列表和地图不再返回该门店，且该门店不能继续提交巡店。已按用户指定真实停用门店管理第一家门店“东城精品店”。

## 注意事项

- 真实移交验证新增了 2 条 transfer log，这是预期结果。
- CloudBase 测试域名会出现风险提醒，手工访问时点击“确定访问”即可。
- 不要用 PowerShell Invoke-RestMethod 直接提交中文 JSON 到线上写接口；中文写入建议使用 Node fetch，并显式设置 `Content-Type: application/json; charset=utf-8`。
- CloudBase 静态托管可能有数分钟 CDN 缓存；查看最新页面时使用带版本号 URL 或硬刷新。

## 演示路径

1. 登录后台。
2. 查看总览页数据和快捷操作。
3. 进入员工管理，查看员工列表。
4. 进入门店管理，演示查看详情、编辑弹窗、单店移交入口。
5. 在门店管理查看停用/启用入口；真实停用需先确认具体门店。
6. 进入巡店记录，查看记录和照片入口。
7. 进入操作日志，查看移交日志和搜索筛选。
8. 进入系统设置，查看紧凑规则配置布局。

## 2026-05-13 增量验证

- adminHttpGateway 已重新部署，包含巡店照片 `previewUrl` 生成逻辑。
- admin-web 静态托管已重新部署，最新页面参数可用：`?v=photo-preview-prod-20260513#/visits`。
- 线上只读接口验证：
  - `/api/admin/visit/page` 返回 3 条巡店记录。
  - `/api/admin/visit/detail?visitId=1011` 返回 3 张照片，已带 `previewUrl` 字段。
  - 当前演示照片缺少真实 `url/fileID`，所以 `previewUrl` 为空；需要新增一条真实上传照片的巡店记录后，才能端到端看到实际图片。

## 2026-05-13 操作日志增量验证

- adminHttpGateway 已重新部署，包含 `/api/admin/log/page`。
- admin-web 静态托管已重新部署，最新页面参数可用：`?v=logs-prod-20260513#/logs`。
- 线上只读接口验证：
  - `/api/admin/log/page` 返回 3 条操作日志。
  - 最新日志为 2026-05-12 08:30 东城精品店移交验证记录。
  - `/api/admin/visit/page` 复测返回 3 条巡店记录，确认网关其他已验证接口恢复正常。
- 页面验证：
  - `/logs` 页面可打开，侧边栏出现“操作日志”。
  - 页面统计显示日志总数 3、移交日志 3、操作人 1。
  - 表格展示 2 条线上移交验证日志和 1 条种子移交日志。
  - 浏览器控制台无 error；截图采集接口超时，本次以 DOM 快照和只读接口结果作为页面验证依据。

## 2026-05-13 门店停用/启用增量验证

- adminHttpGateway 已重新部署，包含 `/api/admin/store/status`。
- 小程序侧 `storeList`、`mapStores`、`storeDetail`、`visitCreate` 已重新部署，确保停用规则在小程序侧生效。
- admin-web 静态托管已重新部署，最新页面参数可用：`?v=store-status-prod-20260513#/stores`。
- 真实停用前安全验证：
  - 使用不存在的门店 ID 调用 `/api/admin/store/status`，返回 `STORE_STATUS_FAILED / 门店不存在`，确认路由可达且未命中真实门店写入。
  - `/api/admin/store/page` 当时返回 3 家门店，状态均为“超 7 天未巡”，确认能力上线阶段未误停用任何线上门店。
- 页面验证：
  - `/stores` 页面可打开，门店列表每行出现“停用”入口。
  - 浏览器控制台无 error。
  - 点击停用按钮时浏览器截图/点击通道超时，本次未执行确认提交；真实写入前仍需确认具体门店和是否回滚。

## 2026-05-13 东城精品店停用验证

- 用户指定停用门店管理第一家门店。
- 已真实写入：
  - 目标门店：东城精品店（id=1）。
  - 停用前状态：超 7 天未巡。
  - 停用后状态：已停用。
  - 操作日志新增 1 条：`门店状态 / 停用门店 / 东城精品店`，时间为 2026-05-13 12:30。
- 线上读回验证：
  - `/api/admin/store/page` 返回 3 家门店，东城精品店状态为“已停用”。
  - `storeList` 云函数返回 2 家门店，不包含东城精品店。
  - `mapStores` 云函数返回 2 家门店，不包含东城精品店。
  - `storeDetail(storeId=1)` 返回 `STORE_NOT_FOUND`。
- 未做自动回滚；如需恢复，调用 `/api/admin/store/status` 将 id=1 状态改为“正常跟进”。

## 2026-05-13 首页停用过滤修复

- 问题：东城精品店停用后，门店管理列表不再显示，但小程序首页“今日重点任务”和统计仍包含停用门店。
- 根因：`getDashboardOverview()` 使用可见门店集合计算首页统计和重点任务，但未排除 `statusText/status = 已停用`。
- 修复：
  - `getDashboardOverview()` 已过滤停用门店。
  - 已重新同步并部署 `dashboardOverview` 云函数。
  - 已重新部署 `adminHttpGateway`，避免后台总览同类统计继续包含停用门店。
- 线上读回验证：
  - `dashboardOverview` 返回 `totalStores=2`、`overdueCount=2`。
  - `overdueStores` 为白云批发部、番禺连锁点。
  - `recentStore` 为白云批发部。
  - 返回结果不包含东城精品店。

## 2026-05-13 张强账号恢复

- 问题：小程序员工登录页使用 `zhangqiang / 123456` 登录张强账号时报“账号或密码不正确”。
- 原因：后台员工保存逻辑在编辑员工且未传 `account/password` 时，会按手机号重新生成默认账号，导致原试用账号失效。
- 已修复：
  - 张强账号已恢复为 `zhangqiang / 123456`。
  - `saveAdminUser()` 已改为：编辑已有员工且未传 `account/password` 时保留原账号密码。
  - 已部署 `adminHttpGateway`、`adminUserSave`、`miniLogin`。
- 验证：
  - `miniLogin` 使用 `zhangqiang / 123456 / EMPLOYEE` 返回成功。
  - 再次调用后台员工保存接口且不传账号密码后，`miniLogin` 仍返回成功，确认不会再次被编辑动作改坏。

## 2026-05-13 阶段收尾

- 本阶段目标已收口：
  - 图片真实预览逻辑已上线。
  - 操作日志管理已上线。
  - 门店停用/启用已上线。
  - 东城精品店已按用户指定真实停用，未回滚。
  - 首页统计和重点任务已排除停用门店。
  - 张强员工账号已恢复为 `zhangqiang / 123456`。
- 当前线上关键状态：
  - 后台包：`assets/index-Dj3tj0bx.js`、`assets/index-CuqR6G73.css`。
  - 后台登录：`admin / 123456`。
  - 小程序员工登录：`zhangqiang / 123456`。
  - 东城精品店：后台可见，状态为“已停用”；小程序列表、地图、详情和首页不再展示。
  - `dashboardOverview` 返回 `totalStores=2`、`overdueCount=2`。
- 收尾检查：
  - 已清理下一阶段误开始的本地半成品注册/账号字段代码，未部署、未写线上数据。
  - 本地 `npm.cmd run smoke` 通过。

## 下一阶段计划：正式账号体系

### 目标

- 小程序登录页进入正式态：
  - 移除“试用账号”和“登录说明”区域。
  - 增加“注册账号”入口。
  - 自助注册只允许创建普通员工账号，不开放代理管理员注册。
- 后台员工管理显式维护账号：
  - 员工列表显示账号。
  - 新增员工时可同时创建账号和密码。
  - 编辑员工时可修改账号；密码留空表示不修改，填写则重置密码。
  - 后端校验账号唯一、手机号唯一、密码长度。
- 保持权限安全：
  - 小程序注册账号默认 `roleCode=EMPLOYEE`、状态“启用”或按产品决策设为“待审核”。
  - 代理管理员账号只能由后台创建或修改。

### 建议实施顺序

1. 后端能力
   - 新增 `miniRegister` 云函数。
   - 扩展 `saveAdminUser()` 的账号/密码保存与唯一性校验。
   - `listAdminUsers()` 返回 `account`，但不返回密码明文。
2. 小程序登录页
   - 删除 demo 区域。
   - 增加登录/注册切换或注册弹窗。
   - 注册成功后可直接登录，或提示返回登录页。
3. 后台员工管理
   - 列表增加账号列。
   - 新增/编辑弹窗增加账号、密码字段。
   - 编辑密码字段显示为“留空不修改”。
4. 验证
   - 注册一个临时普通员工账号并登录。
   - 后台新增一个临时员工账号并登录。
   - 后台编辑员工基础信息不应改变账号密码。
   - 后台重置密码后旧密码失效、新密码可登录。
   - 清理或停用临时验证账号。

### 风险边界

- 注册和新增员工都会写入 `users` 集合，验证前需要确认是否允许创建临时账号。
- 不建议在小程序端开放代理管理员注册。
- 当前系统仍是明文密码字段，下一阶段只做显式管理；如要升级密码哈希，应单独作为安全专项处理。

## 2026-05-14 正式账号体系上线进展

- 已完成并部署：
  - 小程序登录页移除“试用账号”和“登录说明”区域。
  - 小程序登录页新增注册入口，自助注册固定创建普通员工账号。
  - 新增 `miniRegister` 云函数，并加入小程序云函数部署配置。
  - 后台员工列表显示账号。
  - 后台新增员工可填写账号和密码。
  - 后台编辑员工可修改账号；密码留空不修改，填写则重置密码。
  - 后端校验账号唯一、手机号唯一、密码长度。
  - 后台当前账号文案已区分为“后台系统管理员”，避免和小程序端“代理管理员”混淆。
  - 系统设置页新增后台系统管理员修改自己密码入口。
  - 兼容旧登录态：本地存储中旧角色仍为“代理管理员”时，后台侧栏会按 `admin / 9001` 归一显示为“后台系统管理员”。
- 已部署云函数：
  - `miniRegister`
  - `adminHttpGateway`
  - `adminUserSave`
  - `miniLogin`
  - 以及 `cloudbaserc.json` 中的既有小程序主链路函数。
- 当前后台线上包：
  - JS：`assets/index-DJBgILTc.js`
  - CSS：`assets/index-CuqR6G73.css`
- 无写入线上验证：
  - `/api/admin/login` 使用 `admin / 123456` 返回成功，角色为“后台系统管理员”，账号为 `admin`。
  - `/api/admin/user/page` 可读回员工账号字段，`zhangqiang` 记录返回 `account=zhangqiang`。
  - `/api/admin/password/update` 使用错误原密码返回 `ADMIN_PASSWORD_UPDATE_FAILED`，未修改密码。
  - `miniRegister` 空参数调用返回 `REGISTER_FAILED / 姓名、手机号、区域、账号和密码不能为空`，未创建账号。
  - `/api/admin/dashboard/overview` 仍返回 `totalStores=2`、`overdueCount=2`。
  - 静态托管页面带版本号 `?v=account-system-fix-20260514` 已读到新 JS 包。
- 真实写入验证已在下一节完成，临时账号已停用，后台系统管理员密码已恢复。

## 2026-05-14 正式账号体系真实写入验证

- 真实写入影响：
  - 创建临时普通员工账号 `tmp_reg_20260514a`，手机号 `13605140001`，来源为小程序自助注册。
  - 创建临时普通员工账号 `tmp_admin_20260514a`，手机号 `13605140002`，来源为后台新增员工。
  - 临时修改后台系统管理员密码为 `AdminTmp123456`，随后已恢复为 `123456`。
  - 验证结束后已把两个临时员工账号状态改为“停用”，未删除记录。
- 验证结果：
  - `miniRegister` 创建 `tmp_reg_20260514a` 成功，返回 `role=EMPLOYEE / roleLabel=普通员工`。
  - `miniLogin` 使用 `tmp_reg_20260514a / Temp123456 / EMPLOYEE` 登录成功。
  - 后台新增员工 `tmp_admin_20260514a / Temp123456` 成功，返回员工 id `5`。
  - 后台编辑 `tmp_admin_20260514a` 且不传密码后，`Temp123456` 仍可登录。
  - 后台重置 `tmp_admin_20260514a` 密码为 `Reset123456` 后，旧密码 `Temp123456` 登录失败，新密码登录成功。
  - 后台系统管理员改密验证成功：改为临时密码后旧密码失败、临时密码成功；随后恢复为 `123456`，恢复后登录成功，角色仍为“后台系统管理员”。
  - `tmp_reg_20260514a` 和 `tmp_admin_20260514a` 已停用；停用后再登录均返回 `INVALID_LOGIN / 当前账号已被禁用`。
- 最终复查：
  - 后台 `admin / 123456` 登录成功。
  - 张强账号仍为 `zhangqiang`。
  - `/api/admin/dashboard/overview` 仍返回 `totalStores=2`、`overdueCount=2`。

## 2026-05-14 正式账号体系阶段收尾

- 本阶段目标已收口：
  - 小程序登录页已进入正式态：无“试用账号”和“登录说明”，提供注册入口。
  - 自助注册只创建普通员工账号，不开放代理管理员注册。
  - 后台员工管理已显示账号，并支持新增账号密码、编辑账号、密码留空不修改、填写则重置。
  - 后端已校验账号唯一、手机号唯一、密码长度。
  - 后台系统管理员已和小程序端代理管理员区分，侧栏当前账号显示为“后台系统管理员”。
  - 系统设置页已支持后台系统管理员修改自己的密码。
  - 员工状态为“停用”时，小程序登录会拒绝并返回“当前账号已被禁用”。
- 当前线上关键状态：
  - 后台页面：https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/?v=account-system-final-20260514#/settings
  - 后台 API：https://cloudbase-d7ggzkclr1e1e935d-1424569295.ap-shanghai.app.tcloudbase.com
  - 后台包：`assets/index-DJBgILTc.js`、`assets/index-CuqR6G73.css`
  - 后台登录：`admin / 123456`
  - 小程序员工登录：`zhangqiang / 123456`
  - 临时账号 `tmp_reg_20260514a`、`tmp_admin_20260514a` 已于 2026-05-14 清理删除。
- 最终复查：
  - `miniRegister`、`miniLogin`、`adminUserSave`、`adminHttpGateway` 均为“部署完成”。
  - 线上 `admin / 123456` 登录成功，角色为“后台系统管理员”。
  - 线上 `zhangqiang / 123456 / EMPLOYEE` 登录成功。
  - 线上 `tmp_reg_20260514a`、`tmp_admin_20260514a` 已删除，登录均返回 `INVALID_LOGIN / 账号或密码不正确`。
  - 线上 `/api/admin/dashboard/overview` 仍返回 `totalStores=2`、`overdueCount=2`。
  - 线上错误原密码改密返回 `ADMIN_PASSWORD_UPDATE_FAILED`，不会修改密码。
  - 静态托管页面已读到 `assets/index-DJBgILTc.js`。
- 本地收尾检查：
  - `admin-web` 生产构建通过。
  - server smoke 通过。
  - 后端共享层、关键云函数、小程序登录页和同步后的云函数副本均通过 `node --check`。
  - 小程序登录页和后台源码未再出现“试用账号”“登录说明”“具备后台管理权限的人数”等旧误导文案。

## 2026-05-14 测试脏数据清理

- 已按用户要求清理线上测试数据：
  - 删除 `users` 集合中的临时账号 `tmp_reg_20260514a`、`tmp_admin_20260514a`。
  - 删除 2 条 2026-05-12 单店移交回滚验证日志。
  - 删除 `system_configs` 中的内部清理标记 `cleanup_confirmed_test_data_20260503`。
  - 保留东城精品店停用日志，因为它对应当前真实停用状态；仅将详情中的“线上验证”字样改为业务描述。
- 清理后线上复查：
  - 后台员工列表返回 3 人：张强、刘敏、周涛。
  - `miniLogin` 使用两个临时账号登录均返回 `INVALID_LOGIN / 账号或密码不正确`。
  - `miniLogin` 使用 `zhangqiang / 123456 / EMPLOYEE` 登录成功。
  - `/api/admin/log/page` 返回 2 条日志，无测试关键词候选。
  - `/api/admin/config/detail` 返回 5 条配置，无测试关键词候选。
  - 员工、门店、巡店、日志、配置只读扫描均无 `tmp/test/临时/测试/20260514/1360514000` 等测试候选。
  - `/api/admin/dashboard/overview` 返回 `totalStores=2`、`totalUsers=3`、`overdueCount=2`。

## 当前最终演示入口和口径（2026-05-17）

- 后台页面：https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/?v=stability-security-photo-20260517#/settings
- 后台 API：https://cloudbase-d7ggzkclr1e1e935d-1424569295.ap-shanghai.app.tcloudbase.com
- 后台包：`assets/index-CUL4XA3x.js`、`assets/index-BGAGY3zw.css`
- 后台登录：`admin / 123456`，角色显示为“后台系统管理员”。
- 小程序员工登录：`zhangqiang / 123456 / EMPLOYEE`。
- 当前线上数据基线：
  - 员工 3 人：张强、刘敏、周涛。
  - 后台门店列表 3 家，其中东城精品店为“已停用”。
  - 小程序首页和门店列表只展示 2 家启用门店；真实图片巡店验证后，`dashboardOverview` 为 `totalStores=2`、`totalUsers=3`、`overdueCount=1`、`normalCount=1`。
  - 操作日志 5 条；系统配置接口对后台只返回 4 条业务配置，内部后台密码配置不再暴露。
  - 测试临时账号和回滚验证日志已清理。
- 演示注意事项：
  - CloudBase 测试域名如出现风险提醒，手工点击“确定访问”即可继续。
  - 线上中文写接口不要用 PowerShell `Invoke-RestMethod` 直接提交 JSON；优先使用 Node `fetch`，并设置 `Content-Type: application/json; charset=utf-8`。
  - 删除、停用、清理类动作必须先确认具体对象和影响范围。

## 2026-05-17 稳定性、安全与图片证据收口

- 已完成线上只读复验：
  - `admin / 123456` 登录成功，角色为“后台系统管理员”。
  - `zhangqiang / 123456 / EMPLOYEE` 小程序登录成功。
  - 员工、门店、巡店、日志、配置接口复查无测试脏数据候选。
- 已完成账号安全最小加固：
  - 后台系统管理员密码和员工密码改为 `pbkdf2_sha256` 哈希存储。
  - 旧明文密码在登录或改密成功后迁移为哈希。
  - 线上只做哈希前缀计数验证，未输出密码或哈希值。
  - `/api/admin/config/detail` 不再返回内部后台密码配置。
- 已补齐关键写操作日志：
  - 后台系统管理员改密、系统设置更新、员工新增/编辑/重置密码、门店编辑、小程序自助注册都会写入操作日志。
  - 线上复验产生 1 条系统设置更新日志和 2 条后台系统管理员改密日志。
- 已完成门店删除风险检查：
  - 新增 `adminStoreDeleteCheck` 云函数，并接入 `adminHttpGateway` 的 `POST /api/admin/store/delete-check`。
  - 后台门店列表新增“删除检查”按钮和风险弹窗。
  - 线上检查门店 `id=1` 返回 `canDelete=false`，阻断项包含巡店记录、操作记录和当前归属员工。
  - 结论口径：建议保留记录，并使用停用/启用管理门店生命周期。
- 已完成真实图片端到端证据：
  - 上传真实图片到静态托管：`https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/evidence/visit-photo-20260517.png`。
  - 通过 `visitCreate` 创建真实巡店记录 `visitRecordId=1032`，门店为“白云批发部”，照片数为 1。
  - `/api/admin/visit/detail?visitId=1032` 返回 `photoCount=1`，`previewUrl` 指向上述图片。
  - 图片 URL 读回为 `200 / image/png`。
- 已完成构建、部署和前端验证：
  - 使用 `scripts/build-production.ps1` 指定线上 API 重新构建后台，避免生产包回退到 `127.0.0.1:8080`。
  - 静态托管部署成功，线上首页已读到 `assets/index-CUL4XA3x.js` 和 `assets/index-BGAGY3zw.css`。
  - 使用本机 Chrome 复用已有浏览器，在本地生产包 + 线上 API 下完成后台登录、门店页、删除检查弹窗验证，控制台无错误。

## 2026-05-18 全链路复验与清理

- 线上后台回归抽查：
  - 后台页面仍引用 `assets/index-CUL4XA3x.js` 和 `assets/index-BGAGY3zw.css`，未回退到本地 API。
  - `admin / 123456` 登录成功。
  - 员工、门店、巡店、日志、设置接口均可读；员工接口不返回密码字段，设置接口不返回内部后台密码配置。
  - `dashboardOverview` 返回 `totalStores=2`、`totalUsers=3`、`todayVisitCount=0`、`overdueCount=1`、`normalCount=1`。`todayVisitCount=0` 是 2026-05-18 日期滚动后的正常状态。
- 小程序端联动复验：
  - 线上 `miniLogin` 云函数使用 `zhangqiang / 123456 / EMPLOYEE` 登录成功。
  - 线上 `miniLogin` 云函数使用 `liumin / 123456 / EMPLOYEE` 登录成功。
  - 线上 `storeList` 云函数只返回 2 家启用门店：白云批发部、番禺连锁点；东城精品店未出现在小程序门店列表。
  - 线上 `dashboardOverview` 云函数与后台总览一致。
- 账号体系安全复验：
  - 临时创建员工 `tmp_verify_20260518a`，验证新增后可登录。
  - 后台重置密码后，旧密码返回 `INVALID_LOGIN / 账号或密码不正确`，新密码登录成功。
  - 停用该临时员工后，登录返回 `INVALID_LOGIN / 当前账号已被禁用`。
  - 仅做哈希前缀计数验证，未输出密码或哈希值。
  - 验证结束后已删除临时员工 1 条，并删除其新增、重置、停用产生的操作日志 3 条；复查 `tmp_verify_20260518a` 员工和日志均为 0。
- 操作日志覆盖复查：
  - 代码层覆盖后台系统管理员改密、系统设置更新、员工新增/编辑/重置密码、门店编辑、门店停用/启用、小程序自助注册。
  - 门店移交记录来自 `store_transfers`，后台日志页会合并展示为“门店移交”。
  - 线上当前保留日志总数为 5；包含账号安全、系统配置、门店状态和门店移交。员工验证日志已按清理要求删除，不保留测试痕迹。
- 门店生命周期复查：
  - 3 家门店删除检查均返回 `canDelete=false`。
  - 东城精品店阻断项：已有巡店记录、已有操作记录、当前归属员工。
  - 白云批发部和番禺连锁点阻断项：已有巡店记录、当前归属员工。
  - 当前策略继续保持：有历史数据的门店不做物理删除，使用停用/启用管理生命周期。
- 图片证据链复查：
  - `/api/admin/visit/detail?visitId=1032` 返回 `photoCount=1`。
  - `previewUrl` 指向 `https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/evidence/visit-photo-20260517.png`。
  - 图片 URL 读回为 `200 / image/png`，大小 2584 字节。
  - 后台巡店页代码已有图片点击打开、加载失败兜底和无图兜底。
- 生产构建防呆：
  - `admin-web/package.json` 新增 `build:production` 脚本，固定调用 `scripts/build-production.ps1` 并指定线上 API。
  - `npm run build:production` 已通过，产物仍为 `assets/index-CUL4XA3x.js` 和 `assets/index-BGAGY3zw.css`。
- 清理结果：
  - 已删除本轮临时 JSON、临时 CloudBase CLI tarball、解压目录和临时 CLI JS。
  - 已删除历史 `.playwright-cli` 截图/日志缓存目录。
  - 已删除本轮 `npx` 生成的 CloudBase CLI 临时缓存目录。
  - `%LOCALAPPDATA%\ms-playwright` 未发现本项目残留浏览器目录。
