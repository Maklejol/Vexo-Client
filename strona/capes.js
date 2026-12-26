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
function lava(x, y, t) {
    let flow = noise(x * .18, y * .13 - t * 1.1) * .6 + noise(x * .42 + 5, y * .33 - t * 2) * .4;
    let crack = Math.abs(noise(x * .2 + 3, y * .11 + 1) - .5) / (.05 + flow * .09);
    let c = mix(mix(0x140807, 0x3A1610, flow), 0xB02408, Math.max(0, 1.7 - crack) * .55); // rock, red next to the cracks
    if (crack < 1) c = crack < .4 ? mix(0xFFE58A, 0xFF9A1F, crack / .4) : mix(0xFF9A1F, 0xD93A06, (crack - .4) / .6);
    for (let i = 0; i < 6; i++)
        if (x == floorMod(Math.trunc(5 + i * 6.1 + Math.sin(t * 1.3 + i) * 2), W) && y == 63 - Math.trunc(frac(t * (.3 + i * .05) + i * .41) * 64))
            return 0xFFD58A;
    return c;
}
function nebula(x, y, t) {
    let bend = noise(x * .07 - t * .12, y * .07 + 30) * 5, n1 = noise(x * .09 + bend * .5 + t * .09, y * .09 + bend * .3), n2 = noise(x * .13 - t * .1 + 9, y * .11 + bend * .4 + 4);
    let c = mix(0x080414, 0x2A0E4D, n1);
    c = mix(c, 0xD02BE0, Math.pow(n1, 2.6) * 1.3);
    c = mix(c, 0x3B82F6, Math.pow(n2, 2.8) * 1.2);
    c = mix(c, 0xFFE4F7, Math.pow(n1 * n2, 2.4) * 2.2);
    return star(c, x, y, t, .962);
}
const WIRES = [[2.5, 8, 2.5, 21, 7.5, 21, 7.5, 33], [6.5, 8, 6.5, 14, 14.5, 14, 14.5, 33], [8, 2.5, 21, 2.5], [8, 6.5, 11.5, 6.5, 11.5, 10.5, 21, 10.5], [3.5, 26, 3.5, 33], [11, 18, 11, 33], [18.5, 17, 18.5, 33]];
function circuit(x, y, t) {
    let u = Math.abs(x - 19.5), v = Math.abs(y - 31.5);
    let c = mix(0x03100D, 0x08291F, noise(x * .13, y * .13));
    if (u < 8 && v < 8) { // the chip, with the letter of the client
        let inside = v < 4.5 && Math.abs(u - (4.5 - (y - 27) * .5)) < 1.1;
        return u > 7 || v > 7 ? 0x2BBE8A : inside ? mix(0x34F5A4, 0xF0FFFA, .5 + .5 * Math.sin(t * 3)) : 0x061A15;
    }
    for (let k = 0; k < WIRES.length; k++) {
        let w = WIRES[k], way = 0;
        if (k > 3 && Math.hypot(u - w[0], v - w[1]) < 1.6) return Math.hypot(u - w[0], v - w[1]) < .8 ? 0x04150F : 0x57E3B4;
        for (let i = 0; i + 3 < w.length; i += 2) {
            let x1 = Math.min(w[i], w[i + 2]), x2 = Math.max(w[i], w[i + 2]), y1 = Math.min(w[i + 1], w[i + 3]), y2 = Math.max(w[i + 1], w[i + 3]);
            if (u > x1 - .5 && u < x2 + .5 && v > y1 - .5 && v < y2 + .5) {
                let run = frac((way + Math.abs(u - w[i]) + Math.abs(v - w[i + 1])) / 26 - t * .75 + k * .37); // light runs away from the chip
                return mix(0x0F5C46, 0xCFFFF0, Math.pow(1 - run, 5));
            }
            way += x2 - x1 + y2 - y1;
        }
    }
    return c;
}
function sunset(x, y, t) {
    let hill = 50 + 6 * Math.sin(x * .2 + 1) + 3 * Math.sin(x * .5), g = y / 63.0;
    if (y > hill) return mix(0x251238, 0x0B0515, (y - hill) / 11);
    let c = g < .35 ? mix(0x241653, 0x7A2A86, g / .35) : g < .62 ? mix(0x7A2A86, 0xFF6F7D, (g - .35) / .27) : mix(0xFF6F7D, 0xFFC56E, (g - .62) / .38);
    if (y < 20) c = star(c, x, y, t, .975);
    let sun = Math.hypot(x - 20, (y - 40) * 1.1);
    c = sun < 8.5 ? mix(0xFFF6CC, 0xFF9A62, sun / 8.5) : mix(c, 0xFFD58A, Math.max(0, 1 - (sun - 8.5) / 9) * .4);
    for (let i = 0; i < 4; i++) { // clouds with the light under them
        let dx = floorMod(Math.floor(x - t * (1.1 + i * .5) - i * 21), 60) - 12, dy = y - 17 - i * 6.5 - Math.sin(dx * .7 + i) * .7, d = Math.hypot(dx / (9 + i * 1.5), dy / 1.7);
        if (d < 1) c = mix(c, dy > .3 ? 0xFFC9A8 : 0xB4508F, .55);
    }
    for (let i = 0; i < 3; i++) { // birds
        let d = Math.abs(x - frac(t * .035 + i * .09) * 58 + 9), flap = .5 * Math.sin(t * 7 + i * 2);
        if (d < 2.6 && Math.abs(y - 27 - i * 3 - Math.sin(t * .9 + i) * 1.4 + d * flap) < .55) c = 0x32123F;
    }
    return c;
}
function ice(x, y, t) {
    let dx = x - 19.5, dy = y - 30, r = Math.hypot(dx, dy), six = Math.PI / 3, f = Math.abs(frac((Math.atan2(dy, dx) + t * .22) / six) - .5) * six, u = r * Math.cos(f), v = r * Math.sin(f);
    let c = mix(0x0B2550, 0x4FA9D8, y / 63.0 * .8 + noise(x * .1 + t * .1, y * .1) * .3);
    c = mix(c, 0xBDEBFF, Math.max(0, 1 - r / 21) * .4);
    let flake = r < 15.5 && v < .75;
    for (let i = 0; i < 3; i++) flake ||= v < 5.4 - i * 1.3 && Math.abs((u - 4.6 - i * 3.6) * .87 - v * .5) < .62;
    if (flake) c = mix(0xFFFFFF, 0xA5E4FF, r / 20);
    for (let i = 0; i < 12; i++) if (x == Math.trunc(hash(i, 31) * W + Math.sin(t + i) * 2) && y == Math.trunc(frac(t * (.06 + i % 4 * .02) + i * .283) * 66)) c = 0xF4FCFF;
    let frost = noise(x * .45, y * .45) * 8 + noise(x * .9, y * .9 + 20) * 4 - Math.min(Math.min(x, 39 - x), Math.min(y, 63 - y));
    return frost > 0 ? mix(c, 0xF2FCFF, Math.min(.9, .35 + frost * .16)) : c;
}
function gold(x, y, t) {
    let wave = .5 + .5 * Math.sin((x + y) * .25 - t * 2);
    let c = mix(0x6E4A0E, 0xE8B24A, wave);
    c = mix(c, 0x3A2605, Math.pow(noise(x * .2, y * .2), 2) * .4);
    let sweep = Math.abs(x - y * .4 - frac(t * .3) * 90 + 20);
    if (sweep < 6) c = mix(c, 0xFFF6D0, (1 - sweep / 6) * .8);
    c = mix(c, 0xFFF0C0, Math.pow(wave, 6) * .5);
    return star(c, x, y, t, .992);
}
function toxic(x, y, t) {
    for (let i = 0; i < 6; i++) {
        let px = 3 + i * 6.8, d = Math.abs(x - px), end = 13 + hash(i, 60) * 13 + Math.sin(t * .8 + i * 1.9) * 3, drop = frac(t * .35 + i * .29);
        if (d < 2.4 && y < end + Math.sqrt(5.8 - d * d) || y < 8 + Math.sin(x * .46 + 1) * 1.4) return x - px > -1.6 && x - px < -.4 && y > 4 && y < end ? 0xE6FFB0 : y > end + .4 ? 0x3E9E18 : mix(0x8EF03A, 0x4DB81F, y / 30.0);
        if (Math.hypot(x - px, (y - end - drop * drop * 60) * .7) < 1.2) return 0x9DFF3C;
    }
    let dx = x - 19.5, dy = y - 41, r = Math.hypot(dx, dy), beat = .7 + .3 * Math.sin(t * 2.6);
    if (r < 2.6 || r > 4.2 && r < 13.5 && Math.cos(3 * (Math.atan2(dy, dx) - Math.PI / 2)) > .08) return mix(0x5FCB1E, 0xF1FFC9, beat * Math.max(.2, 1 - r / 22));
    let c = mix(0x050F08, 0x14401A, noise(x * .15, y * .12 + t * .3));
    c = mix(c, 0x6BFF2A, Math.max(0, 1 - r / 24) * .42 * beat);
    return y > 53 && noise(x * .5 + t * .6, y * .4) > .66 ? 0x7BE02E : c;
}
function hearts(x, y, t) {
    let c = mix(0x3B0A24, 0x6E1038, y / 63.0);
    for (let i = 0; i < 14; i++) {
        let rise = frac(t * (.06 + i % 5 * .012) + i * .19);
        let hx = floorMod(Math.trunc(i * 11.3 + Math.sin(t * .8 + i) * 3), W) + .5, hy = 64 - rise * 70;
        let dx = (x - hx) / 2.6, dy = (hy - y) / 2.6, q = dx * dx + dy * dy - 1;
        if (q * q * q - dx * dx * dy * dy * dy < 0) return i % 3 == 0 ? 0xFFFFFF : i % 3 == 1 ? 0xFF6FA6 : 0xFFB3CF;
    }
    return star(c, x, y, t, .99);
}
/** Light runs around it in a leaning disc, and the far side of the disc is bent over the top. */
function hole(x, y, t) {
    let dx = x - 19.5, dy = y - 30, r = Math.hypot(dx, dy), u = dx * .94 + dy * .34, v = (dy * .94 - dx * .34) * 3.6, e = Math.hypot(u, v);
    let c = star(mix(0x04020B, 0x1D0C3D, noise(x * .1 + t * .05, y * .1) * .8), x, y, t, .972);
    c = mix(c, 0x7C3AED, Math.exp(-Math.pow((r - 9) / 5.5, 2)) * .5);
    let halo = Math.exp(-Math.pow((r - 8.6) / 1.2, 2)) * (dy < 2 ? 1 : .5);
    c = mix(c, mix(0xC084FC, 0xFFF3DC, halo), halo);
    if (r < 7.4) c = 0x010004;
    if (e > 9.5 && e < 20 && (v > 0 || r > 9.5)) {
        let hot = 1 - (e - 9.5) / 10.5, run = .62 + .38 * Math.sin(Math.atan2(v, u) * 3 - t * 4 + e * .8);
        c = mix(c, mix(0x7E22CE, 0xFFF3DC, hot * hot * 1.3), Math.min(1, hot * 1.7) * run);
    }
    return c;
}
const SPARKS = [0xFF5D8F, 0xFFD166, 0x5EEAD4, 0xB79BFF, 0x7DD3FC, 0xFF9F5A];
function fireworks(x, y, t) {
    let roof = 55 - Math.floor(hash(x / 5 | 0, 40) * 9);
    if (y >= roof) return x % 5 % 2 == 1 && Math.trunc(y - roof) % 3 == 1 && hash(x, y) > .4 ? 0xFFD88A : 0x0A0617; // a city, some windows are lit
    let c = star(mix(0x060920, 0x3A1D63, y / 58.0), x, y, t, .985);
    for (let i = 0; i < 4; i++) {
        let life = t / (2.3 + i * .35) + i * .31, p = frac(life);
        let seed = Math.floor(life) * 5 + i, color = SPARKS[Math.trunc(hash(seed, 3) * SPARKS.length)];
        let bx = 7 + hash(seed, 1) * 26, by = 10 + hash(seed, 2) * 22;
        if (p < .28) { // on its way up
            let tail = y - 58 + (58 - by) * (1 - Math.pow(1 - p / .28, 2));
            if (Math.abs(x - bx) < .6 && tail >= 0 && tail < 7) c = mix(c, 0xFFE9B0, 1 - tail / 7);
            continue;
        }
        let q = (p - .28) / .72, far = 13 * (1 - Math.pow(1 - q, 3)) + .5, dx = x - bx, dy = y - by - q * q * 5, d = Math.hypot(dx, dy);
        c = mix(c, color, Math.max(0, 1 - d / 15) * (1 - q) * .3);
        if (d > far + .5) continue;
        let off = Math.abs(frac(Math.atan2(dy, dx) / (Math.PI * 2) * 12 + hash(seed, 4)) - .5) / 12 * Math.PI * 2 * d;
        if (off < .8) c = mix(c, mix(color, 0xFFFFFF, Math.max(0, .75 - q * 1.2)), clamp((d / far - .2) * 1.7, 0, 1) * Math.pow(1 - q, .7) * (q > .5 && hash(x + Math.trunc(t * 10) * 7, y) > .5 ? .3 : 1));
    }
    return c;
}
function letter(x, y) {
    let ly = (y - 18) / 26.0, left = 5 + ly * 11.5, right = 34.5 - ly * 11.5;
    return ly >= 0 && ly <= 1 && (x >= left && x <= left + 7 && x < 20 || x <= right && x >= right - 7 && x >= 20);
}
/** The letter of the client on a broken screen: red, green and blue slip apart. */
function glitch(x, y, t) {
    let beat = Math.trunc(t * 7), slice = (y + beat * 7) / 4 | 0;
    let wild = hash(beat / 4 | 0, 5) > .4;
    let push = wild && hash(slice, beat) > .62 ? (hash(slice, beat + 90) - .5) * 20 : 0, slip = wild ? 2.2 : 1.1;
    let c = (y + Math.trunc(t * 14)) % 4 == 0 ? 0x1C1636 : 0x0D0A1C;
    if (letter(x + push - slip, y)) c = c & 0x00FFFF | 0xFF0000;
    if (letter(x + push, y)) c = c & 0xFF00FF | 0x00F000;
    if (letter(x + push + slip, y)) c = c & 0xFFFF00 | 0x0000FF;
    if (wild && hash((x / 6 | 0) + beat * 3, (y / 2 | 0) + 7) > .972) c = hash(y / 2 | 0, beat) > .5 ? 0x22E3FF : 0xFF3D9A;
    return Math.abs(y - frac(t * .4) * 84 + 10) < 4 ? mix(c, 0xFFFFFF, .16) : c;
}
const PINES = [0x2E7374, 0x174A4F, 0x071D23];
function forest(x, y, t) {
    let c = mix(0x0A1734, 0x4FA095, y / 46.0);
    if (y < 26) c = star(c, x, y, t, .972);
    let moon = Math.hypot(x - 28.5, y - 11.5);
    c = mix(c, 0xFFF6D8, moon < 4.4 ? noise(x * .7, y * .7) > .68 ? .82 : 1 : Math.max(0, 1 - moon / 14) * .4);
    for (let k = 0; k < 3; k++) { // three rows of trees, with mist between them
        let step = 7 + k * 3.5, ground = 43 + k * 9, high = 13 + k * 8, tier = 3 + k, inside = y >= ground;
        for (let i = Math.trunc(x / step) - 1; !inside && i <= x / step + 1; i++) {
            let h = y - ground + high * (.62 + .55 * hash(i + 20, k + 9));
            inside = h >= 0 && Math.abs(x - (i + .5 + (hash(i + 20, k) - .5) * .7) * step) <= .5 + h % tier * .75 + Math.floor(h / tier) * .62;
        }
        if (inside) c = mix(PINES[k], 0x9ED9CB, k == 2 ? 0 : clamp((y - ground + 7) / 16, 0, 1) * (.28 + .22 * noise(x * .12 + t * .4, k * 9)));
    }
    for (let i = 0; i < 9; i++) { // fireflies
        let d = Math.hypot(x - 4 - hash(i, 80) * 32 - Math.sin(t * .7 + i * 2) * 3, y - 38 - hash(i, 81) * 22 - Math.cos(t * .9 + i) * 2), lit = Math.max(0, Math.sin(t * 1.7 + i * 2.4));
        c = mix(c, 0xE9FF8A, d < .8 ? lit : Math.max(0, 1 - d / 3) * lit * .4);
    }
    return c;
}
/** Every row lies over the one below it. */
function scales(x, y, t) {
    for (let row = Math.ceil((y - 9.5) / 8); ; row++) {
        let cy = row * 8, dy = y - cy, first = floorMod(row, 2) * 5 - .5, cx = Math.round((x - first) / 10) * 10 + first, dx = x - cx, d = dy < 0 ? Math.abs(dx) / 5.6 : Math.abs(dx) / 5.6 + Math.pow(dy / 9.5, 2.2);
        if (d > 1) continue;
        let wave = .5 + .5 * Math.sin(row * .8 + cx * .1 - t * 1.5);
        let c = mix(mix(0x7A1030, 0xE8483A, wave), 0x23040E, dy < 1 ? .8 : dy < 3 ? .35 : 0);
        if (d > .84) return mix(0x3A0714, 0xFFC45E, dy > 2 ? .35 + .6 * wave : 0);
        return dy >= 1 && Math.abs(dx) < .8 ? mix(c, 0xFFB27A, .45) : dx < 0 ? mix(c, 0xFF9A6B, .16) : c;
    }
}
const SWEETS = [0xFF4F93, 0x8B5CF6, 0x14B8A6, 0xF59E0B];
function candy(x, y, t) {
    for (let i = 0; i < 8; i++) {
        let fall = frac(t * (.045 + i % 3 * .008) + i * .125), dx = x - (i % 2 == 0 ? 10 : 29) - (hash(i, 50) - .5) * 12, dy = y + 7 - fall * 78, a = i * 1.3 + Math.sin(t * 1.2 + i) * .5;
        let u = dx * Math.cos(a) + dy * Math.sin(a), v = dy * Math.cos(a) - dx * Math.sin(a), r = Math.hypot(u, v), wing = Math.abs(u);
        if (r < 4.3) return r > 3.5 ? mix(SWEETS[i % 4], 0x3B0A2E, .4) : Math.hypot(u + 1.3, v + 1.3) < .9 ? 0xFFFFFF : Math.sin(Math.atan2(v, u) * 3 + r * 1.1) > 0 ? SWEETS[i % 4] : 0xFFF1F7;
        if (wing < 7.6 && Math.abs(v) < (wing - 3.2) * .8) return mix(SWEETS[i % 4], 0xFFFFFF, wing > 6.4 ? .05 : .35);
    }
    let s = frac((x + y * .75 - t * 3) / 16);
    return mix(s < .28 ? 0xFFBAD8 : s >= .5 && s < .78 ? 0xC4F0EC : 0xFFF6FA, 0xE58BB4, .1 * Math.sin(frac(s * 2) * Math.PI));
}
function poland(x, y, t) {
    let wave = Math.sin(x * .21 + y * .06 - t * 2.4) + .35 * Math.sin(x * .47 - y * .05 - t * 3.7), fold = clamp(.5 + wave * .4, 0, 1);
    let c = y + wave * 1.4 < 32 ? 0xFAFAFD : 0xE01B3C;
    return mix(mix(c, 0x24102E, (1 - fold) * .42), 0xFFFFFF, Math.pow(fold, 5) * .22);
}
function saturn(x, y, t) {
    let c = star(mix(0x060A24, 0x2A1658, noise(x * .07, y * .07 + 3) * .6 + y / 160.0), x, y, t, .965);
    let dx = x - 19.5, dy = y - 30, r = Math.hypot(dx, dy), u = dx * .92 - dy * .39, v = (dy * .92 + dx * .39) * 3.4, e = Math.hypot(u, v), way = t * .7;
    let mx = Math.cos(way) * 18, my = Math.sin(way) * 5, moon = Math.hypot(dx - mx * .92 - my * .39, dy + mx * .39 - my * .92);
    if (moon < 1.9 && Math.sin(way) < 0) c = mix(0xE8ECF8, 0x7C86A8, moon / 2.4);
    if (r < 10.4) c = mix(mix(0xF6CF8E, 0xB8683A, .5 + .5 * Math.sin(v * .42 + Math.sin(u * .3 + t * .5) * .7)), 0x170822, clamp((Math.hypot(dx + 4, dy + 4.5) - 5) / 10.5, 0, 1));
    if (e > 13 && e < 20 && (e < 16.6 || e > 17.4) && (v > 0 || r >= 10.4)) c = mix(mix(0xFFEFD0, 0xB0754A, (e - 13) / 7), 0x170822, v < 0 && dx > 4 ? .45 : .08 * Math.sin(e * 6));
    if (moon < 1.9 && Math.sin(way) >= 0) c = mix(0xFFFFFF, 0x7C86A8, moon / 2.4);
    return c;
}
const WHEELS = [[31, 9, 6, 10, 1, 0xB9C4D6, 0x4A556B], [11, 16, 9, 14, -1, 0xF2B95A, 0x7A4A18], [29, 29, 8, 12, 1, 0xE08A55, 0x6E3218], [9, 40, 8, 12, -1, 0xB9C4D6, 0x4A556B], [27, 50, 11, 16, 1, 0xF2B95A, 0x7A4A18], [6, 59, 6, 10, -1, 0xE08A55, 0x6E3218]];
function clockwork(x, y, t) {
    let c = mix(0x1A110D, 0x3A281F, noise(x * .2, y * .2) * .7 + (y % 16 == 0 || x % 20 == 0 ? -.35 : 0) + .15);
    if (x % 20 % 18 == 1 && y % 16 % 14 == 1) c = 0x9A7A52;
    for (let w of WHEELS) {
        let dx = x - w[0], dy = y - w[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), on = a + w[4] * t * 6 / w[2];
        if (d > w[2] + (Math.sin(on * w[3]) > 0 ? 1.4 : -.3)) {
            if (Math.hypot(dx - 1, dy - 1.4) < w[2] + .6) c = mix(c, 0x050302, .45); // its shadow
            continue;
        }
        if (d > w[2] * .38 && d < w[2] * .72 && Math.abs(Math.sin(on * 2.5)) > .42) continue; // open between the spokes
        c = d < w[2] * .16 ? 0x20140E : mix(w[5], w[6], .5 - .42 * Math.cos(a * 2 + 1.6) + (d > w[2] * .72 && d < w[2] * .8 ? .3 : 0));
    }
    return c;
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
const ALL = [aurora, galaxy, fire, christmas, vexo, neon, ocean, matrix, sakura, storm, rainbow, crystal, lava, nebula, circuit, sunset, ice, gold, toxic, hearts, hole, fireworks, glitch, forest, scales, candy, poland, saturn, clockwork];
return { W, H, count: ALL.length, color: (n, x, y, t) => ALL[n](x, y, t) };
})();
