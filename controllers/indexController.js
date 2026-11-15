import bcrypt from "bcryptjs";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { validationResult, matchedData } from "express-validator";
import { prisma } from "../lib/prisma.js";
import { validateRegister } from "../lib/validators.js";

async function getHome(req, res) {
  const loginMessage = req.session.messages?.[0];
  const confirmMessage = req.session.confirmMessage;

  const dashboardModals = {
    newFolderPath: "/folders/new",
    openNewFolderModal: false,
  };

  delete req.session.messages;
  delete req.session.confirmMessage;

  if (req.user) {
    const { id } = req.user;
    const user = await prisma.user.findFirst({
      where: {
        id: id,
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

    return res.render("index", {
      folders: user.folders,
      files: user.files,
      confirmMessage: confirmMessage,
      loginMessage: loginMessage,
      dashboardModals: dashboardModals,
      errors: null,
    });
  }

  res.render("index", {
    folders: null,
    files: null,
    confirmMessage: confirmMessage,
    loginMessage: loginMessage,
    errors: null,
    dashboardModals: dashboardModals,
  });
}

function getRegisterForm(req, res) {
  res.render("registerForm", {
    firstname: "",
    lastname: "",
    username: "",
    errors: null,
  });
}

const postRegisterForm = [
  validateRegister,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const values = matchedData(req);

      return res.status(400).render("registerForm", {
        firstname: values.firstname,
        lastname: values.lastname,
        username: values.username,
        errors: errors.array(),
      });
    }

    try {
      const { firstname, lastname, username, password } = matchedData(req);
      const hashedPassword = await bcrypt.hash(password, 10);

      await prisma.user.create({
        data: {
          firstname: firstname,
          lastname: lastname,
          username: username,
          password: hashedPassword,
        },
      });

      req.session.confirmMessage = "User created successfully.";
      res.redirect("/");
    } catch (error) {
      console.error(error);
      next(error);
    }
  },
];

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

function getLogOut(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    req.session.confirmMessage = "User logged out";
    res.redirect("/");
  });
}

function getInvalid(req, res) {
  throw new CustomNotFoundError("Page Not Found");
}

export {
  getHome,
  getRegisterForm,
  postRegisterForm,
  getInvalid,
  postUpload,
  getLogOut,
};
