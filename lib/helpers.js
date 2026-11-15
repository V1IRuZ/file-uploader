function getCurrentTemplate(folderId) {
  if (!folderId) {
    return "index";
  }

  return "folder";
}

function getFolderRedirectPath(folderId) {
  if (!folderId) {
    return "/";
  }

  return `/folders/${folderId}`;
}

export { getCurrentTemplate, getFolderRedirectPath };
