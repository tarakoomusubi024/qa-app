var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { categories } = require("../lib/helpers");

router.post("/", async function(req, res, next) {
  const keyword = req.body.keyword;
  const category = req.body.category;
  const state = req.body.state;
  const sort = req.body.sort;
  try {
    if (typeof keyword !== "string" || keyword.length > 200 ||
        !["all", ...categories].includes(category) ||
        !["all", "open", "resolved"].includes(state) || !["new", "answers"].includes(sort)) {
      return res.status(400).send("検索条件が正しくありません");
    }
    const where = { OR: [{ title: { contains: keyword } }, { content: { contains: keyword } }] };
    if (category !== "all") where.category = category;
    if (state !== "all") where.resolved = state === "resolved";
    let orderBy = [{ createdAt: "desc" }];
    if (sort === "answers") orderBy = [{ answers: { _count: "desc" } }, { createdAt: "desc" }];
    const questions = await prisma.question.findMany({
      where: where, orderBy: orderBy, include: { _count: { select: { answers: true } } }
    });
    res.render("index", { questions: questions, filters: { keyword, category, state, sort } });
  } catch (error) { next(error); }
});
module.exports = router;
