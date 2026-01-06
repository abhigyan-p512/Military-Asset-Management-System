const { AppDataSource } = require('../config/database');
const { Transfer, TransferStatus } = require('../models/Transfer');
const { Asset } = require('../models/Asset');
const { Between } = require('typeorm');

class TransferController {
  constructor() {
    this.transferRepository = AppDataSource.getRepository(Transfer);
    this.assetRepository = AppDataSource.getRepository(Asset);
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
        status: TransferStatus.PENDING,
        createdById: req.user.id
      });

      const savedTransfer = await this.transferRepository.save(transfer);
      res.status(201).json(savedTransfer);
    } catch (error) {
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

      if (transfer.status !== TransferStatus.PENDING) {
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
      } else {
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

      transfer.status = TransferStatus.COMPLETED;
      const savedTransfer = await this.transferRepository.save(transfer);
      res.json(savedTransfer);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getTransfers(req, res) {
    try {
      const { fromBaseId, toBaseId, startDate, endDate, status } = req.query;
      const filter = {};

      if (fromBaseId) filter.fromBaseId = fromBaseId;
      if (toBaseId) filter.toBaseId = toBaseId;
      if (status) filter.status = status;
      if (startDate && endDate) {
        filter.transferDate = Between(new Date(startDate), new Date(endDate));
      }

      const transfers = await this.transferRepository.find({
        where: filter,
        relations: ['asset', 'fromBase', 'toBase', 'createdBy'],
        order: { transferDate: 'DESC' }
      });

      res.json(transfers);
    } catch (error) {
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
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = { TransferController };

