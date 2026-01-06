const bcrypt = require('bcrypt');
const { AppDataSource } = require('./dist/config/database');
const { User } = require('./dist/models/User');

async function createAdmin() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepository = AppDataSource.getRepository(User);

    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { username: 'admin' }
    });

    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Username: admin');
      console.log('You can reset the password by deleting the user and running this script again.');
      process.exit(0);
    }

    // Create admin user
    const passwordHash = await bcrypt.hash('admin123', 10);
    const admin = userRepository.create({
      username: 'admin',
      email: 'admin@military.gov',
      passwordHash: passwordHash,
      role: 'admin',
      firstName: 'Admin',
      lastName: 'User'
    });

    await userRepository.save(admin);
    console.log('\n✅ Admin user created successfully!');
    console.log('\nLogin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('\n⚠️  IMPORTANT: Change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error.message);
    process.exit(1);
  }
}

createAdmin();

