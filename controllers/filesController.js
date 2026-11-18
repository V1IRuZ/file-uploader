import { prisma } from "../lib/prisma.js";

async function postUpload(req, res) {
  const { id } = req.user;

  if (!req.file) {
    return res.redirect("/");
  }

  await prisma.user.update({
    where: { id: id },
    data: {
      files: {
        create: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          storagePath: req.file.path,
          size: req.file.size,
          mimeType: req.file.mimetype,
        },
      },
    },
    include: { files: true },
  });

  console.log(req.file);
  req.session.confirmMessage = "File Uploaded!";
  res.redirect("/");
}

export { postUpload };
