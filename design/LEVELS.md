# 节拍设计与加题规范

## 一、一个节拍的最小结构

```
目标 → 障碍 → 一次语言行动 → 世界可见反应
```

- 节拍内 5–9 题（e5b1 复现节拍 14 题，e5b3 收尾无题）。
- 同一判定点在一个节拍内最多 4 题，且要换说话人或换功能（点名 / 核对 / 描述）。
- 高频判定点（≥6 题）至少分布在 2 个节拍，并在 e5b1 复现。

## 二、三种进入方式

| 方式 | `who` | 典型用法 |
|---|---|---|
| 你说 | `you` | 请求、说明、问路 |
| 帮他说完 | `mia` / `leo` / `ben` / `emma` / `teacher` | 同伴卡词，你补后半句 |
| 纠正误会 | 同上 | 对方说错导致事故，你当场改 |

## 二·五、演出数据（src/app.js 的 STAGING）

每个节拍在 `STAGING` 里有一项：

```js
e1b1: {
  cast: ["mia", "leo", "ben"],        // 上台角色，2–3 人
  props: ["bus", "bags"],             // 本段场景道具
  cam: { s: 1.02, x: 0 },             // 镜头缩放与平移（px）
  script: [                           // 对白，按顺序播放
    { who: "mia", act: "hold",  mood: "neutral", text: "名单上四个人。包都在这儿？" },
    { who: "ben", act: "point", mood: "annoyed", text: "那不是包，那是行李箱。" }
  ]
}
```

规则：

- `who` 取值 `mia/leo/ben/emma/teacher`（`you` 由玩家背影固定在场）；旁白用 `narrator`，由引擎插入 `beat.enter`。
- 每段 3–4 句，前两句交代处境，中间一句冲突，最后一句把玩家推向题目。
- `cast` 不超过 3 人，否则移动端会挤。
- `act` 可取 `point / hold / shrug / cover / wave / shake / nod / step / look / shock`；`mood` 可取 `neutral / happy / sad / annoyed / worried / shocked`。每句台词至少给一个 `act` 或 `mood`，否则角色会像在念稿。
- `props` 可选 `tent / tentDown / bus / crates / sign / bags / fire`；每段至少换一样，让观众感到"地方变了"。
- `cam` 的缩放控制在 1.0–1.1，位移 ±40px 以内，避免把角色挤出画面。

## 三、题目 schema

```js
{
  id: "q017",
  who: "mia",                  // 说话人：you/mia/leo/ben/emma/teacher
  pre: "It's ",                // 空位前半句
  post: " the big tree.",      // 空位后半句
  opts: ["behind","between","under","in"],  // 必须 4 个
  ans: 0,                      // 正确项下标
  p: "p_prep_place",           // 判定点 id（见 src/data.js points）
  ok: "你们绕过大树，看见车尾灯。",   // 答对的世界反应
  no: "你们走向了停车场另一头。"       // 答错的世界反应（剧情内后果）
}
```

渲染时这一行 = `pre + 空位 + post`。空位不放提示词，答对后填入正确答案。

## 四、加题的 5 个约束

1. **4 个选项，只有 1 个正确**，干扰项必须来自同一语法维度（别用明显荒谬项凑数）。
2. **这句台词必须是剧情里非说不可的话**：删掉它，这场戏就演不下去。
3. **答错反应必须是"世界按字面执行"**，不能写"答错了，扣 5 分"。
4. **一个判定点不要在一个节拍反复超过 4 次**；多出来的题分散到后面的节拍。
5. **改题量后跑校验**：

```bash
node tools/coverage.mjs
```

校验会检查：总题数是否为 100、32 个判定点是否全部有题、每节拍题量、同点扎堆、高频点复现、题号重复、答案越界、缺规则说明。

## 五、32 个判定点

代词：形容词性物主 / 名词性物主 / 主格 / 宾格 / 指示 / anything

限定：冠词 / some+不可数 / 所有格 's / 共有所有格 / 名词修饰 / 数词

动词：三单 / 复数主谓 / be 一致 / 助动词后原形 / 助动词与 be / 进行时（lying）/ have got

情态与搭配：can / let sb do / enjoy·spend doing / 不定式 / 疑问词+to do / It's time·Let's / at weekends

句式：there be（存在·就近·否定）/ 特殊疑问词

连词：but / so / or　　词汇：名·形·动·短语辨析　　语用：情景交际

介词：时间 at·on·in / 方位 behind·against

## 六、新增一幕

1. 在 `src/data.js` 的 `acts` 里加一项，`theme` 取 `dawn/day/dusk/night/after` 之一（对应五套场景）。
2. 每幕建议 3 个节拍，总题量 20 左右。
3. 在 `src/app.js` 的 `THEMES` 里确认该主题存在；不需要改引擎。
4. 跑校验，再跑浏览器通关测试。
