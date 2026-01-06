# Backend API Server

## Quick Start

1. Install dependencies: `npm install`
2. Configure `.env` file (see `.env.example`)
3. Build: `npm run build`
4. Start: `npm start` (or `npm run dev` for development)

## Important Notes

### Logs Directory
The Winston logger will create a `logs/` directory automatically. If it doesn't exist, create it manually:
```bash
mkdir logs
```

### Database Synchronization
In development mode, TypeORM will automatically synchronize the database schema. For production, use migrations instead.

### Environment Variables
Make sure to set all required environment variables in your `.env` file:
- Database connection details
- JWT_SECRET (use a strong secret in production)
- PORT (defaults to 3001)

## API Documentation
See `API_DOCUMENTATION.md` for complete API reference.

## Database Design
See `DATABASE_DESIGN.md` for database schema and design justification.

