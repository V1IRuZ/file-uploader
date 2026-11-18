import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import passport from "passport";
import session from "express-session";
import { prisma } from "./lib/prisma.js";
import { configurePassport } from "./config/passport.js";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import { indexRouter } from "./routes/indexRouter.js";
import { foldersRouter } from "./routes/foldersRouter.js";
import { filesRouter } from "./routes/filesRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const app = express();

const assetsPath = path.join(__dirname, "public");
app.use(express.static(assetsPath));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: true,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  }),
);

configurePassport(passport);
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

app.use("/folders", foldersRouter);
app.use("/files", filesRouter);
app.use("/", indexRouter);

app.use((err, req, res, next) => {
  if (err.statusCode) {
    res.status(err.statusCode).render("invalid", {
      errors: [{ msg: err.message }],
      status: err.statusCode,
      name: err.name,
    });
  } else {
    console.error(err);

    res.status(500).render("invalid", {
      errors: [{ msg: "Something went wrong!" }],
      status: 500,
      name: "InternalServerError",
    });
  }
});

app.listen(PORT, (err) => {
  if (err) {
    throw err;
  }

  console.log(`Listening on the Port ${PORT}!`);
});
