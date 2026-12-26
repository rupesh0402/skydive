// Lightweight offline DOM + canvas harness. With @napi-rs/canvas installed it
// exercises real Canvas 2D drawing and sketch pixels; otherwise the model tests
// use the dependency-free drawing stub. Browser tests are separate.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
let native;
try {
  native = require("@napi-rs/canvas");
} catch {}
const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "plane-game.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
function stubContext(w, h) {
  const pixels = new Uint8ClampedArray(w * h * 4);
  const base = {
    getImageData: () => ({ data: pixels }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : () => {}) });
}
class Element {
  constructor(id, tag = "div", width = 0, height = 0) {
    this.id = id;
    this.tag = tag;
    this.width = width;
    this.height = height;
    this.value = "#edab67";
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this.children = [];
    this.open = false;
    this.surface = tag === "canvas" && native ? native.createCanvas(width, height) : null;
    this.context =
      tag === "canvas"
        ? this.surface
          ? this.surface.getContext("2d")
          : stubContext(width, height)
        : null;
  }
  addEventListener(name, callback) {
    (this.listeners[name] ??= []).push(callback);
  }
  emit(name, fields = {}) {
    const event = {
      target: this,
      button: 0,
      clientX: 0,
      clientY: 0,
      pointerId: 1,
      repeat: false,
      preventDefault() {
        this.prevented = true;
      },
      ...fields,
    };
    for (const cb of this.listeners[name] || []) cb(event);
    return event;
  }
  click() {
    if (!this.disabled) this.emit("click");
  }
  setAttribute(k, v) {
    this.attributes[k] = v;
  }
  getBoundingClientRect() {
    return this.bounds || { left: 0, top: 0, width: this.width, height: this.height };
  }
  getContext() {
    return this.context;
  }
  setPointerCapture() {}
  appendChild(e) {
    this.children.push(e);
    e.parent = this;
  }
  querySelectorAll(s) {
    return this.children.filter((e) => s === "." + e.className);
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((e) => e !== this);
  }
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
  }
  matches(s) {
    return s.split(",").some((t) => t.trim() === this.tag);
  }
}
function createHarness(localStorage) {
  const elements = {};
  for (const m of html.matchAll(/<([\w-]+)[^>]*?\bid="([^"]+)"[^>]*>/g)) {
    const [, tag, id] = m;
    elements[id] = new Element(
      id,
      tag,
      tag === "canvas" ? (id === "sky" ? 900 : 360) : 0,
      tag === "canvas" ? (id === "sky" ? 500 : 180) : 0,
    );
  }
  // Canvas.drawImage must receive the underlying native surface.
  if (native) {
    const c = elements.sky.context,
      draw = c.drawImage.bind(c);
    c.drawImage = (source, ...rest) => draw(source.surface || source, ...rest);
  }
  const document = new Element("document");
  document.getElementById = (id) => elements[id] || null;
  document.createElement = (tag) => new Element("", tag);
  document.hidden = false;
  const window = new Element("window");
  const ctx = vm.createContext({
    console,
    document,
    window,
    addEventListener: window.addEventListener.bind(window),
    requestAnimationFrame: (fn) => {
      window.frame = fn;
    },
    Uint8ClampedArray,
    structuredClone,
    localStorage,
  });
  for (const file of scripts)
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
  const run = (code) => vm.runInContext(code, ctx);
  const tick = (seconds, dt = 0.025) => {
    for (let i = 0; i < Math.ceil(seconds / dt); i++) run("update(" + dt + ")");
  };
  return {
    run,
    tick,
    elements,
    window,
    document,
    native: !!native,
    snapshot: (file) => {
      if (!native) throw Error("Install @napi-rs/canvas to render snapshots");
      run("draw();renderHUD()");
      fs.writeFileSync(file, elements.sky.surface.toBuffer("image/png"));
    },
  };
}
module.exports = { createHarness };
