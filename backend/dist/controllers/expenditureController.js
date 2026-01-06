"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenditureController = void 0;
const database_1 = require("../config/database");
const Expenditure_1 = require("../models/Expenditure");
const Asset_1 = require("../models/Asset");
const typeorm_1 = require("typeorm");
class ExpenditureController {
    constructor() {
        this.expenditureRepository = database_1.AppDataSource.getRepository(Expenditure_1.Expenditure);
        this.assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
    }
    async createExpenditure(req, res) {
        try {
            const { assetId, quantity, reason, operationId, notes } = req.body;
            const asset = await this.assetRepository.findOne({ where: { id: assetId } });
            if (!asset) {
                res.status(404).json({ error: 'Asset not found' });
                return;
            }
            if (asset.quantity < quantity) {
                res.status(400).json({ error: 'Insufficient asset quantity' });
                return;
            }
            const expenditure = this.expenditureRepository.create({
                assetId,
                quantity,
                reason,
                operationId,
                notes,
                createdById: req.user.id
            });
            // Update asset quantity
            asset.quantity -= quantity;
            await this.assetRepository.save(asset);
            const savedExpenditure = await this.expenditureRepository.save(expenditure);
            res.status(201).json(savedExpenditure);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async getExpenditures(req, res) {
        try {
            const { assetId, startDate, endDate } = req.query;
            const filter = {};
            if (assetId)
                filter.assetId = assetId;
            if (startDate && endDate) {
                filter.expenditureDate = (0, typeorm_1.Between)(new Date(startDate), new Date(endDate));
            }
            const expenditures = await this.expenditureRepository.find({
                where: filter,
                relations: ['asset', 'createdBy'],
                order: { expenditureDate: 'DESC' }
            });
            res.json(expenditures);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.ExpenditureController = ExpenditureController;
