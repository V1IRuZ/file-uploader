import { prisma } from "../lib/prisma.js";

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

    return {
      returnPath,
      data: folder,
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
      files: user.files,
      subfolders: user.folders,
    },
  };
}

function formatDate(date) {
  return date.toLocaleDateString("fi-FI");
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default formatFileSize;

export {
  getCurrentTemplate,
  getFolderRedirectPath,
  getFolderData,
  getUploadRedirectPath,
  formatDate,
  formatFileSize,
};
