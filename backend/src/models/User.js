const { EntitySchema } = require('typeorm');

const UserRole = {
  ADMIN: 'admin',
  BASE_COMMANDER: 'base_commander',
  LOGISTICS_OFFICER: 'logistics_officer'
};

class User {
  constructor() {
    this.id = undefined;
    this.username = undefined;
    this.email = undefined;
    this.passwordHash = undefined;
    this.role = UserRole.LOGISTICS_OFFICER;
    this.baseId = undefined;
    this.base = undefined;
    this.purchases = undefined;
    this.transfers = undefined;
    this.assignments = undefined;
    this.firstName = undefined;
    this.lastName = undefined;
    this.createdAt = undefined;
    this.updatedAt = undefined;
  }
}

const UserSchema = new EntitySchema({
  name: 'User',
  target: User,
  tableName: 'users',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    username: {
      type: 'varchar',
      unique: true
    },
    email: {
      type: 'varchar'
    },
    passwordHash: {
      type: 'varchar'
    },
    role: {
      type: 'enum',
      enum: UserRole,
      default: UserRole.LOGISTICS_OFFICER
    },
    baseId: {
      type: 'uuid',
      nullable: true
    },
    firstName: {
      type: 'varchar'
    },
    lastName: {
      type: 'varchar'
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
      joinColumn: { name: 'baseId' },
      nullable: true
    },
    purchases: {
      type: 'one-to-many',
      target: () => require('./Purchase').Purchase,
      inverseSide: 'createdBy'
    },
    transfers: {
      type: 'one-to-many',
      target: () => require('./Transfer').Transfer,
      inverseSide: 'createdBy'
    },
    assignments: {
      type: 'one-to-many',
      target: () => require('./Assignment').Assignment,
      inverseSide: 'assignedBy'
    }
  }
});

module.exports = { User, UserRole, UserSchema };
