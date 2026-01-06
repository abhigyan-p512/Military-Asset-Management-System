const { AppDataSource } = require('../config/database');
const { Expenditure } = require('../models/Expenditure');
const { Asset } = require('../models/Asset');
const { Between } = require('typeorm');

class ExpenditureController {
  constructor() {
    this.expenditureRepository = AppDataSource.getRepository(Expenditure);
    this.assetRepository = AppDataSource.getRepository(Asset);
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
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getExpenditures(req, res) {
    try {
      const { assetId, startDate, endDate } = req.query;
      const filter = {};

      if (assetId) filter.assetId = assetId;
      if (startDate && endDate) {
        filter.expenditureDate = Between(new Date(startDate), new Date(endDate));
      }

      const expenditures = await this.expenditureRepository.find({
        where: filter,
        relations: ['asset', 'createdBy'],
        order: { expenditureDate: 'DESC' }
      });

      res.json(expenditures);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = { ExpenditureController };

