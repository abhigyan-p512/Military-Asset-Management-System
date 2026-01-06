const { EntitySchema } = require('typeorm');

const ActionType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  VIEW: 'view',
  TRANSFER: 'transfer',
  ASSIGN: 'assign',
  EXPEND: 'expend',
  PURCHASE: 'purchase'
};

const EntityType = {
  USER: 'user',
  BASE: 'base',
  ASSET: 'asset',
  PURCHASE: 'purchase',
  TRANSFER: 'transfer',
  ASSIGNMENT: 'assignment',
  EXPENDITURE: 'expenditure'
};

class AuditLog {
  constructor() {
    this.id = undefined;
    this.actionType = undefined;
    this.entityType = undefined;
    this.entityId = undefined;
    this.userId = undefined;
    this.username = undefined;
    this.oldValues = undefined;
    this.newValues = undefined;
    this.ipAddress = undefined;
    this.userAgent = undefined;
    this.notes = undefined;
    this.timestamp = undefined;
  }
}

const AuditLogSchema = new EntitySchema({
  name: 'AuditLog',
  target: AuditLog,
  tableName: 'audit_logs',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid'
    },
    actionType: {
      type: 'enum',
      enum: ActionType
    },
    entityType: {
      type: 'enum',
      enum: EntityType
    },
    entityId: {
      type: 'uuid',
      nullable: true
    },
    userId: {
      type: 'uuid',
      nullable: true
    },
    username: {
      type: 'varchar',
      nullable: true
    },
    oldValues: {
      type: 'jsonb',
      nullable: true
    },
    newValues: {
      type: 'jsonb',
      nullable: true
    },
    ipAddress: {
      type: 'varchar',
      nullable: true
    },
    userAgent: {
      type: 'varchar',
      nullable: true
    },
    notes: {
      type: 'varchar',
      nullable: true
    },
    timestamp: {
      type: 'timestamp',
      createDate: true
    }
  }
});

module.exports = { AuditLog, ActionType, EntityType, AuditLogSchema };
