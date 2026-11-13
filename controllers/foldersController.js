import { prisma } from "../lib/prisma.js";
import { validationResult, matchedData } from "express-validator";
import { validateNewFolder } from "../lib/validators.js";

const postCreateFolder = [
  validateNewFolder,
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("index", {
        errors: errors.array(),
        openNewFolderModal: true,
      });
    }

    const { newFolder } = matchedData(req);
    const { id } = req.user;

    try {
      await prisma.user.update({
        where: { id: id },
        data: {
          folders: {
            create: { name: newFolder },
          },
        },
        include: { folders: true },
      });

      req.session.confirmMessage = "Folder created successfully.";
      res.redirect("/");
    } catch (error) {
      console.error(error);
      next(error);
    }
  },
];

export { postCreateFolder };
