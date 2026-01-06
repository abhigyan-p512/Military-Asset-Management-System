const { EntitySchema } = require('typeorm');

class Base {
  constructor() {
    this.id = undefined;
    this.name = undefined;
    this.location = undefined;
    this.description = undefined;
    this.users = undefined;
    this.assets = undefined;
    this.purchases = undefined;
    this.transfersOut = undefined;
    this.transfersIn = undefined;
    this.createdAt = undefined;
    this.updatedAt = undefined;
  }
}

const BaseSchema = new EntitySchema({
  name: 'Base',
  target: Base,
  tableName: 'bases',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    name: {
      type: 'varchar',
      unique: true
    },
    location: {
      type: 'varchar'
    },
    description: {
      type: 'varchar',
      nullable: true
    },
    createdAt: {
      type: 'timestamp',
      createDate: true
    },
    updatedAt: {
      type: 'timestamp',
      updateDate: true
    }
  },
  relations: {
    users: {
      type: 'one-to-many',
      target: () => require('./User').User,
      inverseSide: 'base'
    },
    assets: {
      type: 'one-to-many',
      target: () => require('./Asset').Asset,
      inverseSide: 'base'
    },
    purchases: {
      type: 'one-to-many',
      target: () => require('./Purchase').Purchase,
      inverseSide: 'base'
    },
    transfersOut: {
      type: 'one-to-many',
      target: () => require('./Transfer').Transfer,
      inverseSide: 'fromBase'
    },
    transfersIn: {
      type: 'one-to-many',
      target: () => require('./Transfer').Transfer,
      inverseSide: 'toBase'
    }
  }
});

module.exports = { Base, BaseSchema };
