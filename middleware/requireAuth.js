function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/");
  }

  next();
}

export { requireAuth };
