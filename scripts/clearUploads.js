import fs from "node:fs/promises";
import path from "node:path";

async function clearUploads() {
  const uploadDir = path.join(process.cwd(), "uploads");

  const files = await fs.readdir(uploadDir);

  await Promise.all(
    files.map((file) =>
      fs.rm(path.join(uploadDir, file), {
        recursive: true,
        force: true,
      }),
    ),
  );

  console.log("Uploads folder cleared.");
}

clearUploads();
