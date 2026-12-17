var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, validText } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const questionId = Number(req.body.questionId);
  const content = req.body.content;

  try {
    if (!validId(questionId) || !validText(content, 10000)) return res.status(400).send("入力が正しくありません");
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    
    if (!question) return res.status(404).send("質問が見つかりません");

    await prisma.$transaction(async function(tx) {
      await tx.answer.create({
        data: { questionId: questionId, content: content, author: res.locals.viewer.username, userId: req.session.userId }
      });
      if (question.userId !== null && question.userId !== req.session.userId) {
        await tx.notification.create({
          data: { userId: question.userId, questionId: questionId, message: "新しい回答が投稿されました" }
        });
      }
    });
    res.redirect("/detail?id=" + questionId);
  } catch (error) { next(error); }
});
module.exports = router;
