const Game = (() => {
  const { acts } = CAMP48
  const ranks = ["bronze", "silver", "gold"]
  const lines = new Map()
  for (const act of acts) {
    for (const beat of act.beats) {
      beat.checks.forEach((check, index) => {
        lines.set(check.id, { check, cue: SCENES[beat.id].cues[index], act, beat })
      })
    }
  }

  function fresh(medals = {}) {
    return {
      a: 0, b: 0, q: 0, phase: "intro", medals,
      totalFirst: 0, totalDone: 0, actFirst: 0, actTotal: 0, combo: 0,
      partner: null, route: null, lostBottle: false, mistakes: [], found: [], step: 0, photo: false
    }
  }

  function current(s) {
    const act = acts[s.a]
    const beat = act.beats[s.b]
    return { act, beat, scene: SCENES[beat.id], check: beat.checks[s.q] }
  }

  function restore(raw) {
    if (!raw || !Number.isInteger(raw.a) || !Number.isInteger(raw.b)) return null
    const act = acts[raw.a]
    const beat = act?.beats[raw.b]
    if (!beat) return null
    const s = fresh()
    s.a = raw.a
    s.b = raw.b
    s.q = Number.isInteger(raw.q) && beat.checks[raw.q] ? raw.q : 0
    for (const key of ["totalFirst", "totalDone", "actFirst", "actTotal", "combo"]) {
      if (Number.isInteger(raw[key]) && raw[key] >= 0 && raw[key] <= lines.size) s[key] = raw[key]
    }
    for (const act of acts) {
      if (ranks.includes(raw.medals?.[act.id])) s.medals[act.id] = raw.medals[act.id]
    }
    if (["ben", "emma"].includes(raw.partner)) s.partner = raw.partner
    if (["forest", "coast"].includes(raw.route)) s.route = raw.route
    s.lostBottle = raw.lostBottle === true
    s.photo = raw.photo === true
    if (Array.isArray(raw.mistakes)) s.mistakes = [...new Set(raw.mistakes.filter(id => lines.has(id)))]
    if (Array.isArray(raw.found)) s.found = [...new Set(raw.found.filter(id => Object.hasOwn(PROPS, id)))]
    // v3 的幕卡、逐句脚本都从本场开场继续，已判定的句子不重复计分。
    const phase = raw.phase
    if (phase === "beatDone") finishBeat(s)
    else if (phase === "actDone") recap(s)
    else if (phase === "end") s.phase = "end"
    else if (phase === "partner" && beat.id === "e1b2") s.phase = phase
    else if (phase === "route" && beat.checks[s.q]?.id === "q056") s.phase = phase
    else if ((phase === "rescue" || phase === "reunion") && beat.id === "e4b2") s.phase = phase
    else if (phase === "camera" && beat.id === "e5b2") s.phase = phase
    else if (phase === "pitch" && beat.checks[s.q]?.id === "q058") {
      s.phase = phase
      s.step = raw.step === 1 ? 1 : 0
    }
    else if (phase === "cut" && CUTS[beat.checks[s.q]?.id]) {
      s.phase = phase
      s.step = raw.step === 1 && CUTS[beat.checks[s.q].id].length > 1 ? 1 : 0
    }
    else if (phase === "search" && TARGETS[beat.id]) s.phase = phase
    else if (beat.checks.length && (phase === "q" || phase === "answer")) {
      s.phase = "q"
      if (phase === "answer" && Number.isInteger(raw.pick) && beat.checks[s.q].opts[raw.pick]) {
        s.pick = raw.pick
        s.phase = "answer"
      }
    }
    return s
  }

  function mission(s) {
    const { beat, scene } = current(s)
    if (s.phase === "rescue") {
      return s.route === "coast"
        ? { prompt: "Spot Ben’s bag.", target: "bag", items: ["torch", "bag", "lamp"] }
        : { prompt: "Spot Ben’s lantern.", target: "lamp", items: ["bottle", "torch", "lamp"] }
    }
    const [prompt, ...items] = scene.search
    if (beat.id === "e4b1" && s.lostBottle) {
      return { prompt: "Check Leo’s bag.", target: "bag", items: ["bag", "bottle", "torch"] }
    }
    return { prompt, target: TARGETS[beat.id], items }
  }

  function collect(s, item) {
    if (!["search", "rescue"].includes(s.phase) || item !== mission(s).target) return false
    if (!s.found.includes(item)) s.found.push(item)
    if (s.phase === "rescue") s.phase = "reunion"
    else if (item === "camera") s.phase = "camera"
    else s.phase = "q"
    return true
  }

  function pick(s, choice) {
    const { check } = current(s)
    if (s.phase !== "q" || !Number.isInteger(choice) || !check.opts[choice]) return
    s.pick = choice
    const correct = choice === check.ans
    s.actTotal++
    s.totalDone++
    if (correct) {
      s.actFirst++
      s.totalFirst++
      s.combo++
    } else {
      s.combo = 0
      s.mistakes.push(check.id)
      if (check.id === "q001") s.lostBottle = true
    }
    s.phase = "answer"
  }

  function recap(s) {
    const { act } = current(s)
    const ratio = s.actFirst / s.actTotal
    const rank = ratio >= 0.9 ? "gold" : ratio >= 0.7 ? "silver" : "bronze"
    if (ranks.indexOf(rank) > ranks.indexOf(s.medals[act.id])) s.medals[act.id] = rank
    s.phase = "actDone"
  }

  function finishBeat(s) {
    if (s.b + 1 === acts[s.a].beats.length) return recap(s)
    s.b++
    s.q = 0
    s.phase = "intro"
  }

  function followingLine(s) {
    s.step = 0
    s.q++
    s.phase = "q"
  }

  function next(s, choice) {
    const { beat, scene, check } = current(s)
    switch (s.phase) {
      case "intro":
        if (!beat.checks.length) recap(s)
        else if (scene.search) s.phase = "search"
        else if (beat.id === "e1b2") s.phase = "partner"
        else s.phase = "q"
        break
      case "partner":
        if (!["ben", "emma"].includes(choice)) return
        s.partner = choice
        s.phase = "q"
        break
      case "answer":
        if (CUTS[check.id]) s.phase = "cut"
        else if (check.id === "q056") s.phase = "route"
        else if (check.id === "q058") s.phase = "pitch"
        else if (check.id === "q073") s.phase = "rescue"
        else if (s.q + 1 === beat.checks.length) finishBeat(s)
        else followingLine(s)
        break
      case "cut":
        if (++s.step === CUTS[check.id].length) followingLine(s)
        break
      case "pitch":
        if (++s.step === 2) {
          if (!s.found.includes("rope")) s.found.push("rope")
          followingLine(s)
        }
        break
      case "reunion":
        finishBeat(s)
        break
      case "camera":
        s.photo = true
        s.phase = "q"
        break
      case "route":
        if (!["forest", "coast"].includes(choice)) return
        s.route = choice
        followingLine(s)
        break
      case "actDone":
        if (s.a + 1 === acts.length) s.phase = "end"
        else {
          s.a++
          s.b = s.q = s.actFirst = s.actTotal = 0
          s.phase = "intro"
        }
    }
  }

  return { fresh, current, restore, mission, collect, pick, next, lines }
})()
