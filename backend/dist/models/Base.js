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
exports.Base = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const Asset_1 = require("./Asset");
const Purchase_1 = require("./Purchase");
const Transfer_1 = require("./Transfer");
let Base = class Base {
};
exports.Base = Base;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Base.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], Base.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Base.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Base.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => User_1.User, user => user.base),
    __metadata("design:type", Array)
], Base.prototype, "users", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Asset_1.Asset, asset => asset.base),
    __metadata("design:type", Array)
], Base.prototype, "assets", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Purchase_1.Purchase, purchase => purchase.base),
    __metadata("design:type", Array)
], Base.prototype, "purchases", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Transfer_1.Transfer, transfer => transfer.fromBase),
    __metadata("design:type", Array)
], Base.prototype, "transfersOut", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Transfer_1.Transfer, transfer => transfer.toBase),
    __metadata("design:type", Array)
], Base.prototype, "transfersIn", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Base.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Base.prototype, "updatedAt", void 0);
exports.Base = Base = __decorate([
    (0, typeorm_1.Entity)('bases')
], Base);
