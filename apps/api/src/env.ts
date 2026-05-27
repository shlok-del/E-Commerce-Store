import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the monorepo root .env file
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config(); // fallback to local package .env
