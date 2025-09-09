// generated-with-ai
import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { seedInitialData } from './seeds/initial-seed';

async function runSeed() {
  try {
    console.log('🌱 Starting database seeding...');

    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    await seedInitialData(AppDataSource);

    await AppDataSource.destroy();
    console.log('✅ Database connection closed');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

runSeed();
