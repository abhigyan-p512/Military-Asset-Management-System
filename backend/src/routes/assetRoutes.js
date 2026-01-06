const { Router } = require('express');
const { AppDataSource } = require('../config/database');
const { Asset, EquipmentType } = require('../models/Asset');
const { Base } = require('../models/Base');
const { authenticate } = require('../middleware/auth');
const { canManageAssets } = require('../middleware/rbac');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { baseId, equipmentType } = req.query;
    const assetRepository = AppDataSource.getRepository(Asset);
    const filter = {};
    if (baseId) filter.baseId = baseId;
    if (equipmentType) filter.equipmentType = equipmentType;
    const assets = await assetRepository.find({
      where: filter,
      relations: ['base']
    });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const assetRepository = AppDataSource.getRepository(Asset);
    const asset = await assetRepository.findOne({
      where: { id: req.params.id },
      relations: ['base']
    });
    if (!asset) {
      res.status(404).json({ error: 'Asset not found' });
      return;
    }
    res.json(asset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post(
  '/',
  authenticate,
  canManageAssets,
  auditLog(ActionType.CREATE, EntityType.ASSET),
  async (req, res) => {
    try {
      const { name, equipmentType, serialNumber, baseId, quantity, unitPrice } = req.body;

      // Validation
      if (!name || !equipmentType || !serialNumber || !baseId) {
        res.status(400).json({ error: 'Name, equipmentType, serialNumber, and baseId are required' });
        return;
      }

      // Validate equipmentType enum
      if (!Object.values(EquipmentType).includes(equipmentType)) {
        res.status(400).json({ error: 'Invalid equipmentType. Must be one of: vehicle, weapon, ammunition, equipment' });
        return;
      }

      const assetRepository = AppDataSource.getRepository(Asset);
      const baseRepository = AppDataSource.getRepository(Base);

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
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

module.exports = router;

