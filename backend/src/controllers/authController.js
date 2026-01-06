const { AuthService } = require('../services/authService');

class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  async register(req, res) {
    try {
      const { username, email, password, role, firstName, lastName, baseId } = req.body;
      const user = await this.authService.register(
        username,
        email,
        password,
        role,
        firstName,
        lastName,
        baseId
      );
      res.status(201).json({ message: 'User created successfully', user });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async login(req, res) {
    try {
      const { username, password } = req.body;
      const result = await this.authService.login(username, password);
      res.json(result);
    } catch (error) {
      res.status(401).json({ error: error.message });
    }
  }
}

module.exports = { AuthController };

