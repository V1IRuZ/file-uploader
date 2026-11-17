import { validateFolderParam } from "../lib/validators.js";
import { validationResult } from "express-validator";

const validateFolderId = [
  validateFolderParam,
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("invalid", {
        name: "BadRequest",
        status: 400,
        errors: errors.array(),
      });
    }

    next();
  },
];

export { validateFolderId };
