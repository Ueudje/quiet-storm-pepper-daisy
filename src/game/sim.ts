import { LEVELS, type LevelDef, type MothDef, type MoverDef } from "@/game/levels";

export const VIEW_W = 960;
export const VIEW_H = 540;
export const PLAYER_W = 30;
export const PLAYER_H = 46;

const RUN = 268;
const ACC_G = 3600;
const ACC_A = 2000;
const FRIC = 4200;
const AIR_DRAG = 520;
const JUMP = -575;
const DJUMP = -510;
const G_UP = 1280;
const G_DOWN = 2360;
const G_APEX = 720;
const APEX = 95;
const TERM = 880;
const COYOTE = 0.12;
const BUFFER = 0.13;

export type Popup = { x: number; y: number; text: string; life: number; max: number };
export type Trail = { x: number; y: number; facing: 1 | -1; life: number };
export type Glint = { x: number; y: number; tx: number; ty: number; life: number; max: number };
export type Moth = MothDef & { vx: number; alive: boolean; w: number; h: number };

const MOTH_W = 34;
const MOTH_H = 26;

export type Mode = "menu" | "play" | "pause" | "win";

type Rect = { id: string; x: number; y: number; w: number; h: number; kind: "solid" | "oneway" | "mover" };

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
};

type Player = {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  groundId: string | null;
  coyote: number;
  jumpBuffer: number;
  airJumps: number;
  cut: boolean;
  alive: boolean;
  invuln: number;
  anim: number;
  squash: number;
};

export type Mover = MoverDef & { prevX: number; prevY: number; x: number; y: number };

export type ControlsProbe = {
  getX: () => number;
  getY: () => number;
  getVx: () => number;
  getFacing: () => number;
  getMode: () => string;
  getCoins: () => number;
  setKeys: (codes: string[]) => void;
};

declare global {
  interface Window {
    __controlsTest?: ControlsProbe;
  }
}

