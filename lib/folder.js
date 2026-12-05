import { prisma } from "./prisma.js";

async function updateFolderModiedAt(folderId) {
  if (!folderId) return;

  await prisma.folder.update({
    where: {
      id: folderId,
    },
    data: {
      modifiedAt: new Date(),
    },
  });
}

export { updateFolderModiedAt };