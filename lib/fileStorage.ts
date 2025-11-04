import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure directory exists
async function ensureDir(dirPath: string) {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
}

// Generic file operations
export async function readAllFiles<T>(subDir: string): Promise<T[]> {
  const dirPath = path.join(DATA_DIR, subDir);
  await ensureDir(dirPath);

  try {
    const files = await fs.readdir(dirPath);
    const jsonFiles = files.filter(f => f.endsWith('.json'));

    const items = await Promise.all(
      jsonFiles.map(async (file) => {
        const filePath = path.join(dirPath, file);
        const content = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(content) as T;
      })
    );

    return items;
  } catch (error) {
    console.error(`Error reading files from ${subDir}:`, error);
    return [];
  }
}

export async function readFile<T>(subDir: string, id: string): Promise<T | null> {
  const filePath = path.join(DATA_DIR, subDir, `${id}.json`);

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function writeFile<T>(subDir: string, id: string, data: T): Promise<void> {
  const dirPath = path.join(DATA_DIR, subDir);
  await ensureDir(dirPath);

  const filePath = path.join(dirPath, `${id}.json`);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function deleteFile(subDir: string, id: string): Promise<void> {
  const filePath = path.join(DATA_DIR, subDir, `${id}.json`);

  try {
    await fs.unlink(filePath);
  } catch (error: any) {
    // Ignore ENOENT errors (file already deleted)
    if (error.code !== 'ENOENT') {
      console.error(`Error deleting file ${id}:`, error);
    }
  }
}
