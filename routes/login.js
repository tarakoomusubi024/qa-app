var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const bcrypt = require("bcryptjs");

router.get("/", function(req, res) { res.render("login"); });
router.post("/", async function(req, res, next) {
  const username = req.body.username;
  const password = req.body.password;
  try {
    if (typeof username !== "string" || typeof password !== "string" || bcrypt.truncates(password)) {
      return res.status(400).send("入力が正しくありません");
    }
    const user = await prisma.user.findUnique({ where: { username: username.trim() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).render("login", { message: "ユーザー名またはパスワードが異なります" });
    }
    // ログイン時にセッションIDを再発行
    req.session.regenerate(function(error) {
      if (error) return next(error);
      req.session.userId = user.id;
      req.session.save(function(error) {
        if (error) return next(error);
        res.redirect("/");
      });
    });
  } catch (error) { next(error); }
});
module.exports = router;
