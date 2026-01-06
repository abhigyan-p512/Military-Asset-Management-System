"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Asset_1 = require("../models/Asset");
const Base_1 = require("../models/Base");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const audit_1 = require("../middleware/audit");
const AuditLog_1 = require("../models/AuditLog");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const { baseId, equipmentType } = req.query;
        const assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
        const filter = {};
        if (baseId)
            filter.baseId = baseId;
        if (equipmentType)
            filter.equipmentType = equipmentType;
        const assets = await assetRepository.find({
            where: filter,
            relations: ['base']
        });
        res.json(assets);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
        const asset = await assetRepository.findOne({
            where: { id: req.params.id },
            relations: ['base']
        });
        if (!asset) {
            res.status(404).json({ error: 'Asset not found' });
            return;
        }
        res.json(asset);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/', auth_1.authenticate, rbac_1.canManageAssets, (0, audit_1.auditLog)(AuditLog_1.ActionType.CREATE, AuditLog_1.EntityType.ASSET), async (req, res) => {
    try {
        const { name, equipmentType, serialNumber, baseId, quantity, unitPrice } = req.body;
        // Validation
        if (!name || !equipmentType || !serialNumber || !baseId) {
            res.status(400).json({ error: 'Name, equipmentType, serialNumber, and baseId are required' });
            return;
        }
        // Validate equipmentType enum
        if (!Object.values(Asset_1.EquipmentType).includes(equipmentType)) {
            res.status(400).json({ error: 'Invalid equipmentType. Must be one of: vehicle, weapon, ammunition, equipment' });
            return;
        }
        const assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
        const baseRepository = database_1.AppDataSource.getRepository(Base_1.Base);
        // Check if base exists
        const base = await baseRepository.findOne({ where: { id: baseId } });
        if (!base) {
            res.status(404).json({ error: 'Base not found' });
            return;
        }
        // Check if serial number already exists for this asset type
        const existingAsset = await assetRepository.findOne({
            where: { serialNumber, equipmentType }
        });
        if (existingAsset) {
            res.status(400).json({ error: 'Asset with this serial number and equipment type already exists' });
            return;
        }
        // Create asset
        const asset = assetRepository.create({
            name,
            equipmentType,
            serialNumber,
            baseId,
            quantity: quantity || 0,
            unitPrice: unitPrice || undefined,
        });
        const savedAsset = await assetRepository.save(asset);
        // Reload with base relation
        const assetWithBase = await assetRepository.findOne({
            where: { id: savedAsset.id },
            relations: ['base']
        });
        res.status(201).json(assetWithBase);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
exports.default = router;
