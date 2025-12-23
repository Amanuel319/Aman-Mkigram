// Script to kill process on port 5001 (Windows)
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function killPort(port) {
  try {
    // Find process using the port
    const { stdout } = await execAsync(`netstat -ano | findstr :${port}`);
    const lines = stdout.trim().split('\n');
    
    for (const line of lines) {
      if (line.includes('LISTENING')) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        
        if (pid && pid !== '0') {
          try {
            await execAsync(`taskkill /F /PID ${pid}`);
            console.log(`✅ Killed process ${pid} on port ${port}`);
          } catch (err) {
            // Process might already be dead
          }
        }
      }
    }
  } catch (err) {
    // Port might not be in use, that's okay
    console.log(`Port ${port} is free`);
  }
}

killPort(5001);

