const { EntitySchema } = require('typeorm');

class Expenditure {
  constructor() {
    this.id = undefined;
    this.assetId = undefined;
    this.asset = undefined;
    this.quantity = undefined;
    this.reason = undefined;
    this.operationId = undefined;
    this.notes = undefined;
    this.createdById = undefined;
    this.createdBy = undefined;
    this.expenditureDate = undefined;
  }
}

const ExpenditureSchema = new EntitySchema({
  name: 'Expenditure',
  target: Expenditure,
  tableName: 'expenditures',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    assetId: {
      type: 'uuid'
    },
    quantity: {
      type: 'int'
    },
    reason: {
      type: 'varchar',
      nullable: true
    },
    operationId: {
      type: 'varchar',
      nullable: true
    },
    notes: {
      type: 'varchar',
      nullable: true
    },
    createdById: {
      type: 'uuid'
    },
    expenditureDate: {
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
    createdBy: {
      type: 'many-to-one',
      target: () => require('./User').User,
      joinColumn: { name: 'createdById' }
    }
  }
});

module.exports = { Expenditure, ExpenditureSchema };
