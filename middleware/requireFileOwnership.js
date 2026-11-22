import { prisma } from "../lib/prisma.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";

async function requireFileOwnership(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: Number(req.params.fileId),
        userId: req.user.id,
      },
    });

    if (!file) {
      throw new CustomNotFoundError("File Not Found");
    }

    req.currentFile = file;
    next();
  } catch (error) {
    next(error);
  }
}

export { requireFileOwnership };
