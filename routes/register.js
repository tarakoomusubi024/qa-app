var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const bcrypt = require("bcryptjs");
const { validText } = require("../lib/helpers");

router.get("/", function(req, res) { res.render("register"); });
router.post("/", async function(req, res) {
  const username = req.body.username;
  const password = req.body.password;
  try {
    if (!validText(username, 50) || typeof password !== "string" ||
        password.length < 15 || bcrypt.truncates(password)) {
      return res.status(400).send("ユーザー名は50文字以内、パスワードは15文字以上・72バイト以内で入力してください");
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({ data: { username: username.trim(), passwordHash: passwordHash } });
    res.redirect("/login");
  } catch (error) {
    if (error.code === "P2002") return res.status(400).send("そのユーザー名は使用できません");
    console.error(error);
    res.status(500).send("登録エラー");
  }
});
module.exports = router;
