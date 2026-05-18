# 索引建议

## users

- `phone`
- `roleCode`
- `status`

## stores

- `ownerUserId`
- `name`
- `lastVisitAt`
- `status`
- `ownerUserId + lastVisitAt`

## visit_records

- `storeId`
- `userId`
- `visitAt`
- `storeId + visitAt`

## store_transfer_logs

- `storeId`
- `operatedAt`
- `toUserId`