function hit(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function readActions(keys: Set<string>) {
  const has = (c: string) => keys.has(c);
  const key = (k: string) => keys.has("k:" + k);
  const left = has("ArrowLeft") || has("KeyA") || has("KeyQ") || key("a") || key("q") || has("touchL");
  const right = has("ArrowRight") || has("KeyD") || key("d") || has("touchR");
  const jump = has("ArrowUp") || has("KeyW") || has("KeyZ") || has("Space") || key("w") || key("z") || key(" ") || has("touchJ");
  const down = has("ArrowDown") || has("KeyS") || key("s") || has("touchD");
  return { left, right, jump, down };
}

export class Sim {
  mode: Mode = "menu";
  levelIndex = 0;
  level: LevelDef = LEVELS[0]!;
  player: Player = this.makePlayer(LEVELS[0]!);
  movers: Mover[] = [];
  coins = new Set<string>();
  score = 0;
  combo = 0;
  comboT = 0;
  rush = 0;
  dashT = 0;
  dashCd = 0;
  moths: Moth[] = [];
  popups: Popup[] = [];
  trail: Trail[] = [];
  glints: Glint[] = [];
  activeCp: string | null = null;
  lit = new Set<string>();
  spawn = { x: 72, y: 434 };
  time = 0;
  deathT = 0;
  deaths = 0;
  toast = "";
  toastT = 0;
  shake = 0;
  snapCam = true;
  camX = 0;
  camY = 160;
  keys = new Set<string>();
  jumpWas = false;
  drop = 0;
  events: string[] = [];
  particles: Particle[] = [];
  rev = 0;
  hintT = 6;
  showHint = true;
  private springLock: string | null = null;
  private ringAt = new Map<string, number>();
  private holdDir = 0;
  private lastTapDir = 0;
  private lastTapAt = -1;
  private trailAt = 0;
  private prevLamp = { x: 0, y: 0 };
  private saidSpring = false;
  private saidMoth = false;

  constructor() {
    this.resetWorld(0, false);
  }

  private bump() {
    this.rev++;
  }

  private makePlayer(level: LevelDef): Player {
    return {
      x: level.spawn.x,
      y: level.spawn.y,
      w: PLAYER_W,
      h: PLAYER_H,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      groundId: null,
      coyote: COYOTE,
      jumpBuffer: 0,
      airJumps: 1,
      cut: false,
      alive: true,
      invuln: 0.4,
      anim: 0,
      squash: 1,
    };
  }

  private resetWorld(index: number, playing: boolean) {
    const level = LEVELS[index] ?? LEVELS[0]!;
    this.levelIndex = index;
    this.level = level;
    this.player = this.makePlayer(level);
    this.spawn = { ...level.spawn };
    this.movers = level.movers.map((m) => ({ ...m, prevX: m.x, prevY: m.y }));
    this.coins = new Set();
    this.score = 0;
    this.combo = 0;
    this.comboT = 0;
    this.rush = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.moths = (level.moths ?? []).map((m) => ({ ...m, vx: 78, alive: true, w: MOTH_W, h: MOTH_H }));
    this.popups = [];
    this.trail = [];
    this.glints = [];
    this.springLock = null;
    this.ringAt.clear();
    this.holdDir = 0;
    this.lastTapDir = 0;
    this.lastTapAt = -1;
    this.saidSpring = false;
    this.saidMoth = false;
    this.prevLamp = this.lampPoint(this.player);
    this.activeCp = null;
    this.lit = new Set();
    this.time = 0;
    this.deathT = 0;
    this.deaths = 0;
    this.toast = "";
    this.toastT = 0;
    this.snapCam = true;
    this.jumpWas = false;
    this.drop = 0;
    this.particles = [];
    this.hintT = 7;
    this.showHint = true;
    this.mode = playing ? "play" : "menu";
    this.sampleMovers();
    this.bump();
  }

  start(index: number) {
    this.resetWorld(index, true);
    this.toastMsg(this.level.open);
    this.events.push("start");
  }

  restart() {
    this.start(this.levelIndex);
  }

  toMenu() {
    this.mode = "menu";
    this.keys.clear();
    this.bump();
  }

  togglePause() {
    if (this.mode === "play") this.mode = "pause";
    else if (this.mode === "pause") this.mode = "play";
    this.bump();
  }

  attachProbe() {
    window.__controlsTest = {
      getX: () => this.player.x,
      getY: () => this.player.y,
      getVx: () => this.player.vx,
      getFacing: () => this.player.facing,
      getMode: () => this.mode,
      getCoins: () => this.coins.size,
      setKeys: (codes: string[]) => {
        if (this.mode !== "play") this.start(this.mode === "menu" ? 0 : this.levelIndex);
        this.keys.clear();
        for (const c of codes) this.keys.add(c);
      },
    };
  }

  private toastMsg(text: string) {
    this.toast = text;
    this.toastT = 1.6;
    this.bump();
  }

  private burst(x: number, y: number, color: string, n: number, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random());
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 20,
        life: 0.35 + Math.random() * 0.3,
        max: 0.65,
        size: 2 + Math.random() * 3,
        color,
      });
    }
    if (this.particles.length > 90) this.particles.splice(0, this.particles.length - 90);
  }

  private sampleMovers() {
    for (const m of this.movers) {
      m.prevX = m.x;
      m.prevY = m.y;
      const wave = Math.sin((this.time / m.period) * Math.PI * 2 + m.phase);
      const base = this.level.movers.find((d) => d.id === m.id)!;
      if (m.axis === "x") {
        m.x = base.x + wave * m.amp;
        m.y = base.y;
      } else {
        m.x = base.x;
        m.y = base.y + wave * m.amp;
      }
    }
  }

  private surfaces(): Rect[] {
    const list: Rect[] = this.level.solids.map((s) => ({ ...s }));
    for (const m of this.movers) {
      list.push({ id: m.id, x: m.x, y: m.y, w: m.w, h: m.h, kind: "mover" });
    }
    return list;
  }

  private solidsOnly(): Rect[] {
    return this.level.solids.filter((s) => s.kind === "solid").map((s) => ({ ...s }));
  }

  tick(dt: number) {
    this.time += dt;
    this.toastT = Math.max(0, this.toastT - dt);
    this.shake = Math.max(0, this.shake - dt * 16);
    this.sampleMovers();

    if (this.mode === "menu") {
      const span = Math.max(0, this.level.width - VIEW_W);
      this.camX = (Math.sin(this.time * 0.18) * 0.5 + 0.5) * span * 0.55;
      this.camY = 150;
      this.stepParticles(dt);
      this.player.anim += dt * 2.2;
      return;
    }
    if (this.mode === "pause" || this.mode === "win") {
      this.stepParticles(dt);
      return;
    }

    const p = this.player;
    if (this.hintT > 0) {
      this.hintT -= dt;
      if (this.hintT <= 0) {
        this.showHint = false;
        this.bump();
      }
    }

    if (!p.alive) {
      this.deathT -= dt;
      this.stepParticles(dt);
      if (this.deathT <= 0) this.respawn();
      return;
    }

    if (p.invuln > 0) p.invuln -= dt;
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.comboT = Math.max(0, this.comboT - dt);
    if (this.comboT <= 0) this.combo = 0;
    if (p.grounded) p.coyote = COYOTE;
    else p.coyote = Math.max(0, p.coyote - dt);
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    if (this.drop > 0) this.drop -= dt;
    if (p.squash < 1) p.squash = Math.min(1, p.squash + dt * 4);
    else if (p.squash > 1) p.squash = Math.max(1, p.squash - dt * 3);

    const prevGround = p.grounded;
    const act = readActions(this.keys);
    const jumpEdge = act.jump && !this.jumpWas;
    this.jumpWas = act.jump;
    if (jumpEdge) p.jumpBuffer = BUFFER;

    if (p.groundId?.startsWith("m")) {
      const m = this.movers.find((mm) => mm.id === p.groundId);
      if (m) {
        p.x += m.x - m.prevX;
        p.y += m.y - m.prevY;
      }
    }

    const dir = (act.right ? 1 : 0) - (act.left ? 1 : 0);
    const dashEdge =
      (this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.keys.has("KeyK") || this.keys.has("touchDash")) &&
      !this.keys.has("dashHeld");
    if (this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.keys.has("KeyK") || this.keys.has("touchDash")) {
      this.keys.add("dashHeld");
    } else {
      this.keys.delete("dashHeld");
    }
    if (dir !== 0 && dir !== this.holdDir) {
      if (dir === this.lastTapDir && this.time - this.lastTapAt < 0.24) this.tryDash(p);
      this.lastTapDir = dir;
      this.lastTapAt = this.time;
    }
    this.holdDir = dir;
    if (dashEdge) this.tryDash(p);

    const cap = this.dashT > 0 ? 560 : RUN + this.rush * 110;
    const accel = p.grounded ? ACC_G : ACC_A;
    if (this.dashT > 0) {
      this.dashT -= dt;
      p.vx = p.facing * 540;
    } else if (dir !== 0) {
      p.vx += dir * accel * dt;
      p.vx = clamp(p.vx, -cap, cap);
      p.facing = dir < 0 ? -1 : 1;
    } else {
      const drag = (p.grounded ? FRIC : AIR_DRAG) * dt;
      if (Math.abs(p.vx) <= drag) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * drag;
    }

    const onOne = p.groundId?.startsWith("o");
    const wantJump = p.jumpBuffer > 0;
    if (wantJump && onOne && act.down && p.grounded) {
      this.drop = 0.22;
      p.vy = 60;
      p.grounded = false;
      p.groundId = null;
      p.jumpBuffer = 0;
      p.coyote = 0;
    } else if (wantJump && (p.grounded || p.coyote > 0)) {
      this.takeoff(p, false);
    } else if (wantJump && p.airJumps > 0 && !p.grounded && p.coyote <= 0) {
      this.takeoff(p, true);
    }

    if (!act.jump && p.vy < 0 && !p.cut) {
      p.vy *= 0.48;
      p.cut = true;
    }

    let g = G_UP;
    if (p.vy > APEX) g = G_DOWN;
    else if (Math.abs(p.vy) < APEX) g = G_APEX;
    p.vy = Math.min(TERM, p.vy + g * dt);

    this.moveXReal(p, dt);
    const falling = p.vy;
    this.moveYReal(p, dt);
    this.stick(p);

    if (!prevGround && p.grounded && falling > 140) {
      p.squash = 0.82;
      this.events.push("land");
      this.burst(p.x + p.w / 2, p.y + p.h, "#cbb892", 5, 70);
    }

    const fast = p.grounded && Math.abs(p.vx) > 200;
    this.rush = fast ? Math.min(1, this.rush + dt * 0.9) : Math.max(0, this.rush - dt * 0.75);
    if ((this.rush > 0.4 || this.dashT > 0) && this.time - this.trailAt > 0.045) {
      this.trailAt = this.time;
      this.trail.push({ x: p.x, y: p.y, facing: p.facing, life: 0.18 });
      if (this.rush > 0.55 && Math.random() < 0.7) {
        this.burst(p.x + p.w / 2, p.y + p.h - 4, "#f6f0e4", 1, 40);
      }
    }

    if (Math.abs(p.vx) > 30 && p.grounded) p.anim += dt * (10 + Math.abs(p.vx) / 80);
    else p.anim += dt * (p.grounded ? 2.4 : 0);

    p.x = clamp(p.x, 0, this.level.width - p.w);

    if (p.alive) {
      this.takeCoins(p);
      this.bouncePads(p);
      this.stepMoths(p);
      if (p.alive) this.sensors(p);
    } else {
      this.prevLamp = this.lampPoint(p);
    }
    const lamp = this.lampPoint(p);
    for (const g of this.glints) {
      g.tx = lamp.x;
      g.ty = lamp.y;
    }
    this.updateCam(dt);
    this.stepParticles(dt);
  }

  private tryDash(p: Player) {
    if (this.dashCd > 0 || this.dashT > 0) return;
    this.dashT = 0.18;
    this.dashCd = 0.48;
    p.vx = p.facing * 540;
    p.squash = 0.84;
    this.rush = Math.max(this.rush, 0.65);
    this.events.push("dash");
    this.pop(p.x + p.w / 2, p.y - 12, "Rush");
    this.burst(p.x + p.w / 2, p.y + p.h / 2, "#f6f0e4", 6, 140);
  }

  private lampPoint(p: Player) {
    const feet = p.y + p.h + 6;
    return { x: p.x + p.w / 2 + p.facing * 14, y: feet - 68 };
  }

  private nearSegment(ax: number, ay: number, bx: number, by: number, px: number, py: number, radius: number) {
    const abx = bx - ax;
    const aby = by - ay;
    const ab2 = abx * abx + aby * aby || 1;
    const t = clamp((px - ax) * abx + (py - ay) * aby, 0, ab2) / ab2;
    const dx = px - (ax + abx * t);
    const dy = py - (ay + aby * t);
    return dx * dx + dy * dy <= radius * radius;
  }

  private takeCoins(p: Player) {
    const lamp = this.lampPoint(p);
    const prev = this.prevLamp;
    const chestX = p.x + p.w / 2;
    const chestY = p.y + p.h * 0.42;
    for (const c of this.level.coins) {
      if (this.coins.has(c.id)) continue;
      const bob = Math.sin(this.time * 3 + c.x) * 3;
      const cx = c.x;
      const cy = c.y + bob;
      const alongLamp = this.nearSegment(prev.x, prev.y, lamp.x, lamp.y, cx, cy, 34);
      const dx = chestX - cx;
      const dy = chestY - cy;
      const alongChest = dx * dx + dy * dy <= 32 * 32;
      if (!alongLamp && !alongChest) continue;
      this.coins.add(c.id);
      this.combo = this.comboT > 0 ? Math.min(12, this.combo + 1) : 1;
      this.comboT = 1.25;
      const gained = 10 * this.combo;
      this.score += gained;
      this.events.push(`coin:${this.combo}`);
      this.pop(cx, cy - 16, `+${gained}`);
      if (this.combo === 5) this.toastMsg("She's laughing. Don't slow down.");
      else if (this.combo === 8) this.toastMsg("The moon is keeping up.");
      this.glints.push({ x: cx, y: cy, tx: lamp.x, ty: lamp.y, life: 0.22, max: 0.22 });
      this.burst(cx, cy, "#e8b84a", 7, 90);
      if (this.combo >= 4) this.shake = Math.min(6, this.combo * 0.4);
      this.bump();
    }
    this.prevLamp = lamp;
  }

  private takeoff(p: Player, air: boolean) {
    const m = p.groundId?.startsWith("m") ? this.movers.find((mm) => mm.id === p.groundId) : undefined;
    if (m) {
      const mvx = (m.x - m.prevX) / (1 / 60);
      p.vx += clamp(mvx, -180, 180) * 0.35;
    }
    p.vy = air ? DJUMP : JUMP;
    p.grounded = false;
    p.groundId = null;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.cut = false;
    p.squash = 1.16;
    if (air) {
      p.airJumps = 0;
      this.events.push("djump");
      this.burst(p.x + p.w / 2, p.y + p.h, "#e8b84a", 8, 110);
    } else {
      this.events.push("jump");
    }
  }

  private moveXReal(p: Player, dt: number) {
    const solids = this.solidsOnly();
    let remaining = p.vx * dt;
    while (Math.abs(remaining) > 0.001) {
      const step = clamp(remaining, -8, 8);
      p.x += step;
      remaining -= step;
      const box = { x: p.x, y: p.y + 8, w: p.w, h: Math.max(8, p.h - 16) };
      let blocked = false;
      for (const s of solids) {
        if (!hit(box, s)) continue;
        p.x = step > 0 ? s.x - p.w : s.x + s.w;
        p.vx = 0;
        blocked = true;
        box.x = p.x;
      }
      if (blocked) break;
    }
  }

  private moveYReal(p: Player, dt: number) {
    let remaining = p.vy * dt;
    while (Math.abs(remaining) > 0.001) {
      const step = clamp(remaining, -8, 8);
      const prevBottom = p.y + p.h;
      p.y += step;
      remaining -= step;
      const surfaces = this.surfaces();
      if (step > 0) {
        let best: Rect | null = null;
        for (const s of surfaces) {
          if (!hit(p, s)) continue;
          if (s.kind !== "solid" && prevBottom > s.y + 1) continue;
          if (s.kind === "oneway" && this.drop > 0) continue;
          if (!best || s.y < best.y) best = s;
        }
        if (best && prevBottom <= best.y + 2) {
          p.y = best.y - p.h;
          p.vy = 0;
          p.grounded = true;
          p.groundId = best.id;
          p.airJumps = 1;
          remaining = 0;
        }
      } else if (step < 0) {
        for (const s of surfaces) {
          if (s.kind !== "solid") continue;
          if (!hit(p, s)) continue;
          p.y = s.y + s.h;
          if (p.vy < 0) p.vy = 0;
          remaining = 0;
          break;
        }
      }
    }
  }

  private stick(p: Player) {
    if (p.vy < 0) {
      p.grounded = false;
      if (!p.groundId) return;
    }
    const surfaces = this.surfaces();
    let best: Rect | null = null;
    const feet = p.y + p.h;
    for (const s of surfaces) {
      const overlapX = p.x + p.w - 4 > s.x && p.x + 4 < s.x + s.w;
      if (!overlapX) continue;
      if (s.kind === "oneway" && this.drop > 0) continue;
      if (feet >= s.y - 0.5 && feet <= s.y + 5 && p.vy >= 0) {
        if (!best || s.y < best.y) best = s;
      }
    }
    if (best) {
      p.y = best.y - p.h;
      p.vy = 0;
      p.grounded = true;
      p.groundId = best.id;
      p.airJumps = 1;
    } else if (p.vy > 0 || feet > 0) {
      // leave ground if the probe missed
      const still = p.groundId
        ? surfaces.find((s) => s.id === p.groundId && p.x + p.w > s.x && p.x < s.x + s.w && Math.abs(p.y + p.h - s.y) < 6)
        : undefined;
      if (!still) {
        p.grounded = false;
        p.groundId = null;
      }
    }
  }

  private sensors(p: Player) {
    if (p.invuln <= 0) {
      const hb = { x: p.x + 6, y: p.y + 10, w: p.w - 12, h: p.h - 12 };
      for (const sp of this.level.spikes) {
        if (hit(hb, sp)) {
          this.die();
          return;
        }
      }
    }
    if (p.y > this.level.killY) {
      this.die();
      return;
    }
    for (const ring of this.level.rings ?? []) {
      const lamp = this.lampPoint(p);
      const box = { x: ring.x - 22, y: ring.y - 42, w: 44, h: 84 };
      const body = { x: p.x, y: p.y, w: p.w, h: p.h };
      if (!hit(body, box) && !this.nearSegment(lamp.x, lamp.y, lamp.x, lamp.y, ring.x, ring.y, 36)) continue;
      const last = this.ringAt.get(ring.id) ?? -10;
      if (this.time - last < 0.65) continue;
      this.ringAt.set(ring.id, this.time);
      const dir = p.facing >= 0 ? 1 : -1;
      p.vx = dir * Math.max(Math.abs(p.vx), 520);
      p.facing = dir;
      this.rush = 1;
      this.events.push("boost");
      this.burst(ring.x, ring.y, "#f6f0e4", 10, 150);
      this.shake = 3;
    }
    for (const cp of this.level.checkpoints) {
      const box = { x: cp.x - 18, y: cp.y - 70, w: 40, h: 70 };
      if (this.activeCp !== cp.id && hit(p, box)) {
        this.activeCp = cp.id;
        this.lit.add(cp.id);
        this.spawn = { x: cp.x - 8, y: cp.y - PLAYER_H };
        this.events.push("check");
        this.toastMsg(this.level.wake);
        this.burst(cp.x, cp.y - 50, "#f6f0e4", 10, 80);
      }
    }
    const flag = this.level.flag;
    const flagBox = { x: flag.x - 6, y: flag.y - 86, w: 36, h: 86 };
    if (hit(p, flagBox)) {
      this.mode = "win";
      this.events.push("win");
      const full = this.coins.size === this.level.coins.length && this.deaths === 0;
      this.toastMsg(full ? this.level.perfect : this.level.clear);
      this.burst(flag.x, flag.y - 60, "#e8b84a", 16, 140);
      this.bump();
    }
  }

  private die() {
    const p = this.player;
    if (!p.alive) return;
    p.alive = false;
    p.vx = 0;
    p.vy = 0;
    this.deathT = 0.62;
    this.deaths++;
    this.combo = 0;
    this.comboT = 0;
    this.rush = 0;
    this.dashT = 0;
    this.shake = 9;
    this.events.push("die");
    this.toastMsg(this.activeCp ? this.level.wake : this.level.fall);
    this.burst(p.x + p.w / 2, p.y + p.h / 2, "#d4566a", 14, 160);
  }

  private respawn() {
    const p = this.player;
    p.x = this.spawn.x;
    p.y = this.spawn.y;
    p.vx = 0;
    p.vy = 0;
    p.alive = true;
    p.grounded = false;
    p.groundId = null;
    p.invuln = 0.75;
    p.airJumps = 1;
    p.coyote = COYOTE;
    this.prevLamp = this.lampPoint(p);
    this.snapCam = true;
    this.bump();
  }

  private updateCam(dt: number) {
    const p = this.player;
    const look = p.facing * (96 + this.rush * 90);
    const tx = clamp(p.x + p.w / 2 - VIEW_W / 2 + look, 0, Math.max(0, this.level.width - VIEW_W));
    const ty = clamp(p.y + p.h / 2 - VIEW_H * 0.58, 0, Math.max(0, this.level.height - VIEW_H));
    if (this.snapCam) {
      this.camX = tx;
      this.camY = ty;
      this.snapCam = false;
      return;
    }
    const k = 1 - Math.exp(-4.2 * dt);
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k;
  }

  private stepParticles(dt: number) {
    for (const q of this.particles) {
      q.life -= dt;
      q.vy += 500 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
    this.particles = this.particles.filter((q) => q.life > 0);
    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y -= 28 * dt;
    }
    this.popups = this.popups.filter((pop) => pop.life > 0);
    for (const t of this.trail) t.life -= dt;
    this.trail = this.trail.filter((t) => t.life > 0);
    for (const g of this.glints) {
      g.life -= dt;
      const k = Math.min(1, dt * 16);
      g.x += (g.tx - g.x) * k;
      g.y += (g.ty - g.y) * k;
    }
    this.glints = this.glints.filter((g) => g.life > 0);
  }

  private pop(x: number, y: number, text: string) {
    this.popups.push({ x, y, text, life: 0.7, max: 0.7 });
    if (this.popups.length > 12) this.popups.shift();
  }

  private bouncePads(p: Player) {
    let on: string | null = null;
    for (const s of this.level.springs ?? []) {
      const overlap =
        p.x + p.w > s.x &&
        p.x < s.x + 52 &&
        p.y + p.h >= s.y - 8 &&
        p.y + p.h <= s.y + 16 &&
        p.vy >= 0;
      if (!overlap) continue;
      on = s.id;
      if (this.springLock === s.id) continue;
      p.vy = -940;
      p.grounded = false;
      p.groundId = null;
      p.airJumps = 1;
      p.cut = false;
      p.squash = 0.7;
      this.events.push("spring");
      if (!this.saidSpring) {
        this.saidSpring = true;
        this.toastMsg("That laugh. That was hers.");
      }
      this.burst(s.x + 26, s.y, "#e8b84a", 12, 180);
      this.shake = 5;
    }
    this.springLock = on;
  }

  private stepMoths(p: Player) {
    for (const m of this.moths) {
      if (!m.alive) continue;
      m.x += m.vx * (1 / 60);
      if (m.x < m.left) {
        m.x = m.left;
        m.vx = Math.abs(m.vx);
      }
      if (m.x + m.w > m.right) {
        m.x = m.right - m.w;
        m.vx = -Math.abs(m.vx);
      }
      const box = { x: m.x, y: m.y, w: m.w, h: m.h };
      if (!hit(p, box)) continue;
      const stomp = p.vy > 40 && p.y + p.h < m.y + m.h * 0.62;
      if (stomp) {
        m.alive = false;
        p.vy = -480;
        p.grounded = false;
        p.groundId = null;
        this.score += 50;
        this.events.push("stomp");
        this.pop(m.x, m.y - 10, this.saidMoth ? "+50" : "Go home");
        if (!this.saidMoth) {
          this.saidMoth = true;
          this.toastMsg("They were hers too. Let them go.");
        }
        this.burst(m.x + m.w / 2, m.y, "#d4566a", 10, 140);
        this.bump();
      } else if (p.invuln <= 0) {
        this.die();
        return;
      }
    }
  }
}
