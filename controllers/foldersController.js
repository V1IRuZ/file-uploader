import { prisma } from "../lib/prisma.js";
import { validationResult, matchedData } from "express-validator";
import { validateNewFolder } from "../lib/validators.js";

const postCreateFolder = [
  validateNewFolder,
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("index", {
        errors: errors.array(),
        openNewFolderModal: true,
      });
    }

    const { newFolder } = matchedData(req);
    const { id } = req.user;
    const { folderId } = req.params;
    const parentFolderId = folderId ? Number(folderId) : null;

    try {
      await prisma.folder.create({
        data: {
          userId: id,
          name: newFolder,
          parentFolderId: parentFolderId,
        },
      });

      req.session.confirmMessage = "Folder created successfully.";
      res.redirect("/");
    } catch (error) {
      next(error);
    }
  },
];

function getFolder(req, res) {
  const confirmMessage = req.session.confirmMessage;
  const { folderId } = req.params;

  const returnPath = req.folder.parentFolderId
    ? `/folders/${req.folder.parentFolderId}`
    : "/";

  delete req.session.confirmMessage;

  res.render("folder", {
    returnPath: returnPath,
    currentFolder: req.folder,
    folders: req.folder.subfolders,
    files: req.folder.files,
    confirmMessage: confirmMessage,
    errors: null,
    newFolderPath: `/folders/${folderId}/new`,
    openNewFolderModal: false,
  });
}

export { postCreateFolder, getFolder };
