const Sound = (() => {
  let context, wind, gain, filter, swell
  let muted = false

  function start() {
    if (muted || !window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      wind = context.createBufferSource()
      wind.buffer = buffer
      wind.loop = true
      filter = context.createBiquadFilter()
      gain = context.createGain()
      gain.gain.value = 0
      wind.connect(filter).connect(gain).connect(context.destination)
      const wave = context.createOscillator()
      swell = context.createGain()
      wave.frequency.value = 0.15
      swell.gain.value = 0
      wave.connect(swell).connect(gain.gain)
      wave.start()
      wind.start()
      ambient()
    }
    if (context.state === "suspended") context.resume()
  }

  function ambient() {
    if (!context) return
    const bg = document.body.dataset.bg
    const rain = ["night", "shelter"].includes(bg)
    const sea = ["day", "return", "after"].includes(bg)
    const now = context.currentTime
    filter.frequency.setTargetAtTime(rain ? 2900 : sea ? 950 : 410, now, 0.35)
    swell.gain.setTargetAtTime(sea ? 0.045 : 0.008, now, 0.3)
    gain.gain.setTargetAtTime(sea ? 0.08 : 0.043, now, 0.35)
  }

  function play(kind) {
    start()
    if (!context || muted) return
    const notes = {
      tap: [620], yes: [523, 659, 784], no: [392, 330], start: [330, 494, 659, 740],
      found: [784, 1047], medal: [392, 494, 587, 784, 988, 1175]
    }
    notes[kind].forEach((freq, i) => {
      const tone = context.createOscillator()
      const volume = context.createGain()
      const time = context.currentTime + 0.093 * i
      tone.frequency.value = freq
      volume.gain.setValueAtTime(0, time)
      volume.gain.linearRampToValueAtTime(kind === "tap" ? 0.032 : 0.085, time + 0.012)
      const end = time + (kind === "tap" ? 0.12 : 0.68)
      volume.gain.exponentialRampToValueAtTime(0.0001, end)
      tone.connect(volume).connect(context.destination)
      tone.start(time)
      tone.stop(end)
    })
  }

  function pause() {
    if (muted || document.hidden) context?.suspend()
    else context?.resume()
  }

  document.addEventListener("visibilitychange", pause)
  return {
    play, ambient,
    muted: () => muted,
    mute(value) {
      muted = value
      pause()
      if (!muted) play("found")
    }
  }
})()

// 位置按原画百分比标记。只重绘倒影所在的小块海面，岸边和人物保持清晰。
function animateShore(layer, image, name) {
  const water = {
    cover: [42, 60, 23, 10], day: [9, 41, 42, 17], coast: [18, 36, 34, 20],
    night: [7, 35, 26, 12], fire: [10, 38, 21, 12], after: [64, 48, 20, 13],
    swim: [8, 72, 84, 24], waving: [8, 72, 84, 24], rocks: [6, 81, 88, 15],
    resting: [39, 23, 46, 19], arrival: [4, 78, 92, 18]
  }[name]
  if (!water) return
  const flame = { cover: [74, 71, 5, 9], fire: [80, 66, 18, 36] }[name]
  function place(element, [x, y, width, height]) {
    Object.assign(element.style, {
      left: x + "%", top: y + "%", width: width + "%", height: height + "%"
    })
    layer.append(element)
  }
  if (flame) {
    const glow = document.createElement("div")
    glow.className = "flame"
    place(glow, flame)
  }
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const reduce = matchMedia("(prefers-reduced-motion: reduce)")
  image.decode().then(() => {
    if (!layer.isConnected) return
    place(canvas, water)
    const [left, top, width, height] = water
    const x = image.naturalWidth * left / 100
    const y = image.naturalHeight * top / 100
    canvas.width = Math.round(image.naturalWidth * width / 100)
    canvas.height = Math.round(image.naturalHeight * height / 100)
    function ripple() {
      if (!layer.isConnected) return
      if (!document.hidden && !reduce.matches) {
        const t = performance.now() / 640
        for (let row = 0; row < canvas.height; row += 2) {
          const dx = 3 * Math.sin(row * .18 + t) + 2 * Math.cos(row * .31 - t)
          const dy = 1.6 * Math.sin(row * .34 - t)
          ctx.drawImage(image, x + dx, y + row + dy, canvas.width, 2, 0, row, canvas.width, 2)
        }
      }
      setTimeout(ripple, 80)
    }
    ripple()
  }).catch(() => {}) // 解码失败时保留静态背景
}

