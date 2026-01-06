const bcrypt = require('bcrypt');
const { AppDataSource } = require('./dist/config/database');
const { User } = require('./dist/models/User');
const { Base } = require('./dist/models/Base');

async function createUsers() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const baseRepository = AppDataSource.getRepository(Base);

    // Create or get a base for Base Commander
    let base = await baseRepository.findOne({ where: { name: 'Base Alpha' } });
    if (!base) {
      base = baseRepository.create({
        name: 'Base Alpha',
        location: 'Location A',
        description: 'Primary military base'
      });
      base = await baseRepository.save(base);
      console.log('✅ Created Base: Base Alpha');
    }

    const usersToCreate = [
      {
        username: 'commander',
        email: 'commander@military.gov',
        password: 'commander123',
        role: 'base_commander',
        firstName: 'John',
        lastName: 'Commander',
        baseId: base.id,
        description: 'Base Commander'
      },
      {
        username: 'logistics',
        email: 'logistics@military.gov',
        password: 'logistics123',
        role: 'logistics_officer',
        firstName: 'Jane',
        lastName: 'Logistics',
        baseId: null,
        description: 'Logistics Officer'
      }
    ];

    console.log('\n=== Creating Users ===\n');

    for (const userData of usersToCreate) {
      const existingUser = await userRepository.findOne({
        where: { username: userData.username }
      });

      if (existingUser) {
        console.log(`⚠️  ${userData.description} user already exists!`);
        console.log(`   Username: ${userData.username}`);
        console.log(`   Password: ${userData.password}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(userData.password, 10);
      const user = userRepository.create({
        username: userData.username,
        email: userData.email,
        passwordHash: passwordHash,
        role: userData.role,
        firstName: userData.firstName,
        lastName: userData.lastName,
        baseId: userData.baseId
      });

      await userRepository.save(user);
      console.log(`✅ ${userData.description} user created successfully!`);
      console.log(`   Username: ${userData.username}`);
      console.log(`   Password: ${userData.password}`);
      if (userData.baseId) {
        console.log(`   Base: ${base.name}`);
      }
      console.log('');
    }

    console.log('\n=== Login Credentials Summary ===\n');
    console.log('Base Commander:');
    console.log('  Username: commander');
    console.log('  Password: commander123');
    console.log('  Base: Base Alpha\n');
    console.log('Logistics Officer:');
    console.log('  Username: logistics');
    console.log('  Password: logistics123\n');
    console.log('⚠️  IMPORTANT: Change passwords after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('Error creating users:', error.message);
    process.exit(1);
  }
}

createUsers();

