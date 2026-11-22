import { prisma } from "../lib/prisma.js";
import {
  getCurrentTemplate,
  getFolderData,
  getFolderRedirectPath,
  getUploadRedirectPath,
  formatDate,
  formatFileSize,
} from "../lib/helpers.js";

async function postUpload(req, res, next) {
  const { id } = req.user;
  const folderId = req.params.folderId ? Number(req.params.folderId) : null;

  if (!req.file) {
    const newPath = getFolderRedirectPath(folderId, "new");
    const editPath = getFolderRedirectPath(folderId, "edit");
    const deletePath = getFolderRedirectPath(folderId, "delete");
    const uploadPath = getUploadRedirectPath(folderId);
    const template = getCurrentTemplate(folderId);
    const folder = await getFolderData(id, folderId, req.folder);

    const dashboardModals = {
      uploadFilePath: uploadPath,
      openUploadFileModal: true,
      newFolderPath: newPath,
      openNewFolderModal: false,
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
      errors: [{ msg: "Select a file and submit it" }],
    });
  }

  try {
    await prisma.file.create({
      data: {
        userId: id,
        folderId: folderId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        storagePath: req.file.path,
        size: req.file.size,
        mimeType: req.file.mimetype,
      },
    });
    const path = getFolderRedirectPath(folderId, null);

    req.session.confirmMessage = "File Uploaded!";
    res.redirect(path);
  } catch (error) {
    next(error);
  }
}

async function getFile(req, res) {
  const file = {
    ...req.currentFile,
    uploadedAt: formatDate(req.currentFile.uploadedAt),
    size: formatFileSize(req.currentFile.size),
  };
  res.render("file", { file: file });
}

export { postUpload, getFile };
