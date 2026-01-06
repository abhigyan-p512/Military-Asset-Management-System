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
exports.Asset = exports.EquipmentType = void 0;
const typeorm_1 = require("typeorm");
const Base_1 = require("./Base");
const Purchase_1 = require("./Purchase");
const Transfer_1 = require("./Transfer");
const Assignment_1 = require("./Assignment");
const Expenditure_1 = require("./Expenditure");
var EquipmentType;
(function (EquipmentType) {
    EquipmentType["VEHICLE"] = "vehicle";
    EquipmentType["WEAPON"] = "weapon";
    EquipmentType["AMMUNITION"] = "ammunition";
    EquipmentType["EQUIPMENT"] = "equipment";
})(EquipmentType || (exports.EquipmentType = EquipmentType = {}));
let Asset = class Asset {
};
exports.Asset = Asset;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Asset.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Asset.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EquipmentType
    }),
    __metadata("design:type", String)
], Asset.prototype, "equipmentType", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Asset.prototype, "serialNumber", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Asset.prototype, "baseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Base_1.Base, base => base.assets),
    __metadata("design:type", Base_1.Base)
], Asset.prototype, "base", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Asset.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], Asset.prototype, "unitPrice", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Purchase_1.Purchase, purchase => purchase.asset),
    __metadata("design:type", Array)
], Asset.prototype, "purchases", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Transfer_1.Transfer, transfer => transfer.asset),
    __metadata("design:type", Array)
], Asset.prototype, "transfers", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Assignment_1.Assignment, assignment => assignment.asset),
    __metadata("design:type", Array)
], Asset.prototype, "assignments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Expenditure_1.Expenditure, expenditure => expenditure.asset),
    __metadata("design:type", Array)
], Asset.prototype, "expenditures", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Asset.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Asset.prototype, "updatedAt", void 0);
exports.Asset = Asset = __decorate([
    (0, typeorm_1.Entity)('assets')
], Asset);
