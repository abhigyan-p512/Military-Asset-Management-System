"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const User_1 = require("../models/User");
class AuthService {
    constructor() {
        this.userRepository = database_1.AppDataSource.getRepository(User_1.User);
    }
    async register(username, email, password, role, firstName, lastName, baseId) {
        const existingUser = await this.userRepository.findOne({
            where: [{ username }, { email }]
        });
        if (existingUser) {
            throw new Error('Username or email already exists');
        }
        const passwordHash = await bcrypt_1.default.hash(password, 10);
        const user = this.userRepository.create({
            username,
            email,
            passwordHash,
            role: role,
            firstName,
            lastName,
            baseId
        });
        return await this.userRepository.save(user);
    }
    async login(username, password) {
        const user = await this.userRepository.findOne({
            where: { username },
            relations: ['base']
        });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const isValid = await bcrypt_1.default.compare(password, user.passwordHash);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }
        const secret = process.env.JWT_SECRET || 'secret';
        const expiresIn = (process.env.JWT_EXPIRES_IN || '24h');
        const payload = { userId: user.id, role: user.role };
        const token = jsonwebtoken_1.default.sign(payload, secret, { expiresIn });
        return { user, token };
    }
}
exports.AuthService = AuthService;
