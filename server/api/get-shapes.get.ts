import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export default defineEventHandler(async (event) => {
  console.log("GET shapes");
  const filePath = join(process.cwd(), 'data', 'shapes.json');

  try {
    const data = await readFile(filePath, 'utf-8');
    console.log("GET shapes: file read: " + filePath);
    const result = JSON.parse(data);
    console.log("GET shapes: file parsed: " + result);
    return result; // Returns the array of GeoJSON objects
  } catch (error) {
    // If file doesn't exist, return an empty array instead of an error
    console.log("GET shapes: file does noet exist: " + filePath);
    return [];
  }
});
