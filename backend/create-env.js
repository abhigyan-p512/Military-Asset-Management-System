const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

if (fs.existsSync(envPath)) {
  console.log('.env file already exists!');
  process.exit(0);
}

if (!fs.existsSync(envExamplePath)) {
  console.error('.env.example file not found!');
  process.exit(1);
}

// Copy .env.example to .env
fs.copyFileSync(envExamplePath, envPath);
console.log('✅ Created .env file from .env.example');
console.log('⚠️  IMPORTANT: Please edit .env and set your PostgreSQL password!');
console.log('   Update DB_PASSWORD with your actual PostgreSQL password');

