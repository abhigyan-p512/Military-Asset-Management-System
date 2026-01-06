"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = require("../models/User");
const Base_1 = require("../models/Base");
const Asset_1 = require("../models/Asset");
const Purchase_1 = require("../models/Purchase");
const Transfer_1 = require("../models/Transfer");
const Assignment_1 = require("../models/Assignment");
const Expenditure_1 = require("../models/Expenditure");
const AuditLog_1 = require("../models/AuditLog");
// Load environment variables first
dotenv_1.default.config();
// Ensure password is always a string
const dbPassword = process.env.DB_PASSWORD;
if (!dbPassword) {
    console.error('\n❌ ERROR: DB_PASSWORD is not set in .env file!');
    console.error('Please create a .env file in the backend directory with your PostgreSQL password.');
    console.error('You can copy .env.example to .env and update the values.\n');
    process.exit(1);
}
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: String(dbPassword).replace(/^["']|["']$/g, ''), // Remove quotes if present
    database: process.env.DB_NAME || 'military_asset_management',
    synchronize: process.env.NODE_ENV === 'development',
    logging: process.env.NODE_ENV === 'development',
    entities: [User_1.User, Base_1.Base, Asset_1.Asset, Purchase_1.Purchase, Transfer_1.Transfer, Assignment_1.Assignment, Expenditure_1.Expenditure, AuditLog_1.AuditLog],
    migrations: ['src/migrations/**/*.ts'],
    subscribers: ['src/subscribers/**/*.ts'],
});
