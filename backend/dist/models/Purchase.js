"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Purchase = void 0;
const typeorm_1 = require("typeorm");
const Base_1 = require("./Base");
const Asset_1 = require("./Asset");
const User_1 = require("./User");
let Purchase = class Purchase {
};
exports.Purchase = Purchase;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Purchase.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Purchase.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Asset_1.Asset, asset => asset.purchases),
    __metadata("design:type", Asset_1.Asset)
], Purchase.prototype, "asset", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Purchase.prototype, "baseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Base_1.Base, base => base.purchases),
    __metadata("design:type", Base_1.Base)
], Purchase.prototype, "base", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Purchase.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: false,
        transformer: {
            to: (value) => {
                if (value === null || value === undefined) {
                    throw new Error('unitPrice cannot be null or undefined');
                }
                // Convert to string for PostgreSQL decimal type
                return String(value);
            },
            from: (value) => {
                if (value === null || value === undefined) {
                    return null;
                }
                // Convert from string (PostgreSQL returns decimal as string) to number
                return parseFloat(String(value));
            }
        }
    }),
    __metadata("design:type", Number)
], Purchase.prototype, "unitPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: false,
        transformer: {
            to: (value) => {
                if (value === null || value === undefined) {
                    throw new Error('totalAmount cannot be null or undefined');
                }
                // Convert to string for PostgreSQL decimal type
                return String(value);
            },
            from: (value) => {
                if (value === null || value === undefined) {
                    return null;
                }
                // Convert from string (PostgreSQL returns decimal as string) to number
                return parseFloat(String(value));
            }
        }
    }),
    __metadata("design:type", Number)
], Purchase.prototype, "totalAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Purchase.prototype, "supplier", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Purchase.prototype, "invoiceNumber", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Purchase.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, user => user.purchases),
    __metadata("design:type", User_1.User)
], Purchase.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Purchase.prototype, "purchaseDate", void 0);
exports.Purchase = Purchase = __decorate([
    (0, typeorm_1.Entity)('purchases')
], Purchase);
