"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const database_1 = require("../config/database");
const User_1 = require("../models/User");
const Base_1 = require("../models/Base");
const User_2 = require("../models/User");
class UserController {
    constructor() {
        this.userRepository = database_1.AppDataSource.getRepository(User_1.User);
        this.baseRepository = database_1.AppDataSource.getRepository(Base_1.Base);
    }
    async getUsers(req, res) {
        try {
            const users = await this.userRepository.find({
                relations: ['base'],
                order: { createdAt: 'DESC' }
            });
            // Exclude passwordHash from response for security
            const usersWithoutPassword = users.map((user) => {
                const { passwordHash, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
            res.json(usersWithoutPassword);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async getBaseCommanders(req, res) {
        try {
            const commanders = await this.userRepository.find({
                where: { role: User_2.UserRole.BASE_COMMANDER },
                relations: ['base'],
                order: { createdAt: 'DESC' }
            });
            // Exclude passwordHash from response for security
            const commandersWithoutPassword = commanders.map((commander) => {
                const { passwordHash, ...commanderWithoutPassword } = commander;
                return commanderWithoutPassword;
            });
            res.json(commandersWithoutPassword);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async getUserById(req, res) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: req.params.id },
                relations: ['base']
            });
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            // Exclude passwordHash from response for security
            const { passwordHash, ...userWithoutPassword } = user;
            res.json(userWithoutPassword);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.UserController = UserController;
