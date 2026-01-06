"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const database_1 = require("../config/database");
const Asset_1 = require("../models/Asset");
const Purchase_1 = require("../models/Purchase");
const Transfer_1 = require("../models/Transfer");
const Assignment_1 = require("../models/Assignment");
const Expenditure_1 = require("../models/Expenditure");
const typeorm_1 = require("typeorm");
class DashboardService {
    async getMetrics(baseId, equipmentType, startDate, endDate) {
        const assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
        const purchaseRepository = database_1.AppDataSource.getRepository(Purchase_1.Purchase);
        const transferRepository = database_1.AppDataSource.getRepository(Transfer_1.Transfer);
        const assignmentRepository = database_1.AppDataSource.getRepository(Assignment_1.Assignment);
        const expenditureRepository = database_1.AppDataSource.getRepository(Expenditure_1.Expenditure);
        const assetFilter = {};
        if (baseId)
            assetFilter.baseId = baseId;
        if (equipmentType)
            assetFilter.equipmentType = equipmentType;
        // Get opening balance (sum of all assets at start date or current)
        const openingDate = startDate || new Date('1970-01-01');
        const openingAssets = await assetRepository.find({ where: assetFilter });
        const openingBalance = openingAssets.reduce((sum, asset) => sum + asset.quantity, 0);
        // Get purchases
        const purchaseFilter = {};
        if (baseId)
            purchaseFilter.baseId = baseId;
        if (startDate && endDate) {
            purchaseFilter.purchaseDate = (0, typeorm_1.Between)(startDate, endDate);
        }
        const purchases = await purchaseRepository.find({
            where: purchaseFilter,
            relations: ['asset']
        });
        const purchasesTotal = purchases
            .filter(p => !equipmentType || p.asset.equipmentType === equipmentType)
            .reduce((sum, p) => sum + p.quantity, 0);
        // Get transfers in
        const transfersInFilter = { status: 'completed' };
        if (baseId)
            transfersInFilter.toBaseId = baseId;
        if (startDate && endDate) {
            transfersInFilter.transferDate = (0, typeorm_1.Between)(startDate, endDate);
        }
        const transfersIn = await transferRepository.find({
            where: transfersInFilter,
            relations: ['asset']
        });
        const transfersInTotal = transfersIn
            .filter(t => !equipmentType || t.asset.equipmentType === equipmentType)
            .reduce((sum, t) => sum + t.quantity, 0);
        // Get transfers out
        const transfersOutFilter = { status: 'completed' };
        if (baseId)
            transfersOutFilter.fromBaseId = baseId;
        if (startDate && endDate) {
            transfersOutFilter.transferDate = (0, typeorm_1.Between)(startDate, endDate);
        }
        const transfersOut = await transferRepository.find({
            where: transfersOutFilter,
            relations: ['asset']
        });
        const transfersOutTotal = transfersOut
            .filter(t => !equipmentType || t.asset.equipmentType === equipmentType)
            .reduce((sum, t) => sum + t.quantity, 0);
        // Get assigned
        const assignmentFilter = { isActive: true };
        if (startDate && endDate) {
            assignmentFilter.assignmentDate = (0, typeorm_1.Between)(startDate, endDate);
        }
        const assignments = await assignmentRepository.find({
            where: assignmentFilter,
            relations: ['asset']
        });
        const assignedTotal = assignments
            .filter(a => {
            if (baseId && a.asset.baseId !== baseId)
                return false;
            if (equipmentType && a.asset.equipmentType !== equipmentType)
                return false;
            return true;
        })
            .reduce((sum, a) => sum + a.quantity, 0);
        // Get expended
        const expenditureFilter = {};
        if (startDate && endDate) {
            expenditureFilter.expenditureDate = (0, typeorm_1.Between)(startDate, endDate);
        }
        const expenditures = await expenditureRepository.find({
            where: expenditureFilter,
            relations: ['asset']
        });
        const expendedTotal = expenditures
            .filter(e => {
            if (baseId && e.asset.baseId !== baseId)
                return false;
            if (equipmentType && e.asset.equipmentType !== equipmentType)
                return false;
            return true;
        })
            .reduce((sum, e) => sum + e.quantity, 0);
        // Calculate closing balance
        const closingBalance = openingBalance + purchasesTotal + transfersInTotal - transfersOutTotal - expendedTotal;
        const netMovement = purchasesTotal + transfersInTotal - transfersOutTotal;
        return {
            openingBalance,
            closingBalance,
            netMovement,
            purchases: purchasesTotal,
            transfersIn: transfersInTotal,
            transfersOut: transfersOutTotal,
            assigned: assignedTotal,
            expended: expendedTotal
        };
    }
}
exports.DashboardService = DashboardService;
