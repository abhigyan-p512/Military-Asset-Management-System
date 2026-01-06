const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { AppDataSource } = require('../config/database');
const { User } = require('../models/User');

class AuthService {
  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  async register(username, email, password, role, firstName, lastName, baseId) {
    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }]
    });

    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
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

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const secret = process.env.JWT_SECRET || 'secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    const payload = { userId: user.id, role: user.role };
    const token = jwt.sign(payload, secret, { expiresIn });

    return { user, token };
  }
}

module.exports = { AuthService };

