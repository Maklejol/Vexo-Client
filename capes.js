// The animated capes of Vexo Mod. Made from Cosmetics.java, so what you see here is what the game shows.
const Capes = (() => {
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), floorMod = (a, b) => ((a % b) + b) % b;
function mix(a, b, t) {
  t = clamp(t, 0, 1);
  let out = 0;
  for (let s = 0; s < 24; s += 8) out |= Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
  return out;
}
const W = 40, H = 64;
function aurora(x, y, t) {
    let c = mix(0x060A1F, 0x10243F, y / 63.0);
    c = star(c, x, y, t, .985);
    let bend = Math.sin(y * .06 + t * .7) * 5 + noise(x * .08, t * .4) * 8;
    let a = Math.pow(Math.max(0, Math.sin((x + bend) * .28 + t * .5)), 2) * Math.sin(Math.PI * clamp((y - 2) / 54.0, 0, 1));
    let b = Math.pow(Math.max(0, Math.sin((x - bend) * .19 - t * .4 + 2)), 3) * Math.sin(Math.PI * clamp((y - 10) / 50.0, 0, 1));
    c = mix(c, mix(0xA855F7, 0x34F5A4, clamp(y / 44.0, 0, 1)), a * .9);
    c = mix(c, 0x22D3EE, b * .7);
    return y > 56 - noise(x * .3, 4) * 7 ? 0x050814 : c; // hills
}
function galaxy(x, y, t) {
    let dx = x - 19.5, dy = (y - 30) * .8, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let arm = Math.pow(.5 + .5 * Math.sin(a * 2 + r * .32 - t * 1.1), 2) * Math.exp(-r / 15) * 1.5, dust = noise(x * .14 + t * .1, y * .14) * .45;
    let c = mix(0x080512, 0x3B1A6E, dust);
    c = mix(c, mix(0xF0ABFC, 0x6366F1, clamp(r / 22, 0, 1)), clamp(arm, 0, 1));
    c = mix(c, 0xFFF4D6, Math.exp(-r * r / 14));
    return star(c, x, y, t, .965);
}
function fire(x, y, t) {
    let up = (63 - y) / 63.0, n = noise(x * .16, y * .09 + t * 2.6) * .6 + noise(x * .34 + 9, y * .2 + t * 4.2) * .4;
    let v = clamp(n * 1.35 + .36 - up * 1.2, 0, 1);
    let c = v < .35 ? mix(0x140608, 0x9F1212, v / .35) : v < .7 ? mix(0x9F1212, 0xFF7A18, (v - .35) / .35) : mix(0xFF7A18, 0xFFF1A8, (v - .7) / .3);
    // sparks fly up
    for (let i = 0; i < 7; i++) if (x == Math.trunc(4 + i * 5.3 + Math.sin(t * 2 + i) * 2) && y == 63 - Math.trunc(frac(t * (.25 + i * .04) + i * .37) * 64)) return 0xFFD27A;
    return c;
}
function christmas(x, y, t) {
    let c = mix(0xC81E32, 0x8E1022, y / 63.0);
    // a tree in the middle with lights
    let ty = y - 16;
    if (ty >= 0 && ty < 30) {
        let part = (ty / 10 | 0), inside = ty % 10;
        let half = 2 + part * 2.4 + inside * .85, dx = Math.abs(x - 19.5);
        if (dx < half) {
            c = mix(0x15803D, 0x22A55B, noise(x * .5, y * .5));
            if (inside > 7) c = mix(c, 0xFFFFFF, .55);
            if ((x * 7 + y * 5) % 23 == 0) c = LIGHTS[floorMod(x + y + Math.trunc(t * 2.5), 4)];
        }
    } else if (ty >= 30 && ty < 35 && x >= 18 && x <= 21) c = 0x6B3F1D;
    let s = Math.hypot(x - 19.5, y - 14.5);
    if (s < 2.6) c = mix(0xFBBF24, 0xFFF7C2, .5 + .5 * Math.sin(t * 5));
    // snow falls, and lies on the ground
    for (let i = 0; i < 26; i++) {
        let speed = 5 + i % 5 * 2;
        let fx = floorMod(Math.trunc(i * 17.3 + Math.sin(t * .9 + i) * 2.5), W), fy = Math.trunc((i * 29.7 + t * speed) % 60);
        if (y == fy && x == fx || i % 3 == 0 && y == fy + 1 && x == fx) c = 0xFFFFFF;
    }
    return y > 57 + Math.sin(x * .45) * 1.5 ? mix(0xFFFFFF, 0xD7E3F4, (y - 56) / 10.0) : c;
}
const LIGHTS = [0xFBBF24, 0xFB7185, 0x60A5FA, 0xFFFFFF];
function vexo(x, y, t) {
    let c = mix(0x1B1430, 0x0D0A18, y / 63.0);
    c = mix(c, 0x4C1D95, noise(x * .1 + t * .3, y * .07 - t * .5) * .55);
    let ly = (y - 16) / 26.0; // the letter
    if (ly >= 0 && ly <= 1) {
        let left = 5 + ly * 11.5, right = 34.5 - ly * 11.5;
        if (x >= left && x <= left + 7 && x < 20) c = 0xA78BFA;
        else if (x <= right && x >= right - 7 && x >= 20) c = 0x7C3AED;
    }
    let sweep = Math.abs(x + y * .6 - frac(t * .35) * 140 + 30);
    if (sweep < 7) c = mix(c, 0xFFFFFF, (1 - sweep / 7) * .45);
    let edge = x < 2 || x > 37 || y < 2 || y > 61;
    return edge ? mix(0x7C3AED, 0xF0ABFC, .5 + .5 * Math.sin((x + y) * .15 - t * 4)) : c;
}
function neon(x, y, t) {
    if (y < 38) {
        let c = mix(0x12062B, 0x6D1B7B, y / 38.0);
        let r = Math.hypot(x - 19.5, (y - 25) * 1.0);
        if (r < 12 && !(y > 24 && (y + Math.trunc(t * 3)) % 4 == 0)) return mix(0xFFE45E, 0xFF3D9A, clamp((y - 14) / 22.0, 0, 1));
        return star(c, x, y, t, .97);
    }
    let d = 1 / ((y - 36) / 26.0 + .08), z = frac(d * 1.1 + t * .9), wide = Math.abs(frac((x - 19.5) / (4 + (y - 38) * .42) + .5) - .5);
    let line = Math.max(z < .16 ? 1 : 0, wide > .42 ? 1 : 0);
    return mix(0x160A33, 0x22E3FF, line * clamp((y - 36) / 12.0, .3, 1));
}
function ocean(x, y, t) {
    let top = 14 + Math.sin(x * .22 + t * 1.3) * 1.8 + Math.sin(x * .11 - t * .8) * 1.6;
    if (y < top) { // the sky with a moon and its light on the water
        let c = mix(0x0B1B3F, 0x2B6CB0, y / 15.0);
        return Math.hypot(x - 28.5, y - 6) < 3.4 ? 0xFFF3C9 : star(c, x, y, t, .975);
    }
    if (y < top + 1.6) return 0xEAFBFF;
    let c = mix(0x1FA2C9, 0x04203F, (y - 14) / 46.0);
    c = mix(c, 0x8BE9FF, Math.pow(noise(x * .22 + Math.sin(y * .2 + t) * .8, y * .3 - t * .7), 4) * Math.max(0, 1 - (y - 14) / 40.0) * 1.6);
    for (let i = 0; i < 9; i++) { // bubbles
        let by = 63 - Math.trunc(frac(t * (.09 + i % 3 * .03) + i * .29) * 46), bx = Math.trunc(4 + i * 4.1 + Math.sin(t * 1.4 + i * 2) * 1.6);
        if (x == bx && y == by) return 0xD6F7FF;
    }
    for (let i = 0; i < 3; i++) { // fish
        let way = i % 2 == 0 ? 1 : -1, fx = frac(t * .06 * (1 + i * .3) + i * .37) * 56 - 8, dx = (x - (way > 0 ? fx : W - fx)) * way, dy = y - 27 - i * 11 - Math.sin(t * 2 + i) * 1.2;
        if (Math.hypot(dx / 3.2, dy / 1.7) < 1 || dx < -2.4 && dx > -5.4 && Math.abs(dy) < -(dx + 2) * .7) return dx > 1.2 && dx < 2.2 && dy < 0 && dy > -1 ? 0x14202E : i == 1 ? 0xFFD166 : 0xFF8552;
    }
    return c;
}
function matrix(x, y, t) {
    let col = (x / 4 | 0), row = (y / 5 | 0), inside = x % 4, line = y % 5;
    let speed = 5 + hash(col, 3) * 9, head = frac(t * speed / 26 + hash(col, 9)) * 26, behind = head - row;
    if (behind < 0) behind += 26;
    let c = mix(0x020A05, 0x04170C, y / 63.0);
    if (inside == 3 || line == 4 || behind > 10) return c;
    let ink = hash(col * 31 + inside + Math.trunc(t * 2 + hash(col, row) * 9) * 7, row * 17 + line) > .46;
    return !ink ? c : behind < 1 ? 0xE3FFE9 : mix(0x2BFF77, c, behind / 10);
}
function sakura(x, y, t) {
    let c = mix(0xFFD9E8, 0xC79BE0, y / 63.0);
    if (Math.hypot(x - 11, y - 15) < 6.5) c = 0xFFF4EC;
    let hill = 54 - 7 * Math.exp(-Math.pow((x - 10) / 9.0, 2)) + Math.sin(x * .3);
    if (y > hill) c = mix(0x8E6BB8, 0x5D4590, (y - hill) / 12);
    // a branch from the corner with flowers on it
    let branch = 9 + (39 - x) * .34 + Math.sin(x * .35) * 1.4;
    if (x > 9 && Math.abs(y - branch) < .5 + (x - 9) * .055) c = 0x4B2E3F;
    for (let i = 0; i < 9; i++) {
        let fx = 12 + i * 3.4, fy = 9 + (39 - fx) * .34 + Math.sin(fx * .35) * 1.4 + (i % 2 == 0 ? -2.4 : 2.2) + Math.sin(t * 1.1 + i) * .4, d = Math.hypot(x - fx, y - fy), a = Math.atan2(y - fy, x - fx);
        if (d < 2.6 + .7 * Math.cos(a * 5 + i)) c = d < .9 ? 0xFFE08A : mix(0xFF9DC2, 0xFF6FA6, d / 3);
    }
    for (let i = 0; i < 15; i++) { // petals in the wind
        let fall = frac(t * (.07 + i % 4 * .015) + i * .173);
        let px = floorMod(Math.trunc(i * 11.7 - fall * 22 + Math.sin(t * 1.5 + i) * 2.5), W), py = Math.trunc(fall * 66) - 2;
        if (y == py && (x == px || x == px + 1) || y == py + 1 && x == px) return i % 3 == 0 ? 0xFFFFFF : 0xFF7FB0;
    }
    return c;
}
function storm(x, y, t) {
    let beat = t * .8, flash = Math.max(0, 1 - frac(beat) * 5);
    let seed = Math.floor(beat);
    let cloud = noise(x * .12 + t * .25, y * .14) * .6 + noise(x * .28 - t * .2, y * .3 + 7) * .4;
    let c = mix(mix(0x0C1022, 0x3A4468, cloud * Math.max(.25, 1 - y / 50.0)), 0xA9B8FF, flash * .35 * cloud);
    let bx = 12 + hash(seed, 5) * 16;
    for (let i = 0; i <= (y / 6 | 0); i++) bx += (hash(seed * 7 + i, 11) - .5) * 9 * (i == (y / 6 | 0) ? y % 6 / 6.0 : 1);
    let d = Math.abs(x - bx);
    if (y > 8 && y < 56 && frac(beat) < .55) {
        let glow = 1 - frac(beat) / .55;
        c = d < 1 ? mix(c, 0xFFFFFF, Math.min(1, glow * 1.6)) : mix(c, 0x8EA2FF, Math.max(0, 1 - d / 6) * glow * .8);
    }
    if (hash(x + (y / 3 | 0), Math.floor(y / 7.0 - t * 7)) > .94) c = mix(c, 0x9DB4E8, .45); // rain
    return c;
}
function rainbow(x, y, t) {
    let wave = y * .021 + Math.sin(x * .16 + t * 1.5) * .06 + x * .006 - t * .16;
    let c = solidHue(wave);
    c = mix(c, 0xFFFFFF, .32 * Math.pow(.5 + .5 * Math.sin(y * .33 + Math.sin(x * .16 + t * 1.5) * 1.2 - t * 1.1), 6));
    return star(mix(c, 0x150D28, .12 + .25 * Math.abs(x - 19.5) / 20), x, y, t, .985);
}
/** Clean, not too loud colors around the wheel. */
function solidHue(h) {
    let c = 0;
    for (let i = 0; i < 3; i++) c = c << 8 | Math.trunc(155 + 95 * Math.cos((h - i / 3.0) * Math.PI * 2));
    return c;
}
function crystal(x, y, t) {
    let best = 99, second = 99;
    let id = 0;
    for (let gy = (y / 11 | 0) - 1; gy <= (y / 11 | 0) + 1; gy++) for (let gx = (x / 10 | 0) - 1; gx <= (x / 10 | 0) + 1; gx++) {
        let d = Math.hypot(x - (gx + .1 + .8 * hash(gx, gy)) * 10, y - (gy + .1 + .8 * hash(gx + 50, gy)) * 11);
        if (d < best) { second = best; best = d; id = gx * 13 + gy * 7; }
        else if (d < second) second = d;
    }
    let facet = .5 + .5 * Math.sin(id * 2.3 + t * 1.2);
    let c = mix(mix(0x0E7490, 0x22D3EE, facet), 0xE0FBFF, Math.pow(facet, 5) * .7);
    c = mix(c, 0x6D5BFF, y / 63.0 * .45);
    if (second - best < 1.1) c = mix(c, 0xF2FEFF, .75);
    let sweep = Math.abs(x + y * .5 - frac(t * .28) * 130 + 28);
    return sweep < 5 ? mix(c, 0xFFFFFF, (1 - sweep / 5) * .5) : c;
}
function star(c, x, y, t, rare) {
    let h = hash(x, y);
    return h < rare ? c : mix(c, 0xFFFFFF, .35 + .65 * Math.abs(Math.sin(t * 1.6 + h * 900)));
}
function frac(v) { return v - Math.floor(v); }
function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) & 0xFFFF) / 65536.0;
}
/** Smooth random hills between 0 and 1. */
function noise(x, y) {
    let ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    let a = hash(ix, iy) * (1 - fx) + hash(ix + 1, iy) * fx, b = hash(ix, iy + 1) * (1 - fx) + hash(ix + 1, iy + 1) * fx;
    return a * (1 - fy) + b * fy;
}
const ALL = [aurora, galaxy, fire, christmas, vexo, neon, ocean, matrix, sakura, storm, rainbow, crystal];
return { W, H, count: ALL.length, color: (n, x, y, t) => ALL[n](x, y, t) };
})();
