export const employeeList = [
  {
    id: 1,
    account: 'zhangqiang',
    password: '123456',
    name: '张强',
    phone: '13800138000',
    region: '广州天河',
    role: '普通员工',
    status: '启用',
    storeCount: 3,
    visitCount: 28
  },
  {
    id: 2,
    account: 'liumin',
    password: '123456',
    name: '刘敏',
    phone: '13900139000',
    region: '广州白云',
    role: '普通员工',
    status: '启用',
    storeCount: 5,
    visitCount: 31
  },
  {
    id: 3,
    account: 'admin_demo',
    password: '123456',
    name: '周涛',
    phone: '13700137000',
    region: '广州番禺',
    role: '代理管理员',
    status: '启用',
    storeCount: 12,
    visitCount: 76
  }
]

export const storeList = [
  {
    id: 1,
    ownerId: 1,
    name: '东城精品店',
    ownerName: '张强',
    contactName: '李老板',
    phone: '13800138000',
    address: '广州市天河区体育西路 108 号',
    openedAt: '2026-04-01 09:20',
    lastVisitAt: '2026-04-21 16:30',
    status: '正常跟进',
    patrolDays: 1,
    ownerRegion: '广州天河',
    ownerPhone: '13800138000',
    firstPhotoLabel: '门头首照',
    firstPhotoDesc: '开店首日上传 3 张门头与陈列照片，当前展示首张缩略信息。',
    latitude: 23.132441,
    longitude: 113.324862,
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
    ],
    transferLogs: [
      {
        id: 1,
        fromUserId: 3,
        fromUserName: '周涛',
        targetUserId: 1,
        targetUserName: '张强',
        operatedBy: '系统管理员',
        transferredAt: '2026-04-02 10:00',
        reason: '按区域重新划分'
      }
    ]
  },
  {
    id: 2,
    ownerId: 2,
    name: '白云批发部',
    ownerName: '刘敏',
    contactName: '周姐',
    phone: '13900139000',
    address: '广州市白云区机场路 58 号',
    openedAt: '2026-03-25 10:10',
    lastVisitAt: '2026-04-18 10:20',
    status: '需要复巡',
    patrolDays: 4,
    ownerRegion: '广州白云',
    ownerPhone: '13900139000',
    firstPhotoLabel: '店内陈列照',
    firstPhotoDesc: '首店照片主要记录门头、货架和收银台区域。',
    latitude: 23.173812,
    longitude: 113.288451,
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
    ],
    transferLogs: []
  },
  {
    id: 3,
    ownerId: 1,
    name: '番禺连锁点',
    ownerName: '张强',
    contactName: '陈总',
    phone: '13700137000',
    address: '广州市番禺区市桥街 66 号',
    openedAt: '2026-03-16 15:40',
    lastVisitAt: '2026-04-14 09:10',
    status: '超 7 天未巡',
    patrolDays: 8,
    ownerRegion: '广州天河',
    ownerPhone: '13800138000',
    firstPhotoLabel: '开店首照',
    firstPhotoDesc: '该店历史巡店较少，首照可用于核对门头和原始位置。',
    latitude: 22.938653,
    longitude: 113.377119,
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
    ],
    transferLogs: []
  }
]

export const visitRecordList = [
  {
    id: 1011,
    visitedAt: '2026-04-21 16:30',
    employeeId: 1,
    storeId: 1,
    employeeName: '张强',
    storeName: '东城精品店',
    photoCount: 3,
    remark: '补货 12 包，门头陈列完整，老板反馈销量稳定。',
    photos: [
      { id: '1011-1', title: '门头照', note: '门头整洁，招牌清晰。', tone: '#d8b178' },
      { id: '1011-2', title: '货架照', note: '主推区陈列完整。', tone: '#b98a54' },
      { id: '1011-3', title: '收银台照', note: '临期产品已清理。', tone: '#8b5e34' }
    ]
  },
  {
    id: 1021,
    visitedAt: '2026-04-18 10:20',
    employeeId: 2,
    storeId: 2,
    employeeName: '刘敏',
    storeName: '白云批发部',
    photoCount: 4,
    remark: '库存较低，建议 2 天内补一轮货。',
    photos: [
      { id: '1021-1', title: '门头照', note: '门头正常。', tone: '#d2a06a' },
      { id: '1021-2', title: '主货架', note: '库存偏低。', tone: '#c77a44' },
      { id: '1021-3', title: '堆头区', note: '促销位需要补货。', tone: '#9f643e' },
      { id: '1021-4', title: '收银台', note: '陈列可继续优化。', tone: '#7c4d2c' }
    ]
  },
  {
    id: 1031,
    visitedAt: '2026-04-14 09:10',
    employeeId: 1,
    storeId: 3,
    employeeName: '张强',
    storeName: '番禺连锁点',
    photoCount: 2,
    remark: '店内客流一般，建议做一次重点回访。',
    photos: [
      { id: '1031-1', title: '门头照', note: '门头正常，但人流一般。', tone: '#c9a16c' },
      { id: '1031-2', title: '货架照', note: '货架位置已调整。', tone: '#8e6941' }
    ]
  }
]

export const systemSettings = [
  {
    key: '开店最少照片数',
    value: '1 张',
    desc: '控制开店提交流程里至少要上传几张首照。'
  },
  {
    key: '重复门店半径',
    value: '50 米',
    desc: '用来拦截同名且位置过近的重复门店。'
  },
  {
    key: '地图默认中心点',
    value: '广州天河',
    desc: '用于首次打开地图时的默认视角。'
  },
  {
    key: '地图默认缩放级别',
    value: '11',
    desc: '控制地图初始展示范围。'
  }
]
