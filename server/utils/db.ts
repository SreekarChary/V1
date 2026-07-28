import fs from 'fs';
import path from 'path';

export function readData<T>(fileName: string): T {
  try {
    const filePath = path.resolve(process.cwd(), fileName);
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, '[]', 'utf8');
      return [] as unknown as T;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Error reading ${fileName}:`, error);
    return [] as unknown as T;
  }
}

export function writeData<T>(fileName: string, data: T): void {
  try {
    const filePath = path.resolve(process.cwd(), fileName);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error(`Error writing ${fileName}:`, error);
  }
}
