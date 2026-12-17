var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validText, categories } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const title = req.body.title;
  const content = req.body.content;
  const category = req.body.category;
  try {
    if (!validText(title, 200) || !validText(content, 10000) || !categories.includes(category)) {
      return res.status(400).send("必須項目を正しく入力してください");
    }
    // 投稿者はフォームでなく、ログイン済みユーザーから取得
    await prisma.question.create({
      data: {
        title: title, content: content, category: category,
        author: res.locals.viewer.username, userId: req.session.userId
      },
    });
    res.redirect("/");
  } catch (error) { next(error); }
});
module.exports = router;
