import { prisma } from "../lib/prisma.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";

async function requireFolderOwnership(req, res, next) {
  console.log(req.params);
  try {
    const folder = await prisma.folder.findFirst({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
      include: {
        subfolders: true,
        files: true,
      },
    });

    console.log(folder);

    if (!folder) {
      throw new CustomNotFoundError("Folder Not Found");
    }

    req.folder = folder;
    next();
  } catch (error) {
    next(error);
  }
}

export { requireFolderOwnership };
