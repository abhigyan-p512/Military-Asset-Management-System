"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignmentController = void 0;
const database_1 = require("../config/database");
const Assignment_1 = require("../models/Assignment");
const Asset_1 = require("../models/Asset");
const typeorm_1 = require("typeorm");
class AssignmentController {
    constructor() {
        this.assignmentRepository = database_1.AppDataSource.getRepository(Assignment_1.Assignment);
        this.assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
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
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async getAssignments(req, res) {
        try {
            const { assetId, isActive, startDate, endDate } = req.query;
            const filter = {};
            if (assetId)
                filter.assetId = assetId;
            if (isActive !== undefined)
                filter.isActive = isActive === 'true';
            if (startDate && endDate) {
                filter.assignmentDate = (0, typeorm_1.Between)(new Date(startDate), new Date(endDate));
            }
            const assignments = await this.assignmentRepository.find({
                where: filter,
                relations: ['asset', 'assignedBy'],
                order: { assignmentDate: 'DESC' }
            });
            res.json(assignments);
        }
        catch (error) {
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
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}
exports.AssignmentController = AssignmentController;
