import { prisma } from "../lib/prisma.js";
import { cloudinary } from "../lib/cloudinary.js";
import { updateFolderModiedAt } from "../lib/folder.js";
import {
  getCurrentTemplate,
  getFolderData,
  getFolderRedirectPath,
  getUploadRedirectPath,
  formatDate,
  formatFileSize,
  uploadToCloudinary,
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
    const result = await uploadToCloudinary(req.file);

    await prisma.file.create({
      data: {
        userId: id,
        folderId: folderId,
        filename: result.public_id,
        originalName: req.file.originalname,
        storagePath: result.secure_url,
        size: req.file.size,
        mimeType: req.file.mimetype,
        resourceType: result.resource_type,
      },
    });

    await updateFolderModiedAt(folderId);

    const path = getFolderRedirectPath(folderId, null);

    req.session.confirmMessage = "File Uploaded!";
    res.redirect(path);
  } catch (error) {
    next(error);
  }
}

async function getFile(req, res, next) {
  try {
    const { fileId } = req.params;

    const file = {
      ...req.currentFile,
      uploadedAt: formatDate(req.currentFile.uploadedAt),
      size: formatFileSize(req.currentFile.size),
    };

    const downloadUrl = cloudinary.url(file.filename, {
      resource_type: file.resourceType,
      flags: "attachment",
      secure: true,
    });

    const deleteFilePath = `/files/${fileId}/delete`;

    res.render("file", {
      file: file,
      downloadUrl: downloadUrl,
      deleteFilePath: deleteFilePath,
    });
  } catch (error) {
    next(error);
  }
}

async function postDeleteFile(req, res, next) {
  try {
    const { fileId } = req.params;
    const filename = req.currentFile.filename;
    const resourceType = req.currentFile.resourceType;
    const redirectPath = req.currentFile.folderId
      ? `/folders/${req.currentFile.folderId}`
      : "/";

    const result = await cloudinary.uploader.destroy(filename, {
      resource_type: resourceType,
      invalidate: true,
    });

    if (result.result !== "ok") {
      throw new Error(`Cloudinary file deletion failed: ${result.result}`);
    }

    await prisma.file.delete({
      where: {
        id: Number(fileId),
      },
    });

    await updateFolderModiedAt(req.currentFile.folderId);

    req.session.confirmMessage = "File successfully deleted.";

    res.redirect(redirectPath);
  } catch (error) {
    next(error);
  }
}

export { postUpload, getFile, postDeleteFile };
