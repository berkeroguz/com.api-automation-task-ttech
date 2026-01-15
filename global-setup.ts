import { PostgreSqlContainer } from '@testcontainers/postgresql';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { DatabaseManager } from './src/db/DatabaseManager';

dotenv.config();

async function globalSetup() {
  if (process.env.USE_TESTCONTAINERS === 'true') {
    console.log('-------- TestContainers is starting... ---------');
    
    const container = await new PostgreSqlContainer('postgres:15-alpine')
      .withDatabase(process.env.DB_NAME || 'testdb')
      .withUsername(process.env.DB_USER || 'user')
      .withPassword(process.env.DB_PASSWORD || 'pass')
      .start();
  
    const runningConfig = {
      DB_HOST: container.getHost(),
      DB_PORT: container.getPort(), 
      DB_NAME: container.getDatabase(),
      DB_USER: container.getUsername(),
      DB_PASSWORD: container.getPassword(),
      CONTAINER_ID: container.getId()
    };

    fs.writeFileSync(
      path.resolve('db-config.json'), 
      JSON.stringify(runningConfig, null, 2)
    );

    console.log(`DB is running => : Port ${runningConfig.DB_PORT}`);

    console.log('-------- Database Schema is creating... ---------');
    const db = DatabaseManager.getInstance();
    await db.initializeSchema();

    console.log('-------- Global setup is complete ---------');
    
  }
}

export default globalSetup;