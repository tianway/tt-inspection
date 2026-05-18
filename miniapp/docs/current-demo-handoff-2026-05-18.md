# TT巡店当前演示交付口径（2026-05-18）

## 当前入口

- 后台页面：https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/?v=stability-security-photo-20260517#/settings
- 后台 API：https://cloudbase-d7ggzkclr1e1e935d-1424569295.ap-shanghai.app.tcloudbase.com
- 小程序 AppID：`wx7ca2e2e534db2c01`
- 后台当前包：`assets/index-CUL4XA3x.js`、`assets/index-BGAGY3zw.css`

## 演示账号

- 后台系统管理员：`admin / 123456`
- 小程序员工账号：
  - `zhangqiang / 123456`
  - `liumin / 123456`

## 当前数据基线

- 员工 3 人：张强、刘敏、周涛。
- 后台门店列表 3 家，其中东城精品店为“已停用”。
- 小程序门店列表只展示 2 家启用门店：白云批发部、番禺连锁点。
- 总览当前为 `totalStores=2`、`totalUsers=3`、`todayVisitCount=0`、`overdueCount=1`、`normalCount=1`。
- 操作日志 5 条；系统配置接口只返回 4 条业务配置，不返回内部后台密码配置。
- 真实图片证据：`visitRecordId=1032`，照片 URL 为 `https://cloudbase-d7ggzkclr1e1e935d-1424569295.tcloudbaseapp.com/evidence/visit-photo-20260517.png`。

## 已收口能力

- 小程序正式账号登录，停用员工不可登录。
- 后台员工账号管理：新增、编辑账号、重置密码。
- 后台系统管理员与小程序业务角色已区分。
- 后台系统管理员可在设置页修改自身密码。
- 密码已使用 `pbkdf2_sha256` 哈希存储，接口不返回密码字段。
- 操作日志覆盖关键写操作。
- 门店删除检查已上线；有历史数据的门店建议使用停用/启用，不做物理删除。
- 巡店照片详情支持真实图片预览、图片加载失败兜底和无图兜底。

## 演示注意事项

- CloudBase 测试域名如出现风险提醒，点击“确定访问”即可继续。
- 未发布小程序给甲方手机体验时，需要先在微信公众平台添加甲方微信号为体验成员，再发送体验版二维码。
- 删除、停用、清理类动作必须先确认对象和影响范围。
