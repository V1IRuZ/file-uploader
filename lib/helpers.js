import { prisma } from "../lib/prisma.js";
import { cloudinary } from "./cloudinary.js";

function getCurrentTemplate(folderId) {
  if (!folderId) {
    return "index";
  }

  return "folder";
}

function getFolderRedirectPath(folderId, option) {
  const allowedOptions = ["new", "edit", "delete"];

  if (option && !allowedOptions.includes(option)) {
    throw new Error("Invalid option value");
  }

  const basePath = folderId ? `/folders/${folderId}` : "";

  return option ? `${basePath}/${option}` : basePath || "/";
}

function getUploadRedirectPath(folderId) {
  if (!folderId) {
    return "/files/upload";
  }

  return `/folders/${folderId}/upload`;
}

async function getFolderData(userId, folderId, folder) {
  if (folderId) {
    const returnPath = folder.parentFolderId
      ? `/folders/${folder.parentFolderId}`
      : "/";

    const transformedFolder = {
      ...folder,
      files: formatFileSizeToAll(folder.files),
      subfolders: formatDateToAllSubfolders(folder.subfolders),
    };

    return {
      returnPath,
      data: transformedFolder,
    };
  }

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
    },
    include: {
      folders: {
        where: {
          parentFolderId: null,
        },
      },
      files: {
        where: {
          folderId: null,
        },
      },
    },
  });

  return {
    data: {
      files: formatFileSizeToAll(user.files),
      subfolders: formatDateToAllSubfolders(user.folders),
    },
  };
}

function formatDate(date) {
  return date.toLocaleDateString("fi-FI");
}

function formatDateToAllSubfolders(subfolders) {
  return subfolders.map((folder) => {
    return { ...folder, modifiedAt: formatDate(folder.modifiedAt) };
  });
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatFileSizeToAll(files) {
  return files.map((file) => {
    return { ...file, size: formatFileSize(file.size) };
  });
}

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    let resourceType;

    if (file.mimetype.startsWith("image/")) {
      resourceType = "image";
    } else if (file.mimetype.startsWith("video/")) {
      resourceType = "video";
    } else {
      resourceType = "raw";
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType,
        filename_override: file.originalname,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    uploadStream.end(file.buffer);
  });
}

export {
  getCurrentTemplate,
  getFolderRedirectPath,
  getFolderData,
  getUploadRedirectPath,
  formatDate,
  formatFileSize,
  formatFileSizeToAll,
  uploadToCloudinary,
};
