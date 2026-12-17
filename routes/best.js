var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, canEdit } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  
  const id = Number(req.body.id);
  const answerId = Number(req.body.answerId);

  try {
    if (!validId(id) || !validId(answerId))
       return res.status(400).send("IDが正しくありません");
        const question = await prisma.question.findUnique({ where: { id: id } });
    
    if (!question) return res.status(404).send("質問が見つかりません");
    
    if (!canEdit(question, req)) return res.status(403).send("変更権限がありません");
    const answer = await prisma.answer.findUnique({ where: { id: answerId } });
    
    if (!answer || answer.questionId !== id) return res.status(404).send("対応する回答が見つかりません");
  
    
    await prisma.question.update({
      where: { id: id }, data: { bestAnswerId: question.bestAnswerId === answerId ? null : answerId }
    });
    res.redirect("/detail?id=" + id);

  } catch (error) { next(error); }
});
module.exports = router;
