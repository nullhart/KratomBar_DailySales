import Dexie from 'dexie'

const db = new Dexie('KratomBarSales')

db.version(1).stores({
  // id = primary key; date, paid indexed for future filtering/queries
  sales: 'id, date, paid',
})

export default db
