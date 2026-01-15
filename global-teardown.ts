import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { DatabaseManager } from './src/db/DatabaseManager';

async function globalTeardown() {
  const configPath = path.resolve('db-config.json');

  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    
    try {
      console.log('---------- Exporting logs from db to JSON File... ----------');
      
      const db = DatabaseManager.getInstance();
      const logs = await db.getAllLogs();

      const resultsDir = path.resolve('test-results');
      if (!fs.existsSync(resultsDir)) {
        fs.mkdirSync(resultsDir, { recursive: true });
      }

      const exportPath = path.join(resultsDir, 'request_logs.json');
      fs.writeFileSync(exportPath, JSON.stringify(logs, null, 2), 'utf-8');

      console.log(`--------- Logs exported successfully ---------- : ${exportPath}`);
      
      await db.close();

    } catch (error) {
      console.error('---------- Error occurred while exporting logs ----------', error);
    }
    // ---------------------------------

    if (config.CONTAINER_ID) {
        console.log('---------- Stopping and removing TestContainer... ---------- ');
        try {
            execSync(`docker rm -f ${config.CONTAINER_ID}`);
            console.log('------ Container removed successfully. ------');
        } catch (error) {
            console.log('------ Error removing container ------', error );
        }
    }
    
    fs.unlinkSync(configPath);
  }
}

export default globalTeardown;