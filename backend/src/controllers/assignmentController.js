const { AppDataSource } = require('../config/database');
const { Assignment } = require('../models/Assignment');
const { Asset } = require('../models/Asset');
const { Between } = require('typeorm');

class AssignmentController {
  constructor() {
    this.assignmentRepository = AppDataSource.getRepository(Assignment);
    this.assetRepository = AppDataSource.getRepository(Asset);
  }

  async createAssignment(req, res) {
    try {
      const { assetId, quantity, assignedToPersonnel, personnelId, unit, notes, assignmentDate } = req.body;

      const asset = await this.assetRepository.findOne({ where: { id: assetId } });
      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      if (asset.quantity < quantity) {
        res.status(400).json({ error: 'Insufficient asset quantity' });
        return;
      }

      const assignment = this.assignmentRepository.create({
        assetId,
        quantity,
        assignedToPersonnel,
        personnelId,
        unit,
        notes,
        assignmentDate: assignmentDate ? new Date(assignmentDate) : new Date(),
        assignedById: req.user.id,
        isActive: true
      });

      const savedAssignment = await this.assignmentRepository.save(assignment);
      res.status(201).json(savedAssignment);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getAssignments(req, res) {
    try {
      const { assetId, isActive, startDate, endDate } = req.query;
      const filter = {};

      if (assetId) filter.assetId = assetId;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (startDate && endDate) {
        filter.assignmentDate = Between(new Date(startDate), new Date(endDate));
      }

      const assignments = await this.assignmentRepository.find({
        where: filter,
        relations: ['asset', 'assignedBy'],
        order: { assignmentDate: 'DESC' }
      });

      res.json(assignments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async returnAssignment(req, res) {
    try {
      const assignment = await this.assignmentRepository.findOne({
        where: { id: req.params.id },
        relations: ['asset']
      });

      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found' });
        return;
      }

      assignment.isActive = false;
      assignment.returnDate = new Date();
      const savedAssignment = await this.assignmentRepository.save(assignment);
      res.json(savedAssignment);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = { AssignmentController };

