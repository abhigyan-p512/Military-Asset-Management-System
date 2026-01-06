const { EntitySchema } = require('typeorm');

class Assignment {
  constructor() {
    this.id = undefined;
    this.assetId = undefined;
    this.asset = undefined;
    this.quantity = undefined;
    this.assignedToPersonnel = undefined;
    this.personnelId = undefined;
    this.unit = undefined;
    this.notes = undefined;
    this.assignedById = undefined;
    this.assignedBy = undefined;
    this.assignmentDate = undefined;
    this.returnDate = undefined;
    this.isActive = true;
    this.createdAt = undefined;
    this.updatedAt = undefined;
  }
}

const AssignmentSchema = new EntitySchema({
  name: 'Assignment',
  target: Assignment,
  tableName: 'assignments',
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
    assignedToPersonnel: {
      type: 'varchar'
    },
    personnelId: {
      type: 'varchar',
      nullable: true
    },
    unit: {
      type: 'varchar',
      nullable: true
    },
    notes: {
      type: 'varchar',
      nullable: true
    },
    assignedById: {
      type: 'uuid'
    },
    assignmentDate: {
      type: 'date',
      nullable: true
    },
    returnDate: {
      type: 'date',
      nullable: true
    },
    isActive: {
      type: 'boolean',
      default: true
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
    asset: {
      type: 'many-to-one',
      target: () => require('./Asset').Asset,
      joinColumn: { name: 'assetId' }
    },
    assignedBy: {
      type: 'many-to-one',
      target: () => require('./User').User,
      joinColumn: { name: 'assignedById' }
    }
  }
});

module.exports = { Assignment, AssignmentSchema };
