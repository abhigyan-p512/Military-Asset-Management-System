const { EntitySchema } = require('typeorm');

const EquipmentType = {
  VEHICLE: 'vehicle',
  WEAPON: 'weapon',
  AMMUNITION: 'ammunition',
  EQUIPMENT: 'equipment'
};

class Asset {
  constructor() {
    this.id = undefined;
    this.name = undefined;
    this.equipmentType = undefined;
    this.serialNumber = undefined;
    this.baseId = undefined;
    this.base = undefined;
    this.quantity = 0;
    this.unitPrice = undefined;
    this.purchases = undefined;
    this.transfers = undefined;
    this.assignments = undefined;
    this.expenditures = undefined;
    this.createdAt = undefined;
    this.updatedAt = undefined;
  }
}

const AssetSchema = new EntitySchema({
  name: 'Asset',
  target: Asset,
  tableName: 'assets',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    name: {
      type: 'varchar'
    },
    equipmentType: {
      type: 'enum',
      enum: EquipmentType
    },
    serialNumber: {
      type: 'varchar'
    },
    baseId: {
      type: 'uuid'
    },
    quantity: {
      type: 'int',
      default: 0
    },
    unitPrice: {
      type: 'decimal',
      precision: 10,
      scale: 2,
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
    base: {
      type: 'many-to-one',
      target: () => require('./Base').Base,
      joinColumn: { name: 'baseId' }
    },
    purchases: {
      type: 'one-to-many',
      target: () => require('./Purchase').Purchase,
      inverseSide: 'asset'
    },
    transfers: {
      type: 'one-to-many',
      target: () => require('./Transfer').Transfer,
      inverseSide: 'asset'
    },
    assignments: {
      type: 'one-to-many',
      target: () => require('./Assignment').Assignment,
      inverseSide: 'asset'
    },
    expenditures: {
      type: 'one-to-many',
      target: () => require('./Expenditure').Expenditure,
      inverseSide: 'asset'
    }
  }
});

module.exports = { Asset, EquipmentType, AssetSchema };
