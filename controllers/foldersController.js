import { prisma } from "../lib/prisma.js";
import { validationResult, matchedData } from "express-validator";
import { validateFolderName } from "../lib/validators.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { getFolderRedirectPath, getCurrentTemplate } from "../lib/helpers.js";

const postCreateFolder = [
  validateFolderName,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const { folderId } = req.params;
      const newPath = getFolderRedirectPath(folderId, "new");
      const editPath = getFolderRedirectPath(folderId, "edit");
      const template = getCurrentTemplate(folderId);

      const dashboardModals = {
        newFolderPath: newPath,
        openNewFolderModal: true,
      };

      const folderModals = {
        editFolderPath: editPath,
        openEditFolderModal: false,
      };

      return res.status(400).render(template, {
        dashboardModals: dashboardModals,
        folderModals: folderModals,
        errors: errors.array(),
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

      const path = getFolderRedirectPath(folderId, null);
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
      const newPath = getFolderRedirectPath(folderId, "new");
      const editPath = getFolderRedirectPath(folderId, "edit");

      const dashboardModals = {
        newFolderPath: newPath,
        openNewFolderModal: false,
      };

      const folderModals = {
        editFolderPath: editPath,
        openEditFolderModal: true,
      };

      return res.status(400).render("folder", {
        dashboardModals: dashboardModals,
        folderModals: folderModals,
        errors: errors.array(),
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

      const redirectPath = getFolderRedirectPath(folderId, null);
      res.redirect(redirectPath);
    } catch (error) {
      next(error);
    }
  },
];

function getFolder(req, res) {
  const confirmMessage = req.session.confirmMessage;
  const { folderId } = req.params;
  const newPath = getFolderRedirectPath(folderId, "new");
  const editPath = getFolderRedirectPath(folderId, "edit");

  const returnPath = req.folder.parentFolderId
    ? `/folders/${req.folder.parentFolderId}`
    : "/";

  const dashboardModals = {
    newFolderPath: newPath,
    openNewFolderModal: false,
  };

  const folderModals = {
    editFolderPath: editPath,
    openEditFolderModal: false,
  };

  delete req.session.confirmMessage;

  res.render("folder", {
    returnPath: returnPath,
    currentFolder: req.folder,
    folders: req.folder.subfolders,
    files: req.folder.files,
    confirmMessage: confirmMessage,
    dashboardModals: dashboardModals,
    folderModals: folderModals,
    errors: null,
  });
}

export { postCreateFolder, getFolder, postEditFolder };
