"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseController = void 0;
const database_1 = require("../config/database");
const Base_1 = require("../models/Base");
const User_1 = require("../models/User");
const User_2 = require("../models/User");
class BaseController {
    constructor() {
        this.baseRepository = database_1.AppDataSource.getRepository(Base_1.Base);
        this.userRepository = database_1.AppDataSource.getRepository(User_1.User);
    }
    async getBases(req, res) {
        try {
            const bases = await this.baseRepository.find({
                relations: ['users']
            });
            res.json(bases);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async getBaseById(req, res) {
        try {
            const base = await this.baseRepository.findOne({
                where: { id: req.params.id },
                relations: ['users', 'assets']
            });
            if (!base) {
                res.status(404).json({ error: 'Base not found' });
                return;
            }
            res.json(base);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async createBase(req, res) {
        try {
            const { name, location, description } = req.body;
            if (!name || !location) {
                res.status(400).json({ error: 'Name and location are required' });
                return;
            }
            // Check if base with same name already exists
            const existingBase = await this.baseRepository.findOne({
                where: { name }
            });
            if (existingBase) {
                res.status(400).json({ error: 'Base with this name already exists' });
                return;
            }
            const base = this.baseRepository.create({
                name,
                location,
                description: description || null
            });
            const savedBase = await this.baseRepository.save(base);
            res.status(201).json(savedBase);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async updateBase(req, res) {
        try {
            const { id } = req.params;
            const { name, location, description } = req.body;
            const base = await this.baseRepository.findOne({ where: { id } });
            if (!base) {
                res.status(404).json({ error: 'Base not found' });
                return;
            }
            // Check if name is being changed and if new name already exists
            if (name && name !== base.name) {
                const existingBase = await this.baseRepository.findOne({
                    where: { name }
                });
                if (existingBase) {
                    res.status(400).json({ error: 'Base with this name already exists' });
                    return;
                }
                base.name = name;
            }
            if (location)
                base.location = location;
            if (description !== undefined)
                base.description = description;
            const updatedBase = await this.baseRepository.save(base);
            res.json(updatedBase);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async assignCommander(req, res) {
        try {
            const { baseId } = req.params;
            const { userId } = req.body;
            if (!userId) {
                res.status(400).json({ error: 'User ID is required' });
                return;
            }
            const base = await this.baseRepository.findOne({ where: { id: baseId } });
            if (!base) {
                res.status(404).json({ error: 'Base not found' });
                return;
            }
            const user = await this.userRepository.findOne({ where: { id: userId } });
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            // Verify user is a base commander
            if (user.role !== User_2.UserRole.BASE_COMMANDER) {
                res.status(400).json({ error: 'User must have base_commander role' });
                return;
            }
            // Update user's base assignment
            user.baseId = baseId;
            await this.userRepository.save(user);
            // Reload base with updated users
            const updatedBase = await this.baseRepository.findOne({
                where: { id: baseId },
                relations: ['users']
            });
            res.json({
                message: 'Commander assigned successfully',
                base: updatedBase
            });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    async removeCommander(req, res) {
        try {
            const { baseId, userId } = req.params;
            const user = await this.userRepository.findOne({ where: { id: userId } });
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            if (user.baseId !== baseId) {
                res.status(400).json({ error: 'User is not assigned to this base' });
                return;
            }
            user.baseId = undefined;
            await this.userRepository.save(user);
            res.json({ message: 'Commander removed successfully' });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}
exports.BaseController = BaseController;
