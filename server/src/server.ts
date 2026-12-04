import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureIndexes } from './config/indexes.js';
import { createApp } from './app.js';

async function bootstrap() {
  try {
    await connectDatabase();
    console.log(`Connected to MongoDB database: ${env.databaseName}`);

    await ensureIndexes();
    console.log('MongoDB indexes verified');

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`LookBD server listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start LookBD server:', error);
    process.exit(1);
  }
}

bootstrap();
