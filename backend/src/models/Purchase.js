const { EntitySchema } = require('typeorm');

class Purchase {
  constructor() {
    this.id = undefined;
    this.assetId = undefined;
    this.asset = undefined;
    this.baseId = undefined;
    this.base = undefined;
    this.quantity = undefined;
    this.unitPrice = undefined;
    this.totalAmount = undefined;
    this.supplier = undefined;
    this.invoiceNumber = undefined;
    this.createdById = undefined;
    this.createdBy = undefined;
    this.purchaseDate = undefined;
  }
}

const PurchaseSchema = new EntitySchema({
  name: 'Purchase',
  target: Purchase,
  tableName: 'purchases',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    assetId: {
      type: 'uuid'
    },
    baseId: {
      type: 'uuid'
    },
    quantity: {
      type: 'int'
    },
    unitPrice: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      nullable: false,
      transformer: {
        to: (value) => {
          if (value === null || value === undefined) {
            throw new Error('unitPrice cannot be null or undefined');
          }
          return String(value);
        },
        from: (value) => {
          if (value === null || value === undefined) {
            return null;
          }
          return parseFloat(String(value));
        }
      }
    },
    totalAmount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      nullable: false,
      transformer: {
        to: (value) => {
          if (value === null || value === undefined) {
            throw new Error('totalAmount cannot be null or undefined');
          }
          return String(value);
        },
        from: (value) => {
          if (value === null || value === undefined) {
            return null;
          }
          return parseFloat(String(value));
        }
      }
    },
    supplier: {
      type: 'varchar',
      nullable: true
    },
    invoiceNumber: {
      type: 'varchar',
      nullable: true
    },
    createdById: {
      type: 'uuid'
    },
    purchaseDate: {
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
    base: {
      type: 'many-to-one',
      target: () => require('./Base').Base,
      joinColumn: { name: 'baseId' }
    },
    createdBy: {
      type: 'many-to-one',
      target: () => require('./User').User,
      joinColumn: { name: 'createdById' }
    }
  }
});

module.exports = { Purchase, PurchaseSchema };
