const path = require('path')

function loadFunction(name) {
  return require(path.join(__dirname, '..', 'cloudfunctions', name, 'index.js')).main
}

async function main() {
  const miniLogin = loadFunction('miniLogin')
  const storeCreate = loadFunction('storeCreate')
  const storeList = loadFunction('storeList')
  const storeDetail = loadFunction('storeDetail')
  const visitCreate = loadFunction('visitCreate')
  const adminUserSave = loadFunction('adminUserSave')
  const adminStorePage = loadFunction('adminStorePage')
  const adminStoreTransfer = loadFunction('adminStoreTransfer')
  const configDetail = loadFunction('configDetail')
  const configUpdate = loadFunction('configUpdate')

  const outputs = {}

  outputs.login = await miniLogin({
    account: 'zhangqiang',
    password: '123456',
    role: 'EMPLOYEE'
  })

  outputs.createdStore = await storeCreate({
    name: '冒烟测试门店',
    contactPhone: '13600008888',
    contactName: '测试老板',
    address: '广州冒烟测试路 18 号',
    latitude: 23.12911,
    longitude: 113.264385,
    accuracy: 30,
    uploadedPhotos: [
      {
        label: '门头照',
        url: 'cloud://demo/store-1.jpg',
        fileID: 'cloud://demo/store-1.jpg',
        cloudPath: 'binglang/store-create/store-1.jpg',
        size: 1024
      }
    ]
  })

  const createdStoreId = outputs.createdStore.data.id

  outputs.storeList = await storeList({
    keyword: '冒烟测试门店'
  })

  outputs.storeDetailBeforeVisit = await storeDetail({
    storeId: createdStoreId
  })

  outputs.visit = await visitCreate({
    storeId: createdStoreId,
    selectedPhotos: [
      {
        label: '陈列照',
        url: 'cloud://demo/visit-1.jpg',
        fileID: 'cloud://demo/visit-1.jpg',
        cloudPath: 'binglang/visit/visit-1.jpg',
        size: 2048
      }
    ],
    latitude: 23.12921,
    longitude: 113.264485,
    accuracy: 20,
    locationText: '已获取当前位置：23.129210, 113.264485',
    remark: '冒烟测试巡店'
  })

  outputs.storeDetailAfterVisit = await storeDetail({
    storeId: createdStoreId
  })

  outputs.savedUser = await adminUserSave({
    account: 'smoke_user',
    password: '123456',
    name: '冒烟测试员工',
    phone: '13600009999',
    region: '广州测试区',
    role: '普通员工',
    status: '启用'
  })

  outputs.configBefore = await configDetail({})
  const updatedSettings = outputs.configBefore.data.map((item, index) =>
    index === 3 ? { ...item, value: '12' } : item
  )
  outputs.configUpdated = await configUpdate({
    settings: updatedSettings
  })

  outputs.adminStorePage = await adminStorePage({
    keyword: '冒烟测试门店'
  })

  outputs.transferred = await adminStoreTransfer({
    storeIds: [createdStoreId],
    fromUserId: 1,
    targetUserId: 3,
    reason: '冒烟测试移交',
    operatedBy: '系统管理员'
  })

  console.log(
    JSON.stringify(
      {
        loginSuccess: outputs.login.success,
        createdStoreSuccess: outputs.createdStore.success,
        createdStoreCount: outputs.storeList.data.length,
        createdStoreLocationSaved: outputs.createdStore.data.latitude === 23.12911,
        visitSuccess: outputs.visit.success,
        visitLocationSaved: outputs.visit.data.latitude === 23.12921,
        visitRecordCount: outputs.storeDetailAfterVisit.data.visitRecords.length,
        visitPhotoSaved: outputs.storeDetailAfterVisit.data.visitRecords[0].photos[0].url === 'cloud://demo/visit-1.jpg',
        savedUserSuccess: outputs.savedUser.success,
        updatedZoomValue: outputs.configUpdated.data.settings[3].value,
        adminStoreFound: outputs.adminStorePage.data.total,
        transferSuccess: outputs.transferred.success
      },
      null,
      2
    )
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
