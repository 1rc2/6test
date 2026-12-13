/* 生成题库索引 data/papers-index.js
 *
 * 题库以「一套一文件」的形式放在 data/papers/<id>.js，内容为：
 *   window.CET6_PAPER_MAP = window.CET6_PAPER_MAP || {};
 *   window.CET6_PAPER_MAP["<id>"] = { ...整套试卷... };
 *
 * 本脚本读取该目录下所有试卷，抽取首页/单项训练需要的元数据与答案，
 * 拼成 data/papers-index.js（页面首屏只加载这一个文件，题面按需加载）。
 *
 * 用法：node tools/build-index.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const PAPER_DIR = path.join(DATA_DIR, "papers");
const OUT_FILE = path.join(DATA_DIR, "papers-index.js");

// JSON 中的 U+2028/U+2029 在旧引擎的 JS 字面量里非法，写文件前转义
function toJs(value) {
  return JSON.stringify(value)
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function readPapers() {
  if (!fs.existsSync(PAPER_DIR)) {
    throw new Error("找不到目录 " + PAPER_DIR);
  }
  const files = fs
    .readdirSync(PAPER_DIR)
    .filter((f) => f.endsWith(".js"))
    .sort();

  const papers = [];
  files.forEach((file) => {
    const full = path.join(PAPER_DIR, file);
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(full, "utf8"), ctx, { filename: full });
    const map = ctx.window.CET6_PAPER_MAP || {};
    const id = file.replace(/\.js$/, "");
    const paper = map[id];
    if (!paper) {
      throw new Error(file + " 未写入 window.CET6_PAPER_MAP[" + id + "]");
    }
    papers.push(paper);
  });
  return papers;
}

// 收集 55 道客观题的答案，供单项训练跨卷统计
function answersOf(p) {
  const out = {};
  const add = (list) => {
    (list || []).forEach((q) => {
      if (q && q.no != null && q.answer) out[q.no] = q.answer;
    });
  };
  ((p.listening || {}).groups || []).forEach((g) => add(g.questions));
  add((p.banked || {}).questions);
  add((p.matching || {}).questions);
  (p.careful || []).forEach((g) => add(g.questions));
  return out;
}

function metaOf(p) {
  return {
    id: p.id,
    date: p.date,
    set: p.set,
    title: p.title,
    audio: p.audio,
    answerCount: p.answerCount == null ? 55 : p.answerCount,
    totalCount: p.totalCount == null ? 55 : p.totalCount,
    gradeable: p.gradeable !== false,
    answers: answersOf(p),
  };
}

function main() {
  const papers = readPapers();
  if (!papers.length) throw new Error("data/papers 下没有试卷文件");

  const header =
    "/* 题库索引：只含元数据与答案，供首页列表与单项训练统计使用。\n" +
    "   完整题面/解析在 data/papers/<id>.js，做题时按需加载（window.CET6_PAPER_MAP）。\n" +
    "   本文件由 tools/build-index.js 生成，不要手工编辑。 */\n";

  fs.writeFileSync(
    OUT_FILE,
    header +
      "window.CET6_PAPERS=" + toJs(papers.map(metaOf)) + ";\n" +
      "window.CET6_PENDING=window.CET6_PENDING||[];\n"
  );

  const bytes = fs.statSync(OUT_FILE).size;
  console.log("已生成 " + path.relative(ROOT, OUT_FILE) + "：" + papers.length + " 套，索引 " + bytes + " 字节");
}

main();
