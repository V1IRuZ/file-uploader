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

function getNewFolderPath(folderId) {
  if (!folderId) {
    return "/";
  }

  return `/folders/${folderId}`;
}

export { getCurrentTemplate, getFolderRedirectPath };
