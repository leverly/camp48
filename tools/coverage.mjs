// 覆盖率校验：100 题 / 全部判定点 / 每场提示与演出
import fs from "node:fs";

const src = fs.readFileSync(new URL("../src/data.js", import.meta.url), "utf8");
const D = new Function(`${src}\nreturn CAMP48;`)();
const story = fs.readFileSync(new URL("../src/story.js", import.meta.url), "utf8");
const { SCENES, CUTS, PROPS, TARGETS, SHOTS } = new Function(`${story}\nreturn { SCENES, CUTS, PROPS, TARGETS, SHOTS };`)();

const problems = [];
const fail = (m) => problems.push(m);

const checks = [];
D.acts.forEach((a, ai) =>
  a.beats.forEach((b, bi) => {
    const scene = SCENES[b.id];
    if (!scene || !D.cast[scene.speaker] || !scene.intro || scene.cues.length !== b.checks.length) {
      fail(`${b.id} 缺少开场、角色或对应台词提示`);
    }
    if (scene?.search || TARGETS[b.id]) {
      const items = scene?.search?.slice(1) ?? [];
      if (!items.includes(TARGETS[b.id]) || new Set(items).size !== 3 || items.some(id => !PROPS[id])) {
        fail(`${b.id} 寻物道具与目标不匹配`);
      }
    }
    if (b.checks.length === 0 && b.id !== "e5b3") {
      fail(`节拍 ${b.id} 没有题`);
    }
    b.checks.forEach((c) => checks.push({ ...c, act: ai, beat: b.id }));
  })
);

// 1. 结构
const ids = new Map();
checks.forEach((c) => {
  if (ids.has(c.id)) fail(`题号重复: ${c.id}`);
  ids.set(c.id, c);
  if (!c.opts || c.opts.length !== 4) fail(`${c.id} 选项不是 4 个`);
  if (!(c.ans >= 0 && c.ans < c.opts.length)) fail(`${c.id} answer 越界`);
  if (!D.points[c.p]) fail(`${c.id} 的判定点不存在: ${c.p}`);
  if (!D.rules[c.p]) fail(`${c.id} 的判定点没有规则说明: ${c.p}`);
});

for (const [id, cut] of Object.entries(CUTS)) {
  if (!ids.has(id) || cut.some(([speaker, text]) => !D.cast[speaker] || !text)) fail(`${id} 过场对白不完整`);
}
const artwork = new Set(["dome", ...Object.keys(PROPS), ...Object.values(SCENES).map(scene => scene.background)]);
for (const [phase, shots] of Object.entries(SHOTS)) {
  for (const [id, name] of Object.entries(shots)) {
    if (phase === "intro" && !SCENES[id]) fail(`分镜找不到场景 ${id}`);
    if (phase === "cut" && !CUTS[id]) fail(`分镜找不到过场 ${id}`);
    if (["q", "correct"].includes(phase) && !ids.has(id)) fail(`分镜找不到台词 ${id}`);
    artwork.add(name);
  }
}
for (const name of artwork) {
  if (!fs.existsSync(new URL(`../src/art/${name}.webp`, import.meta.url))) fail(`缺少插图 ${name}`);
}

// 2. 判定点覆盖
const byPoint = {};
checks.forEach((c) => {
  byPoint[c.p] = (byPoint[c.p] || 0) + 1;
});
const missing = Object.keys(D.points).filter((p) => !byPoint[p]);
missing.forEach((p) => fail(`判定点没有题: ${p} ${D.points[p]}`));

// 3. 题量
if (checks.length !== 100) fail(`总题量 ${checks.length}，应为 100`);

// 4. 每节拍题量 + 同一点不要扎堆
const MAX_PER_BEAT = 9;
const MAX_SAME_POINT = 4;
D.acts.forEach((a) =>
  a.beats.forEach((b) => {
    if (b.id === "e5b3") return;
    if (b.id !== "e5b1" && (b.checks.length < 5 || b.checks.length > MAX_PER_BEAT)) {
      fail(`节拍 ${b.id} 题量 ${b.checks.length}（应为 5–${MAX_PER_BEAT}，e5b1 复现节拍除外）`);
    }
    const counts = {};
    b.checks.forEach((c) => (counts[c.p] = (counts[c.p] || 0) + 1));
    Object.entries(counts).forEach(([p, n]) => {
      if (n > MAX_SAME_POINT) fail(`节拍 ${b.id} 的 ${D.points[p]} 有 ${n} 题，超过 ${MAX_SAME_POINT}`);
    });
  })
);

// 5. 复现：高频点应出现在 ≥2 个节拍
const beatsOfPoint = {};
checks.forEach((c) => {
  beatsOfPoint[c.p] = beatsOfPoint[c.p] || new Set();
  beatsOfPoint[c.p].add(c.beat);
});
Object.entries(byPoint).forEach(([p, n]) => {
  if (n >= 6 && beatsOfPoint[p].size < 2) fail(`${D.points[p]} 有 ${n} 题，但只在一个节拍出现`);
});

// 报告
console.log("=== Camp 48 覆盖报告 ===");
console.log(`幕: ${D.acts.length}  节拍: ${D.acts.reduce((n, a) => n + a.beats.length, 0)}  题: ${checks.length}`);
console.log("");
D.acts.forEach((a) => {
  console.log(`${a.id} ${a.clock} ${a.title}`);
  a.beats.forEach((b) => console.log(`   ${b.id.padEnd(5)} ${b.title.padEnd(4)}  ${b.checks.length} 题`));
});
console.log("");
console.log("判定点（题量 / 涉及节拍数）:");
Object.entries(byPoint)
  .sort((a, b) => b[1] - a[1])
  .forEach(([p, n]) => console.log(`   ${n.toString().padStart(2)}  ${beatsOfPoint[p].size}拍  ${D.points[p]}`));
console.log("");
if (problems.length) {
  console.log("✗ 问题:");
  problems.forEach((p) => console.log("  - " + p));
  process.exit(1);
} else {
  console.log("✓ 100 题 / 全部判定点覆盖 / 节拍题量合格 / 无重复题号");
}
