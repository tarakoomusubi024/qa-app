var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const answerId = Number(req.body.answerId);
  const userId = req.session.userId;

  try {
    if (!validId(answerId)) 
      return res.status(400).send("IDが正しくありません");
      const answer = await prisma.answer.findUnique({ where: { id: answerId } });
      if (!answer) return res.status(404).send("回答が見つかりません");
      if (req.body.action === "remove") {
      await prisma.like.deleteMany({ where: { userId: userId, answerId: answerId } });
    } else if (req.body.action === "add") {
      await prisma.like.upsert({
        where: { userId_answerId: { userId: userId, answerId: answerId } },
        update: {}, create: { userId: userId, answerId: answerId }
      });
      
    } else return res.status(400).send("操作が正しくありません");
    res.redirect("/detail?id=" + answer.questionId);
  } catch (error) { next(error); }
});
module.exports = router;
