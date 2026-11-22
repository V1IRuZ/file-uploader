import { validateFileParam } from "../lib/validators.js";
import { validationResult } from "express-validator";

const validateFileId = [
  validateFileParam,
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

export { validateFileId };