// 原来的物件随场景切换移除，用独立的副本完成收进手记的动作。
function collectImage(source) {
  if (!source?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const from = source.getBoundingClientRect()
  const to = document.querySelector('header [data-action="journal"]').getBoundingClientRect()
  const dx = to.left + to.width / 2 - from.left - from.width / 2
  const dy = to.top + to.height / 2 - from.top - from.height / 2
  const copy = source.cloneNode()
  copy.className = "pickup"
  copy.alt = ""
  Object.assign(copy.style, {
    left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px"
  })
  document.body.append(copy)
  const flight = copy.animate([
    { transform: "scale(1)" },
    { transform: "translateY(-12px) scale(1.06) rotate(-4deg)", offset: .25 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0 }
  ], { duration: 680, easing: "ease-in-out" })
  flight.onfinish = flight.oncancel = () => copy.remove()
}

// 先取手持姿势为零点。选中后必须移开，避免同一位置连按两次。
function motionControls(notify, changed) {
  const app = document.querySelector("#app")
  const sight = document.querySelector("#sight")
  const reduce = matchMedia("(prefers-reduced-motion: reduce)")
  let enabled = false
  let origin, pending, target, dwell, cooldown = false
  let x = 0.5, y = 0.5

  function clear() {
    clearTimeout(dwell)
    target?.classList.remove("aimed")
    target = null
    sight.hidden = true
    sight.classList.remove("holding")
  }

  function point(u, v) {
    const active = !document.querySelector("dialog").open && !document.hidden
    if (!active || (enabled && !document.hasFocus())) return clear()
    if (!reduce.matches) {
      app.style.setProperty("--dx", (u - 0.5) * 2 + "%")
      app.style.setProperty("--dy", (v - 0.5) * 2 + "%")
    }
    app.style.setProperty("--x", u * 100 + "%")
    app.style.setProperty("--y", v * 100 + "%")
    if (!enabled) return
    const hit = document.elementFromPoint(u * innerWidth, v * innerHeight)?.closest("main [data-aim]")
    if (target !== hit) clear()
    sight.hidden = false
    if (!hit) cooldown = false
    if (cooldown || !hit || target) return
    target = hit
    target.classList.add("aimed")
    sight.classList.add("holding")
    dwell = setTimeout(() => {
      if (target?.isConnected && !document.hidden && !document.querySelector("dialog").open) {
        cooldown = true
        target.click()
      }
      clear()
    }, 950)
  }

  function orient(event) {
    if (!enabled || event.gamma == null || event.beta == null) return
    clearTimeout(pending)
    if (!origin) {
      origin = { gamma: event.gamma, beta: event.beta }
      x = y = 0.5
      notify("体感已开启 · 倾斜瞄准，停留约一秒确认")
    }
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180
    const horizontal = (event.gamma - origin.gamma) / 36
    const vertical = (event.beta - origin.beta) / 36
    const clamp = value => Math.max(0.01, Math.min(0.99, value))
    x += (clamp(0.5 + horizontal * Math.cos(angle) + vertical * Math.sin(angle)) - x) * 0.32
    y += (clamp(0.5 + vertical * Math.cos(angle) - horizontal * Math.sin(angle)) - y) * 0.32
    point(x, y)
  }

  function stop() {
    clearTimeout(pending)
    window.removeEventListener("deviceorientation", orient)
    enabled = false
    origin = null
    cooldown = false
    clear()
    changed()
  }

  async function toggle() {
    if (enabled) {
      stop()
      notify("体感已关闭")
      return
    }
    const sensor = window.DeviceOrientationEvent
    const unavailable = "没有收到姿态信号，请使用触屏、鼠标或键盘"
    if (!sensor || !window.isSecureContext) return notify(unavailable)
    try {
      if (sensor.requestPermission && await sensor.requestPermission() !== "granted") {
        return notify("未授权体感，可直接点击操作")
      }
    } catch {
      return notify(unavailable)
    }
    enabled = true
    changed()
    window.addEventListener("deviceorientation", orient)
    pending = setTimeout(() => {
      stop()
      notify(unavailable)
    }, 2600)
  }

  app.addEventListener("pointermove", event => {
    if (!enabled) point(event.clientX / innerWidth, event.clientY / innerHeight)
  })
  app.addEventListener("pointerdown", event => {
    if (!enabled && document.body.dataset.phase === "rescue") {
      point(event.clientX / innerWidth, event.clientY / innerHeight)
    }
  })
  window.addEventListener("orientationchange", () => { origin = null })
  window.addEventListener("blur", clear)
  document.addEventListener("visibilitychange", clear)
  return { toggle, clear, enabled: () => enabled }
}
