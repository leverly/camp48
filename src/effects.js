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
  window.addEventListener("orientationchange", () => { origin = null })
  window.addEventListener("blur", clear)
  document.addEventListener("visibilitychange", clear)
  return { toggle, clear, enabled: () => enabled }
}
