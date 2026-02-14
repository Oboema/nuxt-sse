import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export default defineEventHandler(async (event) => {
  // 1. Read the body from the POST request
  const body = await readBody(event);
  const newShape = body.shape;

  // 2. Define path to your "database" (a local JSON file)
  const filePath = join(process.cwd(), 'data', 'shapes.json');

  // 3. Logic to append to the file
  try {
    let shapes = [];
    try {
      console.log("Zankor: Reading from shapes file: " + filePath);
      const data = await readFile(filePath, 'utf-8');
      shapes = JSON.parse(data);
    } catch (e) {
      // File doesn't exist yet, start with empty array
      console.log("Zankor: Exist: Shapes file does not exist");
    }

    shapes.push(newShape);
    console.log("Zankor: Pushing new shape");

    // 4. Write back to the file
    await writeFile(filePath, JSON.stringify(shapes, null, 2));
    console.log("Zankor: File written");

    return { message: 'Shape saved successfully!' };
  } catch (error) {
    console.log("Zankor: Can not create shapes file");
    throw createError({
      statusCode: 500,
      statusMessage: 'Could not save the shape to disk.',
    });
  }
});