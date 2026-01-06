const { DataSource } = require('typeorm');
const dotenv = require('dotenv');
const { UserSchema } = require('../models/User');
const { BaseSchema } = require('../models/Base');
const { AssetSchema } = require('../models/Asset');
const { PurchaseSchema } = require('../models/Purchase');
const { TransferSchema } = require('../models/Transfer');
const { AssignmentSchema } = require('../models/Assignment');
const { ExpenditureSchema } = require('../models/Expenditure');
const { AuditLogSchema } = require('../models/AuditLog');

// Load environment variables first
dotenv.config();

// Ensure password is always a string
const dbPassword = process.env.DB_PASSWORD;
if (!dbPassword) {
  console.error('\n❌ ERROR: DB_PASSWORD is not set in .env file!');
  console.error('Please create a .env file in the backend directory with your PostgreSQL password.');
  console.error('You can copy .env.example to .env and update the values.\n');
  process.exit(1);
}

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: String(dbPassword).replace(/^["']|["']$/g, ''), // Remove quotes if present
  database: process.env.DB_NAME || 'military_asset_management',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [UserSchema, BaseSchema, AssetSchema, PurchaseSchema, TransferSchema, AssignmentSchema, ExpenditureSchema, AuditLogSchema],
  migrations: ['src/migrations/**/*.js'],
  subscribers: ['src/subscribers/**/*.js'],
});

module.exports = { AppDataSource };
