var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");

router.get("/", async function(req, res, next) {
  try {
    const questions = await prisma.question.findMany({
      orderBy: { createdAt: "desc" }, include: { _count: { select: { answers: true } } }
    });
    res.render("index", { questions: questions, filters: { keyword: "", category: "all", state: "all", sort: "new" } });
  } catch (error) { next(error); }
});
module.exports = router;
