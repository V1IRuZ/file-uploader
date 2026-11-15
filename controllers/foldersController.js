import { prisma } from "../lib/prisma.js";
import { validationResult, matchedData } from "express-validator";
import { validateFolderName } from "../lib/validators.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { getFolderRedirectPath } from "../lib/helpers.js";

const postCreateFolder = [
  validateFolderName,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("index", {
        errors: errors.array(),
        openNewFolderModal: true,
      });
    }

    const { folder } = matchedData(req);
    const { id } = req.user;
    const { folderId } = req.params;
    const parentFolderId = folderId ? Number(folderId) : null;

    try {
      await prisma.folder.create({
        data: {
          userId: id,
          name: folder,
          parentFolderId: parentFolderId,
        },
      });

      req.session.confirmMessage = "Folder created successfully.";

      const path = getFolderRedirectPath(folderId);
      res.redirect(path);
    } catch (error) {
      next(error);
    }
  },
];

const postEditFolder = [
  validateFolderName,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const { folderId } = req.params;

      return res.status(400).render("folder", {
        errors: errors.array(),
        openNewFolderModal: false,
        openEditFolderModal: true,
        editFolderPath: `/folders/${folderId}/edit`,
      });
    }

    const { folder } = matchedData(req);
    const { folderId } = req.params;

    try {
      await prisma.folder.update({
        where: {
          id: Number(folderId),
        },
        data: {
          name: folder,
        },
      });

      req.session.confirmMessage = "Folder name changed.";
      res.redirect(`/folders/${folderId}`);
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
    editFolderPath: `/folders/${folderId}/edit`,
    openNewFolderModal: false,
    openEditFolderModal: false,
  });
}

export { postCreateFolder, getFolder, postEditFolder };
