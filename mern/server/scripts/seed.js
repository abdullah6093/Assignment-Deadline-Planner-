import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../utils/seedData.js';

async function runSeed() {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    const result = await seedDatabase({ force });
    console.log('[SEED] Completed:', result);
  } catch (err) {
    console.error('[SEED] Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runSeed();
