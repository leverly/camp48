(() => {
  "use strict"
  const $ = selector => document.querySelector(selector)
  const header = $("header")
  const main = $("main")
  const dialog = $("dialog")
  const saveKey = "camp48.save.v4"
  const { acts, cast, rules, points } = CAMP48
  const art = name => `src/art/${name}.webp`
  const number = value => String(value).padStart(2, "0")
  const motion = motionControls(notify, renderHeader)
  const chapters = ["一", "二", "三", "四", "五"]
  const grades = { gold: "金", silver: "银", bronze: "铜" }
  let state, playing = false, toastTimer, tab, reviewId
  let storageWarning = false
  try {
    state = Game.restore(JSON.parse(localStorage.getItem(saveKey) || localStorage.getItem("camp48.save.v3")))
    if (localStorage.getItem("camp48.muted") === "1") Sound.mute(true)
  } catch { state = null }

  function save() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state))
    } catch {
      if (!storageWarning) notify("浏览器存储不可用，本次进度仅在当前页面有效")
      storageWarning = true
    }
  }

  function notify(message) {
    const toast = $("#toast")
    toast.textContent = message
    toast.classList.add("visible")
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2700)
  }

  const paths = {
    tent: "M2 20 12 4l10 16H2Zm6 0 4-7 4 7M4 4l3 1m9-2 1 1m3 4h3m-1.5-1.5v3M1 10h3m-1.5-1.5v3",
    sound: "M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
    muted: "M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5",
    full: "M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5",
    shrink: "M8 3v5H3m13-5v5h5M3 16h5v5m8 0v-5h5",
    phone: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM11 18h2M3 8q-2 4 0 8M21 8q2 4 0 8",
    play: "M5 4Q5 2 7 3l13 8q2 1 0 2L7 21q-2 1-2-1Z",
    book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    ear: "M3 14v-2a9 9 0 0 1 18 0v2M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z",
    next: "M4 12h16m-6-6 6 6-6 6",
    close: "m6 6 12 12M18 6 6 18",
    home: "M3 10 12 3l9 7v10h-6v-7H9v7H3z",
    pin: "M12 22Q4 14 4 10a8 8 0 0 1 16 0q0 4-8 12ZM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    star: "M12 2l3 7 7 .6-5.3 5L18 22l-6-3.7L6 22l1.3-7.4-5.3-5L9 9z",
    replay: "M3 4v6h6M4 9a9 9 0 1 1 0 7"
  }
  function icon(name) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${name === "play" ? "currentColor" : "none"}"
      stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
  }

  function control(action, glyph, label, active = false) {
    return `<button class="round ${active ? "active" : ""}" data-action="${action}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`
  }

  function advance(label) {
    return `<button data-aim class="primary" data-action="next">${label} ${icon("next")}</button>`
  }

  function renderHeader() {
    document.body.classList.toggle("tilt", motion.enabled())
    let left = `<div class="brand">${icon("tent")}<strong>英语社团</strong><span>初一英语互动剧</span></div>`
    if (playing) {
      const { act, beat, scene } = Game.current(state)
      left = `<div class="location">${control("home", "home", "保存并返回首页")}
        <div><small>第${chapters[state.a]}幕 · ${act.title}　${scene.time}</small>
        <strong>${beat.title} <span>${act.place}</span></strong></div></div>`
    }
    header.innerHTML = `${left}<nav>
      ${playing ? control("journal", "book", "营地手记") : ""}
      ${control("motion", "phone", motion.enabled() ? "关闭体感" : "开启倾斜体感", motion.enabled())}
      ${control("sound", Sound.muted() ? "muted" : "sound", Sound.muted() ? "开启声音" : "静音")}
      ${document.fullscreenEnabled ? control("full", document.fullscreenElement ? "shrink" : "full", "切换全屏") : ""}
    </nav>`
  }

  function backdrop(name) {
    if (document.body.dataset.bg === name) return
    document.body.dataset.bg = name
    const scene = $("#scene")
    const old = scene.lastElementChild
    const img = new Image()
    img.src = art(name)
    img.alt = ""
    const layer = document.createElement("div")
    layer.className = "landscape"
    layer.append(img)
    scene.append(layer)
    animateShore(layer, img, name)
    if (old) img.decode().catch(() => {}).then(() => setTimeout(() => old.remove(), 600))
    const rain = name === "night"
    $("#weather").innerHTML = Array.from({ length: rain ? 75 : 24 }, () =>
      `<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-duration:${rain ? 0.5 + Math.random()*0.4 : 4 + Math.random()*7}s;animation-delay:-${Math.random()*10}s"></i>`
    ).join("")
    Sound.ambient()
  }

  function stageArt(who, worried = false, shot) {
    const stage = $("#stage")
    const key = shot || who + (worried ? "-worried" : "")
    if (stage.dataset.key === key) return
    stage.dataset.key = key
    stage.dataset.shot = shot || ""
    stage.style.removeProperty("--still")
    stage.replaceChildren()
    if (!key) return
    const image = new Image()
    image.alt = ""
    if (shot) {
      const frame = document.createElement("div")
      frame.className = "shot"
      frame.append(image)
      stage.append(frame)
      if (shot === "packs") {
        for (let n = 1; n <= 4; n++) {
          const marker = document.createElement("b")
          marker.textContent = n
          marker.style.left = (n * 23 - 7.5) + "%"
          marker.style.animationDelay = (n * .32) + "s"
          frame.append(marker)
        }
      }
      // 连接较慢时从图片就绪再开始运镜，加载失败时回到说话人。
      image.onload = () => {
        if (!frame.isConnected) return
        stage.style.setProperty("--still", `url("${image.src}")`)
        frame.classList.add("ready")
        animateShore(frame, image, shot)
      }
      image.onerror = () => {
        if (frame.isConnected) stageArt(who, worried)
      }
    } else stage.append(image)
    image.src = art(key)
  }

  function titleScreen() {
    stageArt("")
    backdrop("cover")
    const resume = state && state.phase !== "end"
    return `<section class="title">
      <div class="wordmark">
        <h1><img alt="Camp 48" src="${art("logo")}"><span>四十八小时</span></h1>
        <p>${resume ? `第${chapters[state.a]}幕 · ${Game.current(state).beat.title}　${state.totalDone} / 100 句` : "两天一夜，用英语写下你的露营故事。"}</p>
      </div>
      <div class="actions">
        <button class="primary" data-action="start" data-aim>${icon("play")}${resume ? "继续冒险" : "开始冒险"}</button>
        <button class="secondary" data-action="journal">${icon("book")}营地手记</button>
      </div>
    </section>
    <footer><span>${icon("ear")}戴上耳机，沉浸体验</span>
      <button data-action="help">玩法说明 <b>?</b></button></footer>`
  }

  function speakerFor(check, scene) {
    if (check.who === "you") return state.partner || scene.speaker
    if (check.id === "q011") return "mia"
    return check.who
  }

  function introText(beat, scene) {
    const partner = cast[state.partner]?.name
    switch (beat.id) {
      case "e1b3": return `${partner || "Mia"} 刚查过了，红袋子上了隔壁班的车！听见喇叭了吗？先找到我们的车吧。`
      case "e2b2": return state.partner === "emma"
        ? "Emma 记下了红袋子上的徽章。找出清单，看看我们组究竟少了什么。"
        : scene.intro
      case "e2b3": return state.partner === "ben"
        ? "我照你说的问过了。红袋子在隔壁班，标签却糊了……陪我先去借一顶好吗？"
        : scene.intro
      case "e4b1": {
        const where = state.route === "coast" ? "海风把帐篷吹得直晃。" : "松枝把雨点甩在帐篷上。"
        return where + (state.lostBottle
          ? "灯灭了！早上水壶放错了包，手电也混进去了。快找 Leo 的蓝背包。"
          : "灯灭了！还好早上你分清了水壶，手电就在旁边。快把它找出来！")
      }
      default: return scene.intro
    }
  }

  function speech(name, content, action) {
    return `<section class="speech"><div><h2>${name}</h2><p>${content}</p></div>${action}</section>`
  }

  function decision(partner) {
    const options = partner ? [["ben", "和 Ben 核对车次"], ["emma", "和 Emma 查行李牌"]]
      : [["forest", "去林间空地避风"], ["coast", "去海边高坡看日出"]]
    const buttons = options.map(([value, label], i) =>
      `<button data-aim data-action="next" data-value="${value}"><kbd>${i + 1}</kbd>${label}</button>`).join("")
    return speech(partner ? "Emma" : "Ben", partner ? "你想让谁当你的搭档？" : "天快黑了。领队，今晚在哪儿扎营？",
      `<div class="options decision">${buttons}</div>`)
  }

  function searchScene() {
    const { prompt, items } = Game.mission(state)
    const rescue = state.phase === "rescue"
    const positions = rescue ? [[14,59],[50,42],[82,68]] : [[18,66],[49,59],[81,72]]
    const note = rescue ? (state.route === "coast" ? "Ben 往海边去了！找他的蓝背包。" : "林子里有光！快找 Ben 的营灯。") : "场景探索"
    return `<div class="objective"><small>${note}</small><h2>${prompt}</h2></div>
      ${items.map((item,i) => `<button data-aim class="prop" aria-label="${PROPS[item]}" data-action="find" data-value="${item}"
        style="left:${positions[i][0]}%;top:${positions[i][1]}%"><img src="${art(item)}" alt=""><kbd>${i+1}</kbd></button>`).join("")}
      <p class="tip">${icon("phone")}<span>${rescue ? "移动光束，点选线索" : "点选物品，或点击右上角手机图标开启体感"}</span>
        <span>${rescue ? "倾斜手机，照住线索约一秒" : "倾斜手机，将光圈停在物品上"}</span></p>`
  }

  function tentRig(position, handle = "") {
    return `<div class="rig ${position}">
      <img src="${art("dome")}" alt="">
      <i class="line-left"></i><i class="line-right"></i>
      ${handle}
    </div>`
  }

  function pitchTent() {
    const side = state.step === 0 ? "left" : "right"
    const label = state.step === 0 ? "向左绷紧风绳" : "向右固定另一端"
    const handle = `<button class="anchor ${side}" data-action="next" data-aim aria-label="${label}">${icon("next")}</button>`
    return `<div class="objective"><small>帮 Ben 扎营 · ${state.step + 1} / 2</small>
      <h2>Pull the rope to the ${side}.</h2></div>
      ${tentRig(side, handle)}
      <p class="tip"><span>点选箭头或按回车拉紧风绳</span><span>倾斜手机，让光圈对准箭头</span></p>`
  }

  function takePhoto() {
    return `<div class="viewfinder"><img src="${art("friends")}" alt="彩虹下的社团伙伴">
        <span>对准镜头 · 留下合影</span>
        <button data-action="next" class="shutter" data-aim aria-label="拍摄合影"></button>
      </div>`
  }

  // 固定每句的排列，读档后位置不变，避免原题答案集中在第一项。
  function options(check, retry) {
    let seed = Number(check.id.slice(1)) + (retry ? 100 : 0)
    const order = [0, 1, 2, 3]
    for (let i = 3; i > 0; i--) {
      seed = (seed * 16807) % 2147483647
      const index = seed % (i + 1)
      ;[order[i], order[index]] = [order[index], order[i]]
    }
    return order.map((index, i) => `<button data-aim data-action="${retry ? "practice" : "pick"}" data-value="${index}">
      <kbd>${"ABCD"[i]}</kbd>${check.opts[index]}</button>`).join("")
  }

  function sentence(check, reveal) {
    return `<div class="english" lang="en">${check.pre}<em>${reveal ? check.opts[check.ans] : "　　"}</em>${check.post}</div>`
  }

  function feedback(check, pick) {
    const correct = check.ans === pick
    return `<div class="feedback"><p>${correct ? check.ok : check.no}</p>
      <small>${correct ? points[check.p] : `你选了 ${check.opts[pick]} · ${points[check.p]}`}</small>
      <span>${LINE_NOTES[check.id] || rules[check.p]}</span></div>`
  }

  function dialogue({ beat, scene, check }, shot) {
    const reveal = state.phase === "answer"
    const correct = state.pick === check.ans
    const who = speakerFor(check, scene)
    const raisingTent = !reveal && check.id === "q059"
    stageArt(raisingTent ? "" : who, reveal ? !correct : state.a === 3 && state.b < 2, shot)
    const answerForPlayer = check.who === "you" || check.pre.includes("—") || ["q011","q023","q052","q075","q082","q100"].includes(check.id)
    let cue = scene.cues[state.q]
    if (check.id === "q057") cue = (state.route === "coast" ? "海边的坡上全是露水。" : "树下刚积了水。") + cue
    const cueLabel = answerForPlayer ? "轮到你说" : `帮 ${cast[who].name} 接话`
    return `${raisingTent ? tentRig("raised") : ""}
    <section class="dialogue ${reveal ? "revealed" : ""}">
      <div class="line"><h2>${reveal ? correct ? "接上了" : "再说一遍" : cueLabel}</h2>
        <span>${reveal && state.combo >= 3 ? `连续 ${state.combo} 句　·　` : ""}${number(state.q + 1)} / ${number(beat.checks.length)}</span></div>
      ${!reveal ? `<p class="cue">${cue}</p>` : ""}
      ${sentence(check, reveal)}
      ${reveal ? `<div class="result">${feedback(check, state.pick)}${advance("继续")}</div>`
        : `<div class="options">${options(check, false)}</div>`}
    </section>`
  }

  function recap(act) {
    const ending = state.phase === "end"
    const rank = state.medals[act.id]
    const score = state.totalFirst
    const title = score >= 90 ? "虹桥缔造者" : score >= 70 ? "四十八小时的领队" : score >= 50 ? "说出口的人" : "赶上车的人"
    const place = state.route === "coast" ? "海边高坡" : "林间空地"
    const memory = state.partner && state.route ? `你和 ${cast[state.partner].name} 在${place}度过了雨夜。` : ""
    const summary = ending ? memory + "明年夏天，海岬再见。" : act.hook
    return `<section class="recap">
      <small>${icon("star")} ${ending ? "全剧终" : `第${chapters[state.a]}幕完成 · 最佳${grades[rank]}章`}</small>
      <h2>${ending ? title : act.medal[rank]}</h2>
      <p>${summary}</p>
      <strong>首次说对　${ending ? score : state.actFirst} / ${ending ? state.totalDone : state.actTotal} 句</strong>
      <div class="actions">${ending ? '<button class="primary" data-action="home">返回首页</button>' : advance(state.a === 4 ? "查看结局" : "下一幕")}
      <button class="secondary" data-action="mistakes">错句重演 · ${state.mistakes.length}</button></div></section>`
  }

  function playScreen() {
    const { act, beat, scene, check } = Game.current(state)
    const phase = state.phase
    const shot = storyShot(state, beat, check)
    let background = scene.background
    if (beat.id === "e3b3" && state.route) background = state.route
    if (state.a === 0 && (phase === "actDone" || check?.id === "q020" && phase === "answer")) background = "bus"
    if (phase === "end") background = "cover"
    backdrop(background)
    if (phase === "q" || phase === "answer") return dialogue({ beat, scene, check }, shot)
    if (phase === "reunion") {
      stageArt("ben", false, shot)
      const clue = state.route === "coast" ? "你认出了我的蓝背包！" : "你看见我的营灯啦！"
      return speech("Ben", clue + "我刚从隔壁营地回来。你们猜，我在红袋子里发现了什么？", advance("回到火边"))
    }
    if (phase === "cut") {
      const [who, text] = CUTS[check.id][state.step]
      stageArt(who, ["q035", "q071", "q075"].includes(check.id) && state.step === 0, shot)
      return speech(cast[who].name, text, advance("继续"))
    }
    if (phase === "intro") {
      stageArt(scene.speaker, ["e2b2", "e2b3", "e4b1", "e4b2"].includes(beat.id), shot)
      const label = scene.search ? "开始寻找" : beat.checks.length ? "继续" : "收下回忆"
      return speech(cast[scene.speaker].name, introText(beat, scene), advance(label))
    }
    if (phase === "partner" || phase === "route") {
      stageArt(phase === "partner" ? "emma" : "ben", false, shot)
      return decision(phase === "partner")
    }
    stageArt("")
    if (phase === "pitch") return pitchTent()
    if (phase === "camera") return takePhoto()
    if (phase === "search" || phase === "rescue") return searchScene()
    return recap(act)
  }

  function render() {
    motion.clear()
    document.body.dataset.phase = playing ? state.phase : "title"
    renderHeader()
    main.innerHTML = playing ? playScreen() : titleScreen()
    main.scrollTop = 0
  }

  function journey() {
    const collected = state?.found.map(id => `<figure><img src="${art(id)}" alt=""><figcaption>${PROPS[id]}</figcaption></figure>`).join("")
    const list = acts.map((act, index) => {
      const rank = state?.medals[act.id]
      const here = state && state.phase !== "end" && state.a === index
      return `<li class="${here ? "here" : ""}"><img src="${art(act.theme)}" alt="">
        <div><strong>第${chapters[index]}幕　${act.title}</strong>
        <small>${act.beats.map(b => b.title).join(" · ")}</small></div>
        <span>${rank ? grades[rank] + "章" : here ? "进行中" : act.clock}</span></li>`
    }).join("")
    return `<p>两天一夜 · 5 幕 15 场 · 已说出 ${state?.totalDone || 0} / 100 句</p>
      <ol>${list}</ol>${collected ? `<h3>旅途收藏</h3><div class="collection">${collected}</div>` : ""}
      ${state?.photo ? `<img class="print" src="${art("friends")}" alt="彩虹下的社团合影">` : ""}
      ${state ? `<button class="text" data-action="reset">${icon("replay")} 重新开始冒险</button>` : ""}`
  }

  function mistakes() {
    if (!state?.mistakes.length) return "<p>暂无待重演的台词。旅途中没接上的句子会收在这里，重演成功后就能划掉。</p>"
    return `<p>还有 ${state.mistakes.length} 句待重演。练习成绩独立于剧情得分。</p>` +
      state.mistakes.map(id => {
        const { check, beat } = Game.lines.get(id)
        return `<button class="mistake" data-action="review" data-value="${id}">
          <small>${beat.title} · ${points[check.p]}</small><strong>${check.pre}___${check.post}</strong>${icon("next")}</button>`
      }).join("")
  }

  function help() {
    return `<h3>你是英语社团的小领队</h3>
      <p>和 Mia、Leo、Ben、Emma 一起，赶在天黑前找回一顶失踪的帐篷。跟着同伴的提示，选出一句合适的英语，再试着大声说出来。</p>
      <h3>体感探索</h3><p>握稳手机，点右上角的手机图标授权。以此刻的姿势为中心，左右和前后倾斜，把光圈停在物品或选项上约一秒。移开光圈后可再次选择。关闭再开启可以重新校准。</p>
      <h3>触控和键盘</h3><p>直接点选，或用 1–4、A–D 选择，回车继续，Esc 打开或收起手记。剧情自动保存到当前浏览器。</p>
      <h3>营地勋章</h3><p>每幕首次接对九成获金章，七成获银章，其余获铜章。手记保留最佳勋章和本次旅程的错句。</p>`
  }

  function journal(section) {
    tab = section
    motion.clear()
    const pages = { journal: "行程", mistakes: "错句重演", help: "玩法说明" }
    dialog.innerHTML = `<div class="dialog-head"><h2>${icon("book")} 营地手记</h2>${control("close", "close", "关闭")}</div>
      <div class="tabs">${Object.entries(pages).map(([id, name]) =>
        `<button data-action="${id}" aria-pressed="${id === tab}">${name}</button>`).join("")}</div>
      <section>${tab === "help" ? help() : tab === "mistakes" ? mistakes() : journey()}</section>`
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }

  function review(pick) {
    const { check, cue } = Game.lines.get(reviewId)
    const reveal = pick !== undefined
    const correct = pick === check.ans
    if (correct) {
      state.mistakes = state.mistakes.filter(id => id !== reviewId)
      save()
    }
    if (reveal) Sound.play(correct ? "yes" : "no")
    dialog.querySelector("section").innerHTML = `<p>${cue}</p>${sentence(check, reveal)}
      ${reveal ? feedback(check, pick) : `<div class="options">${options(check, true)}</div>`}
      <button class="text" data-action="mistakes">${correct ? "重演成功 · " : ""}返回错句</button>
      ${reveal && !correct ? `<button class="primary" data-action="review" data-value="${reviewId}">再说一次</button>` : ""}`
    dialog.scrollTop = 0
  }

  function act(action, value) {
    if (["pick", "next", "home", "restart"].includes(action)) $("#toast").classList.remove("visible")
    switch (action) {
      case "start":
      case "restart":
        if (!state || action === "restart" || state.phase === "end") state = Game.fresh(state?.medals)
        dialog.close()
        playing = true
        Sound.play("start")
        break
      case "reset":
        dialog.querySelector("section").innerHTML = `<p>重新开始将清空本次进度和错句，保留历史最佳勋章。确定出发吗？</p>
          <div class="actions"><button class="primary" data-action="restart">重新开始</button>
          <button class="secondary" data-action="journal">取消</button></div>`
        dialog.scrollTop = 0
        return
      case "home":
        playing = false
        break
      case "pick":
        Game.pick(state, Number(value))
        Sound.play(state.combo ? "yes" : "no")
        if (CAMP48.praise["combo" + state.combo]) notify(CAMP48.praise["combo" + state.combo][0])
        break
      case "next":
        if (state.phase === "camera") {
          collectImage($(".viewfinder img"))
          notify("合影已放入营地手记")
        }
        Game.next(state, value)
        Sound.play(state.phase === "actDone" ? "medal" : "tap")
        break
      case "find":
        if (!Game.collect(state, value)) {
          Sound.play("no")
          notify(`这是${PROPS[value]}，再找找看。`)
          return
        }
        Sound.play("found")
        collectImage($(`.prop[data-value="${value}"] img`))
        notify(`找到了${PROPS[value]}！`)
        break
      case "review":
        reviewId = value
        return review()
      case "practice": return review(Number(value))
      case "close": return dialog.close()
      case "help":
      case "journal":
      case "mistakes": return journal(action)
      case "motion":
        Sound.play("tap")
        return motion.toggle()
      case "sound":
        Sound.mute(!Sound.muted())
        try { localStorage.setItem("camp48.muted", Sound.muted() ? "1" : "0") } catch {}
        return renderHeader()
      case "full": {
        const toggle = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        toggle.catch(() => notify("当前浏览器无法进入全屏"))
        return
      }
      default: return
    }
    save()
    render()
  }

  document.addEventListener("fullscreenchange", renderHeader)
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]")
    if (button) act(button.dataset.action, button.dataset.value)
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
    }
  })
  document.addEventListener("keydown", event => {
    if (event.repeat && event.key === "Enter") event.preventDefault()
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key === "Escape" && !dialog.open) {
      event.preventDefault()
      return journal("journal")
    }
    const root = dialog.open ? dialog : main
    if (event.key === "Enter" && !dialog.open && !event.target.closest("button")) {
      event.preventDefault()
      root.querySelector(".primary,.anchor,.shutter")?.click()
    }
    const index = "1234abcd".indexOf(event.key.toLowerCase())
    if (index >= 0) root.querySelectorAll(".options button,.prop")[index % 4]?.click()
  })
  render()
})()
