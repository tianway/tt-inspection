const MOCK_ROLES = [
  {
    label: '普通员工',
    value: 'EMPLOYEE',
    desc: '只查看并操作自己名下门店和巡店记录。'
  },
  {
    label: '代理管理员',
    value: 'AGENT_ADMIN',
    desc: '可查看全量门店数据，并处理门店移交与查询。'
  }
]

const MOCK_STORES = [
  {
    id: 1,
    name: '东城精品店',
    ownerName: '张强',
    address: '广州市天河区体育西路 108 号',
    latitude: 23.132441,
    longitude: 113.324862,
    contactName: '李老板',
    contactPhone: '13800138000',
    openedAt: '2026-04-01 09:20',
    lastVisitAt: '2026-04-21 16:30',
    patrolDays: 1,
    statusText: '正常跟进',
    firstPhotoLabel: '门头首照',
    firstPhotoDesc: '开店首日上传 3 张门头与陈列照片，当前展示首张缩略信息。',
    visitRecords: [
      {
        id: 1011,
        visitAt: '2026-04-21 16:30',
        remark: '补货 12 包，门头陈列完整，老板反馈销量稳定。',
        photoCount: 3
      },
      {
        id: 1010,
        visitAt: '2026-04-17 11:15',
        remark: '陈列区略乱，已现场整理并提醒补货。',
        photoCount: 2
      }
    ]
  },
  {
    id: 2,
    name: '白云批发部',
    ownerName: '张强',
    address: '广州市白云区机场路 58 号',
    latitude: 23.173812,
    longitude: 113.288451,
    contactName: '周姐',
    contactPhone: '13900139000',
    openedAt: '2026-03-25 10:10',
    lastVisitAt: '2026-04-18 10:20',
    patrolDays: 4,
    statusText: '需要复巡',
    firstPhotoLabel: '店内陈列照',
    firstPhotoDesc: '首店照片主要记录门头、货架和收银台区域。',
    visitRecords: [
      {
        id: 1021,
        visitAt: '2026-04-18 10:20',
        remark: '库存较低，建议 2 天内补一轮货。',
        photoCount: 4
      },
      {
        id: 1020,
        visitAt: '2026-04-10 14:05',
        remark: '老板要求追加促销物料，已记录。',
        photoCount: 2
      }
    ]
  },
  {
    id: 3,
    name: '番禺连锁点',
    ownerName: '张强',
    address: '广州市番禺区市桥街 66 号',
    latitude: 22.938653,
    longitude: 113.377119,
    contactName: '陈总',
    contactPhone: '13700137000',
    openedAt: '2026-03-16 15:40',
    lastVisitAt: '2026-04-14 09:10',
    patrolDays: 8,
    statusText: '超 7 天未巡',
    firstPhotoLabel: '开店首照',
    firstPhotoDesc: '该店历史巡店较少，首照可用于核对门头和原始位置。',
    visitRecords: [
      {
        id: 1031,
        visitAt: '2026-04-14 09:10',
        remark: '店内客流一般，建议做一次重点回访。',
        photoCount: 2
      },
      {
        id: 1030,
        visitAt: '2026-04-03 17:50',
        remark: '首次复巡，货架位置已重新调整。',
        photoCount: 3
      }
    ]
  }
]

const CREATE_STORE_SUGGESTED_PHOTOS = [
  '门头照',
  '货架陈列照',
  '收银台照'
]

const VISIT_PHOTO_SLOTS = [
  '门头近景',
  '陈列区',
  '收银台',
  '补货记录'
]

function getStoreById(id) {
  return MOCK_STORES.find((item) => item.id === Number(id)) || null
}

module.exports = {
  MOCK_ROLES,
  MOCK_STORES,
  CREATE_STORE_SUGGESTED_PHOTOS,
  VISIT_PHOTO_SLOTS,
  getStoreById
}
