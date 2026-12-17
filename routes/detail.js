var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { validId } = require("../lib/helpers");

router.get("/", async function(req, res, next) {
  const id = Number(req.query.id);
  try {
    if (!validId(id)) return res.status(400).send("IDが正しくありません");
    
    const question = await prisma.question.findUnique({ where: { id: id } });
    
    if (!question) return res.status(404).send("質問が見つかりません");
    const answers = await prisma.answer.findMany({
      where: { questionId: id }, orderBy: { createdAt: "asc" },
      include: { likes: { select: { userId: true } } }
    });
    
    res.render("detail", { question: question, answers: answers });
  } catch (error) { next(error); }
});
module.exports = router;
