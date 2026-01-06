const { EntitySchema } = require('typeorm');

const TransferStatus = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

class Transfer {
  constructor() {
    this.id = undefined;
    this.assetId = undefined;
    this.asset = undefined;
    this.fromBaseId = undefined;
    this.fromBase = undefined;
    this.toBaseId = undefined;
    this.toBase = undefined;
    this.quantity = undefined;
    this.status = TransferStatus.PENDING;
    this.notes = undefined;
    this.createdById = undefined;
    this.createdBy = undefined;
    this.transferDate = undefined;
  }
}

const TransferSchema = new EntitySchema({
  name: 'Transfer',
  target: Transfer,
  tableName: 'transfers',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    assetId: {
      type: 'uuid'
    },
    fromBaseId: {
      type: 'uuid'
    },
    toBaseId: {
      type: 'uuid'
    },
    quantity: {
      type: 'int'
    },
    status: {
      type: 'enum',
      enum: TransferStatus,
      default: TransferStatus.PENDING
    },
    notes: {
      type: 'varchar',
      nullable: true
    },
    createdById: {
      type: 'uuid'
    },
    transferDate: {
      type: 'timestamp',
      createDate: true
    }
  },
  relations: {
    asset: {
      type: 'many-to-one',
      target: () => require('./Asset').Asset,
      joinColumn: { name: 'assetId' }
    },
    fromBase: {
      type: 'many-to-one',
      target: () => require('./Base').Base,
      joinColumn: { name: 'fromBaseId' }
    },
    toBase: {
      type: 'many-to-one',
      target: () => require('./Base').Base,
      joinColumn: { name: 'toBaseId' }
    },
    createdBy: {
      type: 'many-to-one',
      target: () => require('./User').User,
      joinColumn: { name: 'createdById' }
    }
  }
});

module.exports = { Transfer, TransferStatus, TransferSchema };
