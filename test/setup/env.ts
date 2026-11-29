import {getTestDatabaseUrl} from './test-database-url';

// Runs in every test worker before the test file. process.env takes
// precedence over .env in @nestjs/config, so the app connects to the test DB.
process.env.DATABASE_URL = getTestDatabaseUrl();
