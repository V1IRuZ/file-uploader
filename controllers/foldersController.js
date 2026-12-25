import { prisma } from "../lib/prisma.js";
import { validationResult, matchedData } from "express-validator";
import { validateFolderName } from "../lib/validators.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import {
  getFolderRedirectPath,
  getUploadRedirectPath,
  getCurrentTemplate,
  getFolderData,
} from "../lib/helpers.js";

const postCreateFolder = [
  validateFolderName,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const { folderId } = req.params;
      const { id } = req.user;
      const newPath = getFolderRedirectPath(folderId, "new");
      const editPath = getFolderRedirectPath(folderId, "edit");
      const deletePath = getFolderRedirectPath(folderId, "delete");
      const uploadPath = getUploadRedirectPath(folderId);
      const template = getCurrentTemplate(folderId);
      const folder = await getFolderData(id, folderId, req.folder);

      const dashboardModals = {
        uploadFilePath: uploadPath,
        openUploadFileModal: false,
        newFolderPath: newPath,
        openNewFolderModal: true,
      };

      const folderModals = {
        editFolderPath: editPath,
        openEditFolderModal: false,
        deleteFolderPath: deletePath,
      };

      return res.status(400).render(template, {
        folder: folder,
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
      const { id } = req.user;
      const newPath = getFolderRedirectPath(folderId, "new");
      const editPath = getFolderRedirectPath(folderId, "edit");
      const deletePath = getFolderRedirectPath(folderId, "delete");
      const uploadPath = getUploadRedirectPath(folderId);
      const folder = await getFolderData(id, folderId, req.folder);

      const dashboardModals = {
        uploadFilePath: uploadPath,
        openUploadFileModal: false,
        newFolderPath: newPath,
        openNewFolderModal: false,
      };

      const folderModals = {
        editFolderPath: editPath,
        openEditFolderModal: true,
        deleteFolderPath: deletePath,
      };

      return res.status(400).render("folder", {
        folder: folder,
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

async function postDeleteFolder(req, res) {
  const { folderId } = req.params;

  await prisma.$transaction(async (tx) => {
    await tx.folder.updateMany({
      where: { parentFolderId: Number(folderId) },
      data: { parentFolderId: null },
    });

    await tx.file.updateMany({
      where: { folderId: Number(folderId) },
      data: { folderId: null },
    });

    await tx.folder.delete({
      where: { id: Number(folderId) },
    });
  });

  req.session.confirmMessage = "Folder successfully deleted.";

  res.redirect("/");
}

async function getFolder(req, res) {
  const confirmMessage = req.session.confirmMessage;
  const { folderId } = req.params;
  const { id } = req.user;
  const newPath = getFolderRedirectPath(folderId, "new");
  const editPath = getFolderRedirectPath(folderId, "edit");
  const deletePath = getFolderRedirectPath(folderId, "delete");
  const uploadPath = getUploadRedirectPath(folderId);
  const folder = await getFolderData(id, folderId, req.folder);

  const dashboardModals = {
    uploadFilePath: uploadPath,
    openUploadFileModal: false,
    newFolderPath: newPath,
    openNewFolderModal: false,
  };

  const folderModals = {
    editFolderPath: editPath,
    openEditFolderModal: false,
    deleteFolderPath: deletePath,
  };

  delete req.session.confirmMessage;

  res.render("folder", {
    folder: folder,
    confirmMessage: confirmMessage,
    dashboardModals: dashboardModals,
    folderModals: folderModals,
    errors: null,
  });
}

function getShareFolder(req, res) {
  const folder = req.folder;
  res.render("shareForm", { folder: folder });
}

export {
  postCreateFolder,
  getFolder,
  postEditFolder,
  postDeleteFolder,
  getShareFolder,
};
