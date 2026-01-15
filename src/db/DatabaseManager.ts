import { Pool, PoolConfig } from 'pg';
import fs from 'fs';
import path from 'path';

export class DatabaseManager {
  private static instance: DatabaseManager;
  
  private pool: Pool;

  private constructor() {
    const config = this.getDbConfig();
    this.pool = new Pool(config);

    this.pool.on('error', (err) => {
      console.error('----- Unexpected error on DB ------', err);
    });
  }

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  private getDbConfig(): PoolConfig {
    const runtimeConfigPath = path.resolve('db-config.json');
    
    if (fs.existsSync(runtimeConfigPath)) {
      const fileConfig = JSON.parse(fs.readFileSync(runtimeConfigPath, 'utf-8'));
      return {
        host: fileConfig.DB_HOST,
        port: fileConfig.DB_PORT,
        database: fileConfig.DB_NAME,
        user: fileConfig.DB_USER,
        password: fileConfig.DB_PASSWORD,
      };
    }

    return {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    };
  }

  
  async query(text: string, params?: any[]) {
    return this.pool.query(text, params);
  }

  async getAllLogs() {
    const result = await this.query('SELECT * FROM request_logs ORDER BY created_at ASC');
    return result.rows;
  }


  async initializeSchema() {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS request_logs (
        id SERIAL PRIMARY KEY,
        test_name TEXT,
        method VARCHAR(10),
        url TEXT,
        status_code INTEGER,
        request_body JSONB,
        response_body JSONB,
        duration_ms INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await this.query(createTableQuery);
    console.log('------ Database schema initialized or DB controlled ------');
  }

  async close() {
    await this.pool.end();
  }
}