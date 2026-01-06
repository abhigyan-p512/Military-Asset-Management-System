"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransferController = void 0;
const database_1 = require("../config/database");
const Transfer_1 = require("../models/Transfer");
const Asset_1 = require("../models/Asset");
const typeorm_1 = require("typeorm");
class TransferController {
    constructor() {
        this.transferRepository = database_1.AppDataSource.getRepository(Transfer_1.Transfer);
        this.assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
    }
    async createTransfer(req, res) {
        try {
            const { assetId, fromBaseId, toBaseId, quantity, notes } = req.body;
            const asset = await this.assetRepository.findOne({ where: { id: assetId } });
            if (!asset) {
                res.status(404).json({ error: 'Asset not found' });
                return;
            }
            if (asset.baseId !== fromBaseId) {
                res.status(400).json({ error: 'Asset is not at the specified source base' });
                return;
            }
            if (asset.quantity < quantity) {
                res.status(400).json({ error: 'Insufficient asset quantity' });
                return;
            }
            const transfer = this.transferRepository.create({
                assetId,
                fromBaseId,
                toBaseId,
                quantity,
                notes,
                status: Transfer_1.TransferStatus.PENDING,
                createdById: req.user.id
            });
            const savedTransfer = await this.transferRepository.save(transfer);
            res.status(201).json(savedTransfer);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async completeTransfer(req, res) {
        try {
            const transfer = await this.transferRepository.findOne({
                where: { id: req.params.id },
                relations: ['asset']
            });
            if (!transfer) {
                res.status(404).json({ error: 'Transfer not found' });
                return;
            }
            if (transfer.status !== Transfer_1.TransferStatus.PENDING) {
                res.status(400).json({ error: 'Transfer is not pending' });
                return;
            }
            const asset = transfer.asset;
            if (asset.quantity < transfer.quantity) {
                res.status(400).json({ error: 'Insufficient asset quantity' });
                return;
            }
            // Update asset quantities
            asset.quantity -= transfer.quantity;
            await this.assetRepository.save(asset);
            // Create or update asset at destination base
            const destinationAsset = await this.assetRepository.findOne({
                where: {
                    baseId: transfer.toBaseId,
                    serialNumber: asset.serialNumber,
                    equipmentType: asset.equipmentType
                }
            });
            if (destinationAsset) {
                destinationAsset.quantity += transfer.quantity;
                await this.assetRepository.save(destinationAsset);
            }
            else {
                const newAsset = this.assetRepository.create({
                    name: asset.name,
                    equipmentType: asset.equipmentType,
                    serialNumber: asset.serialNumber,
                    baseId: transfer.toBaseId,
                    quantity: transfer.quantity,
                    unitPrice: asset.unitPrice
                });
                await this.assetRepository.save(newAsset);
            }
            transfer.status = Transfer_1.TransferStatus.COMPLETED;
            const savedTransfer = await this.transferRepository.save(transfer);
            res.json(savedTransfer);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async getTransfers(req, res) {
        try {
            const { fromBaseId, toBaseId, startDate, endDate, status } = req.query;
            const filter = {};
            if (fromBaseId)
                filter.fromBaseId = fromBaseId;
            if (toBaseId)
                filter.toBaseId = toBaseId;
            if (status)
                filter.status = status;
            if (startDate && endDate) {
                filter.transferDate = (0, typeorm_1.Between)(new Date(startDate), new Date(endDate));
            }
            const transfers = await this.transferRepository.find({
                where: filter,
                relations: ['asset', 'fromBase', 'toBase', 'createdBy'],
                order: { transferDate: 'DESC' }
            });
            res.json(transfers);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async getTransferById(req, res) {
        try {
            const transfer = await this.transferRepository.findOne({
                where: { id: req.params.id },
                relations: ['asset', 'fromBase', 'toBase', 'createdBy']
            });
            if (!transfer) {
                res.status(404).json({ error: 'Transfer not found' });
                return;
            }
            res.json(transfer);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.TransferController = TransferController;
