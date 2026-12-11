/**
 * world3d.js - 《艾泽拉斯·闪金镇委托录》实时 Three.js 3D 魔兽世界闪金镇狮王之傲旅馆 & 3D 精灵男主角建模引擎
 *
 * 100% 真实 WebGL 3D 建模（零 2D 平面头像立牌、零 SVG）：
 * - 建筑建模：魔兽世界经典【闪金镇·狮王之傲旅馆 (Lion's Pride Inn)】双层中世纪白墙黑木桁架结构、暴风城皇家蓝石板陡坡屋顶与阁楼老虎窗、石砌烟囱炊烟、木柱门廊、悬挂金狮招牌、铁艺路灯火盆与橡木酒桶
 * - 主角建模：【3D 魔兽精灵男英雄 (Male High/Blood Elf Paladin-Ranger)】修长挺拔身姿、长尖精灵耳、翠绿流光精灵眼、飘逸银金长发、金红雕花高阶肩甲、皇家披风、右手持发光奎尔萨拉斯符文长剑，带奔跑四肢/披风摆动动画
 * - 三位全 3D 立体建模魔兽 NPC + 头顶悬浮旋转 3D 金色问号/感叹号/宝库星徽：
 *   1. 旅馆内主线/工作 NPC：3D 闪金镇治安官·杜汉（暴风城蓝金板甲、雄狮战袍、金色战锤）
 *   2. 旅馆外运动/日常 NPC：3D 精灵游侠导师·塞林（翠绿游侠皮甲、精灵长耳、背负精灵反曲长弓）
 *   3. 巨树哨塔礼物兑换 NPC：3D 皇家军需官·铜须（站在艾尔文古树联盟木哨塔高台、翼盔红编胡须、手捧发光黄金宝箱）
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";

/* ================= Procedural WoW Architectural & Armor Textures (Zero SVG) ================= */

function makeHalfTimberPlasterTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Crisp 512px aged warm lime-plaster stucco with subtle trowel grain
    ctx.fillStyle = "#eadfcd";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3600; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(176,154,122,0.16)" : "rgba(255,252,244,0.22)";
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    // Carved dark-oak structural half-timber beams with wood-grain highlights & iron pegs
    const drawTimberBeam = (x, y, w, h) => {
        ctx.fillStyle = "#3f2613";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "#694122";
        ctx.lineWidth = 1.4;
        for (let g = 3; g < (w > h ? h : w) - 2; g += 4) {
            ctx.beginPath();
            if (w > h) {
                ctx.moveTo(x, y + g); ctx.lineTo(x + w, y + g);
            } else {
                ctx.moveTo(x + g, y); ctx.lineTo(x + g, y + h);
            }
            ctx.stroke();
        }
        ctx.strokeStyle = "#241408";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    };

    for (const x of [0, 162, 332, 490]) drawTimberBeam(x, 0, 22, 512);
    for (const y of [0, 245, 490]) drawTimberBeam(0, y, 512, 22);

    ctx.strokeStyle = "#3f2613";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(18, 250); ctx.lineTo(166, 18);
    ctx.moveTo(494, 250); ctx.lineTo(346, 18);
    ctx.moveTo(18, 266); ctx.lineTo(166, 494);
    ctx.moveTo(494, 266); ctx.lineTo(346, 494);
    ctx.stroke();

    // Forged iron joinery pegs at beam intersections
    ctx.fillStyle = "#1e1610";
    for (const bx of [11, 173, 343, 501]) {
        for (const by of [11, 256, 501]) {
            ctx.beginPath();
            ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeBlueSlateRoofTexture() {
    // Crisp 512px WoW Lion's Pride Inn bevelled royal-cerulean slate roof shingles
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#264e70";
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 32) {
        const offset = (y / 32) % 2 === 0 ? 0 : 22;
        for (let x = -24; x < 512; x += 44) {
            const base = (x + y) % 3 === 0 ? "#477ea6" : ((x + y) % 2 === 0 ? "#315f83" : "#3c7098");
            const sx = x + offset + 1;
            const sy = y + 1;
            const grad = ctx.createLinearGradient(sx, sy, sx, sy + 29);
            grad.addColorStop(0, "#639bc2");
            grad.addColorStop(0.22, base);
            grad.addColorStop(1, "#1e3f5a");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(sx, sy, 41, 29, 4);
            ctx.fill();
            ctx.strokeStyle = "#13293c";
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeRedBrickTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5c2416";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 24) {
        const shift = (y / 24) % 2 === 0 ? 0 : 24;
        for (let x = -24; x < 256; x += 48) {
            ctx.fillStyle = (x + y) % 3 === 0 ? "#b84a2e" : ((x + y) % 2 === 0 ? "#96361f" : "#a84128");
            ctx.beginPath();
            ctx.roundRect(x + shift + 2, y + 2, 44, 20, 3);
            ctx.fill();
            ctx.fillStyle = "rgba(255,210,185,0.18)";
            ctx.fillRect(x + shift + 4, y + 3, 40, 3);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeGoldshireDirtTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#9c794c";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle medieval cart-wheel ruts & warm sandy shading along road
    const rutGrad = ctx.createLinearGradient(0, 0, 512, 0);
    rutGrad.addColorStop(0, "#7c5f38");
    rutGrad.addColorStop(0.18, "#a68254");
    rutGrad.addColorStop(0.34, "#8c6b41");
    rutGrad.addColorStop(0.50, "#b08c5c");
    rutGrad.addColorStop(0.66, "#8c6b41");
    rutGrad.addColorStop(0.82, "#a68254");
    rutGrad.addColorStop(1, "#7c5f38");
    ctx.fillStyle = rutGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Scattered warm sandstone pavers & fine gravel pebbles
    for (let i = 0; i < 3200; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(214,182,132,0.26)" : "rgba(96,70,40,0.24)";
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 1.2 + Math.random() * 3.8, 0, Math.PI * 2);
        ctx.fill();
    }
    for (let p = 0; p < 46; p++) {
        const px = 48 + Math.random() * 416;
        const py = Math.random() * 500;
        ctx.fillStyle = p % 2 === 0 ? "rgba(162,142,114,0.38)" : "rgba(138,116,88,0.34)";
        ctx.beginPath();
        ctx.ellipse(px, py, 12 + (p % 9), 8 + (p % 6), (p % 5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeElwynnSkyDomeTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Rich Warcraft Elwynn afternoon sky gradient (deep royal azure zenith -> cerulean -> warm golden-peach horizon)
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.00, "#1d4e89");
    grad.addColorStop(0.26, "#3b7ec4");
    grad.addColorStop(0.46, "#7ab6e8");
    grad.addColorStop(0.54, "#cde3f5");
    grad.addColorStop(0.60, "#f5deb3");
    grad.addColorStop(1.00, "#567d46");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Soft painted sunlit cumulus & wispy clouds across upper sky hemisphere
    for (let cl = 0; cl < 38; cl++) {
        const cx = ((cl * 173) % 980) + 22;
        const cy = 95 + ((cl * 67) % 145);
        const rw = 42 + (cl % 5) * 18;
        const rh = 12 + (cl % 4) * 5;
        const cGrad = ctx.createRadialGradient(cx, cy - 4, 4, cx, cy, rw);
        cGrad.addColorStop(0, "rgba(255, 252, 244, 0.72)");
        cGrad.addColorStop(0.55, "rgba(244, 236, 224, 0.34)");
        cGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeOakBarkTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#56381e";
    ctx.fillRect(0, 0, 256, 512);

    // Deep vertical oak bark fissures, ridges & subtle forest moss flecks
    for (let i = 0; i < 420; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 512;
        const h = 24 + Math.random() * 68;
        ctx.fillStyle = i % 3 === 0 ? "rgba(36, 20, 9, 0.55)" : (i % 2 === 0 ? "rgba(115, 79, 45, 0.38)" : "rgba(74, 98, 42, 0.16)");
        ctx.fillRect(x, y, 2 + Math.random() * 4, h);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeWaterShimmerTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1e7ba8";
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 380; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 256;
        const w = 16 + Math.random() * 42;
        ctx.fillStyle = i % 3 === 0 ? "rgba(186, 238, 255, 0.32)" : "rgba(18, 92, 132, 0.30)";
        ctx.beginPath();
        ctx.ellipse(x, y, w, 2.2 + Math.random() * 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeNightElfVestTexture() {
    // 512x512 HD Elven Archmage Tunic: Deep Emerald-Teal Velvet Embroidered with Crisp Golden Sunwell Arabesques & Crimson Border!
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, "#19443c");
    bg.addColorStop(0.65, "#102e28");
    bg.addColorStop(0.72, "#7f1622");
    bg.addColorStop(1, "#540c14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle woven silk fabric micro-grain
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let y = 0; y < 512; y += 4) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    // Crisp golden Sunwell diamond lattice & arcane rune medallions
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 3.2;
    for (let i = -512; i < 1024; i += 56) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 360, 360);
        ctx.moveTo(i + 360, 0); ctx.lineTo(i, 360);
        ctx.stroke();
    }
    ctx.fillStyle = "#fde047";
    for (let y = 28; y < 340; y += 56) {
        for (let x = 28; x < 512; x += 56) {
            ctx.beginPath();
            ctx.arc(x, y, 4.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Ornate golden trim band between emerald bodice and crimson skirt
    const goldBand = ctx.createLinearGradient(0, 352, 0, 376);
    goldBand.addColorStop(0, "#fef08a");
    goldBand.addColorStop(0.5, "#d97706");
    goldBand.addColorStop(1, "#78350f");
    ctx.fillStyle = goldBand;
    ctx.fillRect(0, 352, 512, 24);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeHDCelestialRobeTexture() {
    // 512x512 HD Cloud Mentor Celestial Vestments: Ivory-Pearl Silk with Golden Star-Charts, Sunwell Filigree & Royal Azure Trim!
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, "#f8fafc");
    bg.addColorStop(0.75, "#e2e8f0");
    bg.addColorStop(0.84, "#1e3a8a");
    bg.addColorStop(1, "#172554");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Golden celestial astrolabe rings & star-chart embroidery
    ctx.strokeStyle = "rgba(217, 158, 26, 0.72)";
    ctx.lineWidth = 2.6;
    for (const cx of [128, 256, 384]) {
        for (const r of [42, 68]) {
            ctx.beginPath();
            ctx.arc(cx, 190, r, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    // Vertical golden rune borders
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 418, 512, 16);
    ctx.fillRect(0, 494, 512, 18);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.4;
    for (let x = 16; x < 512; x += 32) {
        ctx.strokeRect(x, 444, 18, 36);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeSilkyHairTexture(baseHex = "#e2e8f0", darkHex = "#94a3b8", lightHex = "#ffffff") {
    // 512x512 Fine Silky Hair & Beard Strand Texture + Bump Relief!
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 620; i++) {
        const x = Math.random() * 256;
        ctx.strokeStyle = i % 3 === 0 ? lightHex : darkHex;
        ctx.globalAlpha = i % 3 === 0 ? 0.45 : 0.38;
        ctx.lineWidth = 1.1 + Math.random() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + (Math.random() - 0.5) * 10, 170, x + (Math.random() - 0.5) * 10, 340, x, 512);
        ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeLeafCanopyTexture(baseHex = "#2e6f30", lightHex = "#62a83c", darkHex = "#173f1a") {
    // 512x512 Crisp Hand-Painted Overlapping Broadleaf Foliage Texture (eliminates smooth plastic blob trees & bushes!)
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = darkHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 950; i++) {
        const lx = Math.random() * 512;
        const ly = Math.random() * 512;
        const ang = Math.random() * Math.PI * 2;
        const rw = 10 + Math.random() * 13;
        const rh = 5 + Math.random() * 7;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.fillStyle = i % 4 === 0 ? lightHex : (i % 2 === 0 ? baseHex : darkHex);
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(215, 248, 155, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-rw * 0.7, 0);
        ctx.lineTo(rw * 0.7, 0);
        ctx.stroke();
        ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeHDCharacterFaceTexture(archetype = "elf_hero") {
    // 512x512 HD Hand-Painted Stylized Warcraft Character Face Texture (centered at u=0.5 / x=256 for SphereGeometry with rotation.y = -Math.PI/2!)
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const palettes = {
        elf_hero: {
            skinTop: "#cf93c0", skinMid: "#c280b2", skinBot: "#a36194",
            cheek: "rgba(236, 72, 153, 0.24)",
            lidFold: "rgba(112, 42, 92, 0.42)",
            brow: "#f8fafc", lash: "#160726",
            sclera: "#ffffff", irisOuter: "#0284c7", irisInner: "#7dd3fc", pupil: "#041c2c",
            lipTop: "#832052", lipBot: "#a8326d",
            foreheadSigil: "#fde047"
        },
        cloud_mentor: {
            skinTop: "#e8bc9a", skinMid: "#daa680", skinBot: "#be8862",
            cheek: "rgba(234, 138, 65, 0.18)",
            lidFold: "rgba(124, 72, 42, 0.40)",
            brow: "#f8fafc", lash: "#2b1204",
            sclera: "#fffdf5", irisOuter: "#b45309", irisInner: "#fde047", pupil: "#3b1502",
            lipTop: "#9c5f46", lipBot: "#b37258",
            foreheadSigil: "#38bdf8"
        },
        human_marshal: {
            skinTop: "#e2b28c", skinMid: "#d29c74", skinBot: "#b57e58",
            cheek: "rgba(180, 74, 48, 0.18)",
            lidFold: "rgba(110, 62, 38, 0.44)",
            brow: "#3b2210", lash: "#160d08",
            sclera: "#ffffff", irisOuter: "#1d4ed8", irisInner: "#60a5fa", pupil: "#090f1d",
            lipTop: "#8f5540", lipBot: "#a4664f",
            foreheadSigil: ""
        },
        human_merchant: {
            skinTop: "#e5b792", skinMid: "#d5a17a", skinBot: "#b9845e",
            cheek: "rgba(190, 82, 54, 0.18)",
            lidFold: "rgba(114, 66, 40, 0.40)",
            brow: "#422612", lash: "#180e08",
            sclera: "#ffffff", irisOuter: "#15803d", irisInner: "#4ade80", pupil: "#062110",
            lipTop: "#945a44", lipBot: "#aa6c54",
            foreheadSigil: ""
        },
        dwarf_quartermaster: {
            skinTop: "#e7b694", skinMid: "#d89f7a", skinBot: "#bc815d",
            cheek: "rgba(220, 48, 42, 0.24)",
            lidFold: "rgba(122, 62, 38, 0.42)",
            brow: "#9a2c08", lash: "#1f0e05",
            sclera: "#ffffff", irisOuter: "#047857", irisInner: "#34d399", pupil: "#032016",
            lipTop: "#965844", lipBot: "#ab6852",
            foreheadSigil: ""
        }
    };
    const pal = palettes[archetype] || palettes.elf_hero;

    // 1. Rich Warm Subsurface Skin Gradient + Soft Forehead/T-Zone Sunlit Highlight
    const skinGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skinGrad.addColorStop(0, pal.skinTop);
    skinGrad.addColorStop(0.50, pal.skinMid);
    skinGrad.addColorStop(1, pal.skinBot);
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, 512, 512);

    const tZone = ctx.createRadialGradient(256, 232, 6, 256, 244, 72);
    tZone.addColorStop(0, "rgba(255, 250, 244, 0.22)");
    tZone.addColorStop(1, "rgba(255, 250, 244, 0)");
    ctx.fillStyle = tZone;
    ctx.fillRect(170, 160, 172, 160);

    // 2. Soft Cheekbone Blush & Delicate Soft Nose-Tip Contour (Zero harsh dark vertical lines!)
    for (const side of [-1, 1]) {
        const cGrad = ctx.createRadialGradient(256 + side * 44, 278, 3, 256 + side * 44, 278, 30);
        cGrad.addColorStop(0, pal.cheek);
        cGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cGrad;
        ctx.fillRect(175, 235, 162, 92);
    }
    const noseSoft = ctx.createRadialGradient(256, 286, 2, 256, 288, 16);
    noseSoft.addColorStop(0, "rgba(68, 28, 38, 0.22)");
    noseSoft.addColorStop(1, "rgba(68, 28, 38, 0)");
    ctx.fillStyle = noseSoft;
    ctx.beginPath();
    ctx.ellipse(256, 288, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(52, 20, 28, 0.36)";
    ctx.beginPath();
    ctx.ellipse(250, 290, 2.8, 1.8, 0.2, 0, Math.PI * 2);
    ctx.ellipse(262, 290, 2.8, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Optional Celestial / Sunwell Forehead Rune Sigil
    if (pal.foreheadSigil) {
        ctx.save();
        ctx.strokeStyle = pal.foreheadSigil;
        ctx.shadowColor = pal.foreheadSigil;
        ctx.shadowBlur = 7;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(256, 194);
        ctx.lineTo(265, 206);
        ctx.lineTo(256, 218);
        ctx.lineTo(247, 206);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    // 3. Natural Front-Plane Stylized Warcraft Eyes (ex = 256 ± 29.5 sits cleanly on the front facial plane with zero side-wrap distortion!)
    for (const side of [-1, 1]) {
        const ex = 256 + side * 29.5;
        const ey = 253;

        const sock = ctx.createRadialGradient(ex, ey - 1, 3, ex, ey - 1, 22);
        sock.addColorStop(0, "rgba(38, 14, 32, 0.22)");
        sock.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sock;
        ctx.beginPath(); ctx.ellipse(ex, ey - 1, 22, 15, 0, 0, Math.PI * 2); ctx.fill();

        // Crisp almond sclera
        ctx.fillStyle = pal.sclera;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 16.8, 10.4, -side * 0.05, 0, Math.PI * 2);
        ctx.fill();

        // Vivid dual-tone glowing iris (calibrated 1.45:1 aspect wraps into a crisp circular iris on the front sphere plane)
        const irisG = ctx.createRadialGradient(ex, ey + 1, 1.5, ex, ey, 10.8);
        irisG.addColorStop(0, pal.irisInner);
        irisG.addColorStop(0.60, pal.irisOuter);
        irisG.addColorStop(1, pal.pupil);
        ctx.fillStyle = irisG;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 10.8, 9.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Deep pupil
        ctx.fillStyle = pal.pupil;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 4.8, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp dual specular eye catchlights
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(ex - 3.6, ey - 2.8, 2.8, 2.2, 0, 0, Math.PI * 2);
        ctx.ellipse(ex + 3.4, ey + 2.4, 1.5, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Soft upper eyelid crease
        ctx.strokeStyle = pal.lidFold;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex - side * 15, ey - 5);
        ctx.quadraticCurveTo(ex, ey - 15, ex + side * 17, ey - 6);
        ctx.stroke();

        // Clean tapered upper eyelash & subtle lower lash line
        ctx.strokeStyle = pal.lash;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(ex - side * 16.5, ey + 1.5);
        ctx.quadraticCurveTo(ex, ey - 12.5, ex + side * 18.5, ey - 0.5);
        ctx.stroke();

        ctx.strokeStyle = "rgba(30, 12, 24, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex - side * 12, ey + 8.5);
        ctx.quadraticCurveTo(ex, ey + 11.2, ex + side * 14, ey + 7.2);
        ctx.stroke();

        // Natural sculpted heroic eyebrow
        ctx.strokeStyle = pal.brow;
        ctx.lineWidth = archetype === "elf_hero" ? 4.2 : 5.4;
        ctx.beginPath();
        ctx.moveTo(ex - side * 15, ey - 16.5);
        ctx.quadraticCurveTo(ex + side * 2, ey - 24.5, ex + side * 20, ey - 18.5);
        ctx.stroke();
    }

    // 4. Sculpted Natural Lips
    ctx.fillStyle = pal.lipTop;
    ctx.beginPath();
    ctx.moveTo(237, 311);
    ctx.quadraticCurveTo(248, 304, 256, 308);
    ctx.quadraticCurveTo(264, 304, 275, 311);
    ctx.quadraticCurveTo(256, 314, 237, 311);
    ctx.fill();

    ctx.fillStyle = pal.lipBot;
    ctx.beginPath();
    ctx.moveTo(239, 311);
    ctx.quadraticCurveTo(256, 322, 273, 311);
    ctx.quadraticCurveTo(256, 314, 239, 311);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(251, 314);
    ctx.quadraticCurveTo(256, 316, 261, 314);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeDragonscalePantsTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5c2b12";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 22) {
        const shift = (y / 22) % 2 === 0 ? 0 : 14;
        for (let x = -14; x < 256; x += 28) {
            const g = ctx.createRadialGradient(x + shift + 14, y + 9, 2, x + shift + 14, y + 12, 14);
            g.addColorStop(0, "#c87a46");
            g.addColorStop(0.7, "#8c4620");
            g.addColorStop(1, "#3d1a08");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x + shift + 14, y + 11, 13, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.fillStyle = "#2f7a24";
    ctx.fillRect(0, 102, 256, 26);
    ctx.fillRect(0, 214, 256, 26);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 98, 256, 4);
    ctx.fillRect(0, 210, 256, 4);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeStormwindShieldTexture() {
    // 512x512 Razor-Sharp Heraldic Golden Lion of Stormwind Shield & Royal Banner Crest!
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Hammered steel outer rim & royal cobalt field
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 0, 512, 512);
    const blueGrad = ctx.createRadialGradient(256, 236, 24, 256, 256, 240);
    blueGrad.addColorStop(0, "#2563eb");
    blueGrad.addColorStop(0.65, "#1e3a8a");
    blueGrad.addColorStop(1, "#0f1f52");
    ctx.fillStyle = blueGrad;
    ctx.fillRect(22, 22, 468, 468);

    // Engraved double golden heraldic border & 12 rivets
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 12;
    ctx.strokeRect(36, 36, 440, 440);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, 408, 408);

    // Regal Golden Lion of Stormwind Mane, Crown, Face & Fierce Eyes!
    const lionGold = ctx.createRadialGradient(256, 240, 12, 256, 256, 150);
    lionGold.addColorStop(0, "#fef08a");
    lionGold.addColorStop(0.6, "#eab308");
    lionGold.addColorStop(1, "#a16207");
    ctx.fillStyle = lionGold;

    // Flaming 12-point radial lion mane
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 146 : 104;
        const px = 256 + Math.cos(ang) * r;
        const py = 262 + Math.sin(ang) * r * 1.06;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Royal 3-peak crown atop the Lion
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(204, 152);
    ctx.lineTo(214, 106);
    ctx.lineTo(236, 134);
    ctx.lineTo(256, 94);
    ctx.lineTo(276, 134);
    ctx.lineTo(298, 106);
    ctx.lineTo(308, 152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted inner lion face, brow, snout & roaring fangs
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.ellipse(256, 260, 74, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fierce glowing sapphire-white lion eyes & dark brows
    for (const side of [-1, 1]) {
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.ellipse(256 + side * 30, 242, 16, 9, -side * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(256 + side * 30, 242, 6.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // Lion nose & muzzle
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.moveTo(240, 272); ctx.lineTo(272, 272); ctx.lineTo(256, 290); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 290); ctx.lineTo(256, 308);
    ctx.moveTo(232, 310); ctx.quadraticCurveTo(256, 298, 280, 310);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeCobblestoneTexture() {
    // 512x512 HD Cut Granite & Mossy Mortar Stonework Texture
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3f3b36";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 6; y < 512; y += 52) {
        const shift = (y / 52) % 2 === 0 ? 0 : 32;
        for (let x = -32; x < 512; x += 64) {
            const sx = x + shift + 3;
            const sy = y + 3;
            const g = ctx.createLinearGradient(sx, sy, sx, sy + 44);
            const warm = (x + y) % 3 === 0;
            g.addColorStop(0, warm ? "#a69d90" : "#948d83");
            g.addColorStop(0.55, warm ? "#847c70" : "#736d64");
            g.addColorStop(1, "#534e47");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.roundRect(sx, sy, 57, 45, 11);
            ctx.fill();
            ctx.strokeStyle = "#292521";
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeElwynnGrassTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    // Elwynn Forest rich sunlit emerald, clover & golden-olive meadow grass
    ctx.fillStyle = "#48782e";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.45 ? "rgba(116, 162, 54, 0.34)" : "rgba(44, 88, 28, 0.34)";
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + Math.random() * 4.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // Fine grass blade strokes for crisp close-up detail
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 2400; i++) {
        const bx = Math.random() * 512;
        const by = Math.random() * 512;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(148,188,68,0.42)" : "rgba(38,76,24,0.38)";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + (Math.random() - 0.5) * 4, by - 4 - Math.random() * 6);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(42, 24);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeAshlarMasonryTexture() {
    // 512x512 HD Dressed Medieval Ashlar Stone Blocks (for Tavern & Manor Fireplaces, Chimneys & Stone Arches)
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#2b2622";
    ctx.fillRect(0, 0, 512, 512);

    const rowH = 85;
    for (let row = 0; row < 6; row++) {
        const y = row * rowH;
        const shift = row % 2 === 0 ? 0 : 86;
        for (let x = -86; x < 512; x += 170) {
            const bx = x + shift + 4;
            const by = y + 4;
            const bw = 162;
            const bh = rowH - 8;
            const warm = (row + x) % 3 === 0;
            const g = ctx.createLinearGradient(bx, by, bx, by + bh);
            g.addColorStop(0, warm ? "#a29688" : "#8f8981");
            g.addColorStop(0.20, warm ? "#8a7f72" : "#78736c");
            g.addColorStop(0.85, warm ? "#685f55" : "#5c5751");
            g.addColorStop(1, "#45413c");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();

            // Chiseled top highlight bevel & fine stone pitting
            ctx.strokeStyle = "rgba(255,248,236,0.28)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx + 6, by + 3);
            ctx.lineTo(bx + bw - 6, by + 3);
            ctx.stroke();

            for (let p = 0; p < 24; p++) {
                ctx.fillStyle = p % 2 === 0 ? "rgba(32,28,24,0.22)" : "rgba(235,228,216,0.16)";
                ctx.fillRect(bx + 8 + ((p * 37) % (bw - 16)), by + 8 + ((p * 23) % (bh - 16)), 4, 3);
            }
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeAlpineMountainTexture() {
    // 512x512 Hand-Painted Warcraft Alpine Granite Cliff Ridges & Jagged Snow-Line Strata!
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0.00, "#f8fbff");
    baseGrad.addColorStop(0.28, "#dce8f5");
    baseGrad.addColorStop(0.42, "#768ba3");
    baseGrad.addColorStop(0.68, "#4c5f75");
    baseGrad.addColorStop(1.00, "#384b3b");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Jagged snow gullies & dark craggy granite cliff crevices radiating down the mountain slopes
    for (let r = 0; r < 44; r++) {
        const sx = (r * 29) % 512;
        ctx.strokeStyle = r % 2 === 0 ? "rgba(241, 248, 255, 0.58)" : "rgba(34, 46, 62, 0.52)";
        ctx.lineWidth = 3 + (r % 5) * 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, 70 + (r % 4) * 25);
        ctx.lineTo(sx + ((r % 3) - 1) * 28, 230 + (r % 5) * 38);
        ctx.lineTo(sx + ((r % 5) - 2) * 22, 430);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeDarkOakPlankTexture(base = "#5c3b20", line = "#2a1709") {
    // 512x512 HD Medieval Tavern & Manor Oak Floorboards with Staggered Joints, Wood Grain & Forged Nails
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    for (let row = 0; row < 8; row++) {
        const y = row * plankH;
        const toneShift = row % 3 === 0 ? "rgba(255,220,175,0.07)" : (row % 2 === 0 ? "rgba(20,10,4,0.08)" : "rgba(180,115,62,0.07)");
        ctx.fillStyle = toneShift;
        ctx.fillRect(0, y, 512, plankH);

        // Rich horizontal oak wood grain fibers
        for (let g = 0; g < 38; g++) {
            const gy = y + 3 + ((g * 17) % (plankH - 6));
            ctx.strokeStyle = g % 2 === 0 ? "rgba(255,232,198,0.08)" : "rgba(26,12,4,0.14)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 3, 340, gy - ((g % 3) - 1) * 3, 512, gy);
            ctx.stroke();
        }

        // Plank bevel seam
        ctx.strokeStyle = line;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,230,190,0.12)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y + 3);
        ctx.lineTo(512, y + 3);
        ctx.stroke();

        // Staggered vertical plank end-seam + forged iron nail heads
        const jointX = ((row * 192) + 84) % 460 + 26;
        ctx.strokeStyle = line;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(jointX, y);
        ctx.lineTo(jointX, y + plankH);
        ctx.stroke();
        ctx.fillStyle = "#1c1108";
        for (const nx of [jointX - 9, jointX + 9]) {
            for (const ny of [y + 14, y + plankH - 14]) {
                ctx.beginPath();
                ctx.arc(nx, ny, 2.6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeSculptedTorsoGeometry(profilePairs, radialSegs = 24) {
    const pts = profilePairs.map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(pts, radialSegs);
}

/* ================= 1. Protagonist 3D Model: Sculpted High-Detail WoW Night Elf Archmage ================= */

function buildMaleElfHero3D() {
    // High-detail sculpted WoW Female Night Elf Archmage (organic Lathe torso, sculpted face/nose/lips, layered hair locks, ear cuffs, articulated joints & Twin-Crescent Staff!)
    const root = new THREE.Group();
    root.name = "HeroWoWNightElfMage";

    const neSkinMat = new THREE.MeshStandardMaterial({ color: 0xcf91bf, roughness: 0.50 });
    const heroFaceTex = makeHDCharacterFaceTexture("elf_hero");
    const heroFaceMat = new THREE.MeshStandardMaterial({ map: heroFaceTex, roughness: 0.48 });
    const hairTex = makeSilkyHairTexture("#eef2ff", "#94a3b8", "#ffffff");
    const silverHairMat = new THREE.MeshStandardMaterial({
        map: hairTex,
        bumpMap: hairTex,
        bumpScale: 0.018,
        roughness: 0.34,
        metalness: 0.14
    });
    const vestTex = makeNightElfVestTexture();
    const vestMat = new THREE.MeshStandardMaterial({ map: vestTex, bumpMap: vestTex, bumpScale: 0.02, roughness: 0.52 });
    const crimsonSilkMat = new THREE.MeshStandardMaterial({ color: 0x881824, roughness: 0.50 });
    const scaleTex = makeDragonscalePantsTexture();
    const scalePantsMat = new THREE.MeshStandardMaterial({ map: scaleTex, bumpMap: scaleTex, bumpScale: 0.022, roughness: 0.50 });
    const goldBracerMat = new THREE.MeshStandardMaterial({ color: 0xf0be4d, roughness: 0.24, metalness: 0.84 });
    const leatherGloveMat = new THREE.MeshStandardMaterial({ color: 0x6e3814, roughness: 0.60 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x522d12, roughness: 0.56 });
    const turtleShellMat = new THREE.MeshStandardMaterial({ color: 0x28544b, roughness: 0.38, metalness: 0.38 });
    const shellRimMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.80 });
    const rubyGemMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.85, roughness: 0.12 });
    const staffWoodMat = new THREE.MeshStandardMaterial({ color: 0x4c2b14, roughness: 0.52 });
    const staffCrystalMat = new THREE.MeshStandardMaterial({
        color: 0xa5f3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.15,
        roughness: 0.08,
        metalness: 0.42
    });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Sculpted Hourglass Elven Tunic Torso (LatheGeometry eliminates stiff cylinder look!)
    const torsoGeo = makeSculptedTorsoGeometry([
        [0.195, 0.58],
        [0.172, 0.70],
        [0.156, 0.82],
        [0.188, 0.96],
        [0.226, 1.08],
        [0.214, 1.20],
        [0.155, 1.28],
        [0.105, 1.32]
    ], 26);
    const torso = new THREE.Mesh(torsoGeo, vestMat);
    torso.scale.set(1.06, 1.0, 0.78);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Filigree Elven Golden Collar & Shoulder Epaulettes + Jeweled Belt & Flared Battle-Skirt Tassets
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.020, 10, 24), goldBracerMat);
    collarRing.rotation.x = Math.PI / 2 + 0.14;
    collarRing.scale.set(1.08, 0.85, 1.0);
    collarRing.position.set(0, 1.28, 0.01);
    bodyPivot.add(collarRing);

    // Ruby-Set Sunwell Chest Brooch + Layered Winged Golden Epaulettes + Belt Spellbook Tome & Mana Potion Flask!
    const chestBroochRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 18), goldBracerMat);
    chestBroochRim.position.set(0, 1.13, 0.182);
    const chestRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), rubyGemMat);
    chestRuby.scale.set(1.0, 1.25, 0.6);
    chestRuby.position.set(0, 1.13, 0.192);
    bodyPivot.add(chestBroochRim, chestRuby);

    for (const side of [-1, 1]) {
        const epaulette = new THREE.Mesh(
            new THREE.SphereGeometry(0.125, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
            goldBracerMat
        );
        epaulette.scale.set(1.25, 0.78, 0.96);
        epaulette.position.set(side * 0.275, 1.23, 0);
        epaulette.rotation.z = -side * 0.36;
        epaulette.castShadow = true;
        const wingFin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 8), goldBracerMat);
        wingFin.position.set(side * 0.35, 1.30, -0.02);
        wingFin.rotation.z = -side * 0.65;
        const epGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), staffCrystalMat);
        epGem.position.set(side * 0.31, 1.25, 0.045);
        bodyPivot.add(epaulette, wingFin, epGem);

        // Hip tasset side drapes with golden border
        const tasset = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), crimsonSilkMat);
        tasset.scale.set(0.32, 1.25, 0.85);
        tasset.position.set(side * 0.20, 0.53, 0);
        tasset.rotation.z = -side * 0.16;
        const tassetTrim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 16), goldBracerMat);
        tassetTrim.rotation.y = Math.PI / 2;
        tassetTrim.position.set(side * 0.23, 0.53, 0);
        bodyPivot.add(tasset, tassetTrim);
    }

    // Left-Hip Leather-Bound Golden-Rune Spellbook Tome & Right-Hip Glowing Mana Potion Flask!
    const spellTome = new THREE.Group();
    spellTome.position.set(-0.23, 0.56, 0.04);
    spellTome.rotation.z = 0.22;
    spellTome.rotation.y = 0.18;
    const tomeCover = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.20, 0.15), crimsonSilkMat);
    const tomePages = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.18, 0.135), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
    const tomeRune = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 14), goldBracerMat);
    tomeRune.rotation.y = Math.PI / 2;
    tomeRune.position.x = -0.030;
    spellTome.add(tomeCover, tomePages, tomeRune);
    bodyPivot.add(spellTome);

    const manaFlask = new THREE.Group();
    manaFlask.position.set(0.22, 0.57, 0.06);
    manaFlask.rotation.z = -0.20;
    const flaskOrb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), staffCrystalMat);
    const flaskNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.05, 10), goldBracerMat);
    flaskNeck.position.y = 0.052;
    manaFlask.add(flaskOrb, flaskNeck);
    bodyPivot.add(manaFlask);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.202, 0.085, 24), beltMat);
    belt.scale.set(1.08, 1, 0.82);
    belt.position.y = 0.63;
    const beltBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), goldBracerMat);
    beltBuckle.scale.set(1.2, 0.9, 0.45);
    beltBuckle.position.set(0, 0.63, 0.17);
    const beltGem = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), staffCrystalMat);
    beltGem.position.set(0, 0.63, 0.19);
    const frontSash = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 4), crimsonSilkMat);
    frontSash.rotation.x = Math.PI;
    frontSash.rotation.y = Math.PI / 4;
    frontSash.scale.set(1.2, 1.0, 0.22);
    frontSash.position.set(0, 0.48, 0.165);
    bodyPivot.add(belt, beltBuckle, beltGem, frontSash);

    // Crossed Leather Back-Straps + Sculpted Convex Turtle-Shell Shield with Raised Hexagonal Scutes!
    for (const rotZ of [-0.62, 0.62]) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.014, 8, 22), beltMat);
        strap.scale.set(0.95, 1.45, 0.76);
        strap.rotation.y = Math.PI / 2;
        strap.rotation.x = rotZ;
        strap.position.set(0, 0.98, 0);
        bodyPivot.add(strap);
    }

    const cloakPivot = new THREE.Group();
    cloakPivot.position.set(0, 1.12, -0.15);
    // Flowing Crimson & Gold-Edged Elven Archmage Mantle Drapes beneath the Rune-Etched Back Buckler
    const capeFabric = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.30, 0.82, 16, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
        new THREE.MeshStandardMaterial({ color: 0x7f1622, roughness: 0.62, side: THREE.DoubleSide })
    );
    capeFabric.rotation.y = Math.PI;
    capeFabric.position.set(0, -0.34, 0.02);
    const shellDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
        turtleShellMat
    );
    shellDome.rotation.x = -Math.PI / 2;
    shellDome.scale.set(0.86, 0.62, 1.16);
    shellDome.position.y = -0.06;
    shellDome.castShadow = true;
    const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.026, 10, 18), goldBracerMat);
    shellRim.scale.set(0.86, 1.16, 1.0);
    shellRim.position.set(0, -0.06, -0.01);
    cloakPivot.add(capeFabric, shellDome, shellRim);
    for (const [sx, sy, sr] of [[0, -0.06, 0.08], [0, 0.07, 0.058], [0, -0.19, 0.058], [-0.10, 0.0, 0.054], [0.10, 0.0, 0.054], [-0.10, -0.12, 0.054], [0.10, -0.12, 0.054]]) {
        const scute = new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.85, sr, 0.032, 6), shellRimMat);
        scute.rotation.x = Math.PI / 2;
        scute.position.set(sx, sy, -0.11);
        cloakPivot.add(scute);
    }
    bodyPivot.add(cloakPivot);

    // Sculpted Night Elf Head with Heroic 6.5-Head Warcraft Proportions, 512px HD Painted Facial Features + 3D Nose, Long Cuffed Ears & Layered Swept Silver Hair!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.48;
    bodyPivot.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.084, 0.19, 16), neSkinMat);
    neck.position.y = -0.145;
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.182, 32, 28), heroFaceMat);
    cranium.rotation.y = -Math.PI / 2;
    cranium.scale.set(0.90, 1.05, 0.95);
    cranium.position.y = 0.02;
    cranium.castShadow = true;
    const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.060, 10), neSkinMat);
    noseBridge.rotation.x = Math.PI * 0.44;
    noseBridge.position.set(0, 0.004, 0.178);
    headGroup.add(cranium, noseBridge);

    // Golden Elven Circlet Tiara with Starlight Moonstone
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.012, 10, 32, Math.PI * 1.22), goldBracerMat);
    tiara.rotation.x = Math.PI / 2 - 0.18;
    tiara.rotation.z = -0.18;
    tiara.position.set(0, 0.106, 0.01);
    const tiaraGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.027, 0), staffCrystalMat);
    tiaraGem.position.set(0, 0.120, 0.176);
    headGroup.add(tiara, tiaraGem);

    for (const side of [-1, 1]) {
        // Long Swept Pointed Night Elf Ears with Dual Golden Ear-Cuffs!
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.156, 0.024, -0.01);
        earGroup.rotation.z = -side * 1.28;
        earGroup.rotation.y = -side * 0.36;
        const earCone = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.42, 16), neSkinMat);
        earCone.scale.set(0.66, 1.0, 0.42);
        earCone.position.y = 0.19;
        earCone.castShadow = true;
        for (const cy of [0.085, 0.175]) {
            const earCuff = new THREE.Mesh(new THREE.TorusGeometry(0.026 - cy * 0.038, 0.0065, 8, 14), goldBracerMat);
            earCuff.rotation.x = Math.PI / 2;
            earCuff.position.y = cy;
            earGroup.add(earCuff);
        }
        earGroup.add(earCone);
        headGroup.add(earGroup);

        // Tapered Braided Silver-White Side Locks with Golden Hair Clasps
        for (const [lx, ly, lz, len, rz] of [
            [side * 0.146, -0.055, 0.068, 0.26, side * 0.07],
            [side * 0.168, -0.085, -0.02, 0.32, side * 0.13]
        ]) {
            const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.029, len, 8, 12), silverHairMat);
            lock.scale.set(0.84, 1.0, 0.70);
            lock.position.set(lx, ly, lz);
            lock.rotation.z = rz;
            lock.castShadow = true;
            headGroup.add(lock);
        }
        const hairClasp = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0075, 8, 14), goldBracerMat);
        hairClasp.rotation.x = Math.PI / 2;
        hairClasp.position.set(side * 0.150, -0.135, 0.068);
        headGroup.add(hairClasp);
    }

    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.196, 26, 20, 0, Math.PI * 1.36), silverHairMat);
    hairCrown.scale.set(0.98, 1.06, 1.04);
    hairCrown.position.set(0, 0.048, -0.024);
    hairCrown.rotation.y = Math.PI * 0.82;
    const neTopHair = new THREE.Mesh(
        new THREE.SphereGeometry(0.192, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.38),
        silverHairMat
    );
    neTopHair.position.set(0, 0.052, -0.008);
    headGroup.add(hairCrown, neTopHair);
    for (const side of [-1, 1]) {
        const frontBang = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 8, 12), silverHairMat);
        frontBang.scale.set(0.82, 1.0, 0.48);
        frontBang.position.set(side * 0.105, 0.088, 0.142);
        frontBang.rotation.z = side * 0.56;
        frontBang.rotation.x = 0.24;
        const templeBang = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.12, 8, 10), silverHairMat);
        templeBang.scale.set(0.78, 1.0, 0.46);
        templeBang.position.set(side * 0.138, 0.045, 0.118);
        templeBang.rotation.z = side * 0.22;
        templeBang.rotation.x = 0.16;
        headGroup.add(frontBang, templeBang);
    }
    for (let s = -2; s <= 2; s++) {
        const backStrand = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.34, 8, 12), silverHairMat);
        backStrand.scale.set(0.95, 1.0, 0.58);
        backStrand.position.set(s * 0.058, -0.105, -0.142 - Math.abs(s) * 0.006);
        backStrand.rotation.x = 0.10;
        backStrand.castShadow = true;
        headGroup.add(backStrand);
    }

    // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Filigree Golden Bracer -> Gloved Hand & Fingers) + Ornate Twin-Crescent Staff!
    const arms = [];
    let heroSword = null;
    let staffCrystal = null;
    let staffHalo = null;

    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.29, 1.19, 0.0);

        const bareShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), neSkinMat);
        const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 10, 14), neSkinMat);
        upperArm.position.y = -0.12;
        upperArm.castShadow = true;

        const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), neSkinMat);
        elbowJoint.position.y = -0.23;

        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.056, 0.18, 16), goldBracerMat);
        bracer.position.y = -0.33;
        bracer.castShadow = true;
        const bracerTrim = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.010, 8, 16), goldBracerMat);
        bracerTrim.rotation.x = Math.PI / 2;
        bracerTrim.position.y = -0.24;

        const glove = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), leatherGloveMat);
        glove.scale.set(0.86, 1.15, 0.96);
        glove.position.set(0, -0.45, 0.02);
        const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.034, 6, 8), leatherGloveMat);
        thumb.position.set(-side * 0.038, -0.44, 0.056);
        thumb.rotation.x = 0.5;
        for (let fg = -1.5; fg <= 1.5; fg += 1.0) {
            const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.032, 5, 6), leatherGloveMat);
            finger.position.set(fg * 0.013, -0.50, 0.036);
            finger.rotation.x = side === 1 ? 0.65 : 0.25;
            armPivot.add(finger);
        }

        armPivot.add(bareShoulder, upperArm, elbowJoint, bracer, bracerTrim, glove, thumb);

        if (side === 1) {
            const staff = new THREE.Group();
            staff.position.set(0.04, -0.39, 0.14);
            staff.rotation.x = 0.20;
            staff.rotation.z = -0.04;

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.020, 1.86, 16), staffWoodMat);
            shaft.position.y = 0.25;
            shaft.castShadow = true;

            const buttSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 10), goldBracerMat);
            buttSpike.rotation.x = Math.PI;
            buttSpike.position.y = -0.72;

            // Golden Grip Rings & Filigree Collar
            for (const gy of [0.05, 0.42, 1.02]) {
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.008, 8, 16), goldBracerMat);
                ring.rotation.x = Math.PI / 2;
                ring.position.y = gy;
                staff.add(ring);
            }

            const cradleOuter = new THREE.Mesh(
                new THREE.TorusGeometry(0.185, 0.028, 12, 28, Math.PI * 1.42),
                goldBracerMat
            );
            cradleOuter.rotation.z = Math.PI * 0.79;
            cradleOuter.position.y = 1.24;
            cradleOuter.castShadow = true;

            const cradleInner = new THREE.Mesh(
                new THREE.TorusGeometry(0.125, 0.014, 10, 24, Math.PI * 1.2),
                goldBracerMat
            );
            cradleInner.rotation.z = -Math.PI * 0.22;
            cradleInner.position.y = 1.24;

            staffHalo = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 10, 28), goldBracerMat);
            staffHalo.position.y = 1.26;

            staffCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 1), staffCrystalMat);
            staffCrystal.scale.set(0.76, 1.48, 0.76);
            staffCrystal.position.y = 1.27;

            staff.add(shaft, buttSpike, cradleOuter, cradleInner, staffHalo, staffCrystal);
            armPivot.add(staff);
            heroSword = staff;
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    // Articulated Sculpted Legs: Thigh -> Golden Knee-Guard -> Calf -> Flared Cuffed Elven Boots & Foot!
    const legs = [];
    for (const side of [-1, 1]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.118, 0.60, 0.0);

        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.18, 10, 16), scalePantsMat);
        thigh.position.y = -0.14;
        thigh.castShadow = true;

        const kneeGuard = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), goldBracerMat);
        kneeGuard.scale.set(0.92, 1.05, 0.75);
        kneeGuard.position.set(0, -0.27, 0.042);

        const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.080, 0.10, 16), goldBracerMat);
        bootCuff.position.y = -0.32;

        const calfBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.22, 16), scalePantsMat);
        calfBoot.position.y = -0.45;
        calfBoot.castShadow = true;

        const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.10, 8, 12), leatherGloveMat);
        bootFoot.rotation.x = Math.PI / 2;
        bootFoot.scale.set(1.0, 1.0, 0.72);
        bootFoot.position.set(0, -0.555, 0.045);
        bootFoot.castShadow = true;

        legPivot.add(thigh, kneeGuard, bootCuff, calfBoot, bootFoot);
        root.add(legPivot);
        legs.push(legPivot);
    }

    root.userData = { bodyPivot, headGroup, arms, legs, cloakPivot, heroSword, staffCrystal, staffHalo, walkCycle: 0 };
    return root;
}

/* ================= 1B. Second Playable 3D Protagonist: Cloud Mentor ("云端导师") ================= */

function buildCloudMentor3D() {
    // High-detail Sculpted 3D Cloud Mentor ("云端导师"): 512px HD Celestial Robes & Painted Grand-Sage Face, Silky Strand Hair & Braided Beard, Azure-Gold Crystal Pauldrons & Armillary Staff!
    const root = new THREE.Group();

    const robeTex = makeHDCelestialRobeTexture();
    const ivoryRobeMat = new THREE.MeshStandardMaterial({ map: robeTex, bumpMap: robeTex, bumpScale: 0.016, roughness: 0.44, metalness: 0.10 });
    const azurePlateMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.26, metalness: 0.72 });
    const celestialGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.20, metalness: 0.88 });
    const warmSkinMat = new THREE.MeshStandardMaterial({ color: 0xe8b792, roughness: 0.50 });
    const mentorFaceTex = makeHDCharacterFaceTexture("cloud_mentor");
    const mentorFaceMat = new THREE.MeshStandardMaterial({ map: mentorFaceTex, roughness: 0.48 });
    const mentorHairTex = makeSilkyHairTexture("#f1f5f9", "#94a3b8", "#ffffff");
    const silverHairMat = new THREE.MeshStandardMaterial({
        map: mentorHairTex,
        bumpMap: mentorHairTex,
        bumpScale: 0.022,
        roughness: 0.36,
        metalness: 0.12
    });
    const starCrystalMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.15,
        roughness: 0.08,
        metalness: 0.40
    });
    const staffWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3418, roughness: 0.52 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Subtle Celestial Golden Cloud-Rune Aura Ring at the Mentor's Feet
    const mentorAuraRing = new THREE.Group();
    mentorAuraRing.position.y = 0.03;
    const auraMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.52, side: THREE.DoubleSide });
    const auraOuter = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.56, 32), auraMat);
    auraOuter.rotation.x = -Math.PI / 2;
    const auraInner = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.36, 24), auraMat);
    auraInner.rotation.x = -Math.PI / 2;
    mentorAuraRing.add(auraOuter, auraInner);
    root.add(mentorAuraRing);

    // Sculpted Flowing Ivory & Gold Celestial Archon Torso & Lower Robe Skirt
    const torsoGeo = makeSculptedTorsoGeometry([
        [0.34, 0.14],
        [0.30, 0.36],
        [0.24, 0.62],
        [0.21, 0.78],
        [0.27, 0.96],
        [0.31, 1.14],
        [0.23, 1.27],
        [0.12, 1.32]
    ], 26);
    const torsoMesh = new THREE.Mesh(torsoGeo, ivoryRobeMat);
    torsoMesh.scale.set(1.06, 1.0, 0.84);
    torsoMesh.castShadow = true;
    bodyPivot.add(torsoMesh);

    // Royal Azure & Gold Celestial Sash Tabard & Engraved Sunwell Belt
    const frontTabard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.05), azurePlateMat);
    frontTabard.position.set(0, 0.54, 0.22);
    const tabardTrim = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.74, 0.04), celestialGoldMat);
    tabardTrim.position.set(0, 0.54, 0.21);
    const beltRing = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.11, 24), celestialGoldMat);
    beltRing.scale.set(1.08, 1.0, 0.86);
    beltRing.position.y = 0.77;
    const beltSun = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), starCrystalMat);
    beltSun.position.set(0, 0.77, 0.23);
    const highCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.18, 0.18, 20, 1, true, Math.PI * 0.62, Math.PI * 0.76),
        celestialGoldMat
    );
    highCollar.position.set(0, 1.33, -0.02);
    bodyPivot.add(tabardTrim, frontTabard, beltRing, beltSun, highCollar);

    // Azure-and-Gold Layered Celestial Pauldrons with Levitating Golden Star Crystals!
    for (const side of [-1, 1]) {
        const pauldronGroup = new THREE.Group();
        pauldronGroup.position.set(side * 0.34, 1.20, 0);
        const pDome = new THREE.Mesh(
            new THREE.SphereGeometry(0.165, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
            azurePlateMat
        );
        pDome.rotation.z = -side * 0.34;
        pDome.castShadow = true;
        const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 10, 20), celestialGoldMat);
        pRim.rotation.x = Math.PI / 2;
        pRim.rotation.y = -side * 0.34;
        pRim.position.y = 0.02;
        const floatGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), starCrystalMat);
        floatGem.scale.set(0.75, 1.45, 0.75);
        floatGem.position.set(side * 0.04, 0.24, 0);
        pauldronGroup.add(pDome, pRim, floatGem);
        bodyPivot.add(pauldronGroup);
    }

    // Flowing White-and-Gold Celestial Cloak + Levitating Golden Back Astrolabe Halo!
    const cloakPivot = new THREE.Group();
    cloakPivot.position.set(0, 1.18, -0.16);
    const capeOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.36, 0.96, 18, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
        ivoryRobeMat
    );
    capeOuter.rotation.y = Math.PI;
    capeOuter.position.set(0, -0.42, 0.02);
    const backHaloOuter = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.020, 10, 28), celestialGoldMat);
    backHaloOuter.position.set(0, 0.16, -0.08);
    const backHaloInner = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.014, 8, 22), celestialGoldMat);
    backHaloInner.position.set(0, 0.16, -0.08);
    cloakPivot.add(capeOuter, backHaloOuter, backHaloInner);
    bodyPivot.add(cloakPivot);

    // Hip Celestial Scroll-Case & Golden Astrolabe Talisman hanging from the Mentor's Sash!
    const scrollTube = new THREE.Group();
    scrollTube.position.set(-0.26, 0.68, 0.08);
    scrollTube.rotation.z = 0.38;
    const tubeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 14), azurePlateMat);
    const tubeCapT = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 14), celestialGoldMat);
    tubeCapT.position.y = 0.11;
    const tubeCapB = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 14), celestialGoldMat);
    tubeCapB.position.y = -0.11;
    scrollTube.add(tubeBody, tubeCapT, tubeCapB);
    bodyPivot.add(scrollTube);

    // Sculpted Wise Grand-Sage Head with Heroic 6.5-Head Proportions, 512px HD Painted Golden-Eyed Face + Seamless Sculpted Flowing Beard!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.49;
    bodyPivot.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.18, 16), warmSkinMat);
    neck.position.y = -0.14;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.184, 32, 28), mentorFaceMat);
    cranium.rotation.y = -Math.PI / 2;
    cranium.scale.set(0.92, 1.05, 0.96);
    cranium.position.y = 0.02;
    cranium.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.068, 10), warmSkinMat);
    nose.rotation.x = Math.PI * 0.44;
    nose.position.set(0, 0.002, 0.182);
    headGroup.add(neck, cranium, nose);

    // Celestial Crown Circlet
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.014, 10, 32), celestialGoldMat);
    crown.rotation.x = Math.PI / 2 - 0.15;
    crown.position.set(0, 0.112, 0);
    const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.033, 0), starCrystalMat);
    crownStar.position.set(0, 0.144, 0.178);
    headGroup.add(crown, crownStar);

    // Contoured Jawline Chin-Beard Base + Rounded Flowing Silver-White Braids with Golden Rune Clasps (Zero flat cone shelves!)
    const chinBeardBase = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), silverHairMat);
    chinBeardBase.scale.set(1.06, 0.86, 0.78);
    chinBeardBase.position.set(0, -0.108, 0.112);
    headGroup.add(chinBeardBase);

    for (const side of [-1, 1]) {
        const mustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.068, 8, 12), silverHairMat);
        mustache.rotation.z = Math.PI / 2 + side * 0.28;
        mustache.position.set(side * 0.038, -0.048, 0.172);
        headGroup.add(mustache);

        const sideBraid = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.18, 8, 12), silverHairMat);
        sideBraid.position.set(side * 0.072, -0.20, 0.132);
        sideBraid.rotation.z = -side * 0.06;
        const sideClasp = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 14), celestialGoldMat);
        sideClasp.rotation.x = Math.PI / 2;
        sideClasp.position.set(side * 0.074, -0.24, 0.132);
        headGroup.add(sideBraid, sideClasp);
    }
    const centerBraidUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.22, 10, 14), silverHairMat);
    centerBraidUpper.scale.set(1.05, 1.0, 0.72);
    centerBraidUpper.position.set(0, -0.22, 0.142);
    const centerBraidTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 12), silverHairMat);
    centerBraidTip.rotation.x = Math.PI;
    centerBraidTip.position.set(0, -0.37, 0.142);
    const centerClasp = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 8, 16), celestialGoldMat);
    centerClasp.rotation.x = Math.PI / 2;
    centerClasp.position.set(0, -0.29, 0.142);
    headGroup.add(centerBraidUpper, centerBraidTip, centerClasp);

    const hairDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.200, 26, 20, 0, Math.PI * 1.38),
        silverHairMat
    );
    hairDome.rotation.y = Math.PI * 0.81;
    hairDome.position.set(0, 0.046, -0.020);
    const topHairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.195, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.40),
        silverHairMat
    );
    topHairCap.position.set(0, 0.048, -0.008);
    headGroup.add(hairDome, topHairCap);
    for (const side of [-1, 1]) {
        const mentorBang = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.15, 8, 12), silverHairMat);
        mentorBang.scale.set(0.84, 1.0, 0.50);
        mentorBang.position.set(side * 0.108, 0.082, 0.144);
        mentorBang.rotation.z = side * 0.52;
        mentorBang.rotation.x = 0.22;
        const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.22, 8, 12), silverHairMat);
        sideLock.position.set(side * 0.154, -0.04, 0.072);
        sideLock.rotation.z = side * 0.08;
        headGroup.add(mentorBang, sideLock);
    }
    for (let s = -2; s <= 2; s++) {
        const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.36, 8, 12), silverHairMat);
        mane.position.set(s * 0.060, -0.115, -0.142);
        mane.rotation.x = 0.12;
        headGroup.add(mane);
    }

    // Articulated Sleeved Arms & Radiant Celestial Astrolabe Armillary Staff!
    const arms = [];
    let heroSword = null;
    let staffCrystal = null;
    let staffHalo = null;

    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.30, 1.18, 0);

        const upperSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.18, 10, 14), ivoryRobeMat);
        upperSleeve.position.y = -0.13;
        upperSleeve.castShadow = true;
        const goldCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.18, 16), celestialGoldMat);
        goldCuff.position.y = -0.33;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), warmSkinMat);
        hand.position.set(0, -0.45, 0.02);
        armPivot.add(upperSleeve, goldCuff, hand);

        if (side === 1) {
            const staff = new THREE.Group();
            staff.position.set(0.04, -0.39, 0.14);
            staff.rotation.x = 0.18;

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 1.92, 16), staffWoodMat);
            shaft.position.y = 0.26;
            shaft.castShadow = true;
            const outerSunWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 12, 28), celestialGoldMat);
            outerSunWheel.position.y = 1.32;
            for (let sp = 0; sp < 8; sp++) {
                const ang = (sp / 8) * Math.PI * 2;
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 6), celestialGoldMat);
                spike.position.set(Math.cos(ang) * 0.27, 1.32 + Math.sin(ang) * 0.27, 0);
                spike.rotation.z = ang - Math.PI / 2;
                staff.add(spike);
            }
            staffHalo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 10, 24), celestialGoldMat);
            staffHalo.position.y = 1.32;
            staffCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 1), starCrystalMat);
            staffCrystal.position.y = 1.32;

            staff.add(shaft, outerSunWheel, staffHalo, staffCrystal);
            armPivot.add(staff);
            heroSword = staff;
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    const legs = [];
    for (const side of [-1, 1]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.118, 0.60, 0);
        const legCol = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.44, 14), ivoryRobeMat);
        legCol.position.y = -0.28;
        const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.10, 8, 12), celestialGoldMat);
        boot.rotation.x = Math.PI / 2;
        boot.scale.set(1.0, 1.0, 0.72);
        boot.position.set(0, -0.555, 0.045);
        legPivot.add(legCol, boot);
        root.add(legPivot);
        legs.push(legPivot);
    }

    root.userData = { bodyPivot, headGroup, arms, legs, cloakPivot, heroSword, staffCrystal, staffHalo, mentorAuraRing, walkCycle: 0 };
    return root;
}

/* ================= 2. Three High-Detail Sculpted 3D WoW NPCs ================= */

function buildMarshalCommanderNpc3D() {
    // High-detail Marshal Dughan: Gleaming PBR Plate Cuirass, 512px Golden Lion Tabard, 512px HD Painted Veteran Face, Silky Strand Hair/Beard & 8-Flanged Ceremonial War-Mace!
    const root = new THREE.Group();
    const brightSteelMat = new THREE.MeshStandardMaterial({ color: 0xe6eef6, roughness: 0.20, metalness: 0.88 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x5b6b80, roughness: 0.30, metalness: 0.82 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.86 });
    const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x173178, roughness: 0.52 });
    const lionCrestTex = makeStormwindShieldTexture();
    const lionTabardMat = new THREE.MeshStandardMaterial({ map: lionCrestTex, roughness: 0.45 });
    const crimsonCapeMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.62, side: THREE.DoubleSide });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0ae86, roughness: 0.52 });
    const marshalFaceMat = new THREE.MeshStandardMaterial({ map: makeHDCharacterFaceTexture("human_marshal"), roughness: 0.48 });
    const brownHairTex = makeSilkyHairTexture("#4f331b", "#29180b", "#7c5230");
    const hairMat = new THREE.MeshStandardMaterial({ map: brownHairTex, bumpMap: brownHairTex, bumpScale: 0.02, roughness: 0.56 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const cuirassGeo = makeSculptedTorsoGeometry([
        [0.26, 0.56],
        [0.24, 0.68],
        [0.27, 0.84],
        [0.34, 1.04],
        [0.32, 1.22],
        [0.19, 1.32]
    ], 24);
    const torso = new THREE.Mesh(cuirassGeo, brightSteelMat);
    torso.scale.set(1.16, 1.0, 0.86);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Stormwind Navy Tabard + Crisp 512px Golden Lion Chest Emblem & Officer Hip Scabbard!
    const tabardChest = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.66, 20), royalBlueMat);
    tabardChest.scale.set(1.06, 1.0, 0.90);
    tabardChest.position.set(0, 0.92, 0.01);
    const lionPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.03), lionTabardMat);
    lionPlaque.position.set(0, 0.98, 0.255);
    const hipDagger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.016, 0.38, 10), goldMat);
    hipDagger.position.set(-0.32, 0.50, 0.06);
    hipDagger.rotation.x = 0.42;

    const commanderCape = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.96, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.70), crimsonCapeMat);
    commanderCape.rotation.y = Math.PI;
    commanderCape.position.set(0, 0.80, -0.08);

    for (const fz of [0.22, -0.22]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 0.032), fz > 0 ? lionTabardMat : royalBlueMat);
        flap.position.set(0, 0.39, fz);
        for (const gx of [-0.125, 0.125]) {
            const gEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), goldMat);
            gEdge.position.set(gx, 0.39, fz);
            bodyPivot.add(gEdge);
        }
        bodyPivot.add(flap);
    }
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.10, 24), goldMat);
    belt.scale.set(1.16, 1, 0.88);
    belt.position.y = 0.60;
    bodyPivot.add(tabardChest, lionPlaque, hipDagger, commanderCape, belt);

    // Multi-Tiered Silver & Gold-Trimmed Stormwind Pauldrons
    for (const side of [-1, 1]) {
        const pUpper = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), brightSteelMat);
        pUpper.scale.set(1.18, 0.90, 1.02);
        pUpper.position.set(side * 0.46, 1.25, 0);
        pUpper.rotation.z = -side * 0.24;
        pUpper.castShadow = true;
        const pLower = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), royalBlueMat);
        pLower.position.set(side * 0.48, 1.18, 0);
        pLower.rotation.z = -side * 0.32;
        const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.026, 10, 22), goldMat);
        goldRim.rotation.x = Math.PI / 2;
        goldRim.rotation.y = -side * 0.24;
        goldRim.position.set(side * 0.46, 1.19, 0);
        bodyPivot.add(pUpper, pLower, goldRim);
    }

    // Sculpted Bare-Headed Marshal Dughan with Heroic 6.5-Head Proportions, Swept Chestnut Forehead Bangs & Contoured Jawline Beard!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.52;
    bodyPivot.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.106, 0.18, 14), skinMat);
    neck.position.y = -0.15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.194, 30, 26), marshalFaceMat);
    head.rotation.y = -Math.PI / 2;
    head.scale.set(0.94, 1.05, 0.97);
    head.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.072, 10), skinMat);
    nose.rotation.x = Math.PI * 0.44;
    nose.position.set(0, 0.002, 0.192);

    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.208, 24, 18, 0, Math.PI * 1.38), hairMat);
    hairBack.rotation.y = Math.PI * 0.81;
    hairBack.position.set(0, 0.026, -0.014);
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat);
    hairTop.position.set(0, 0.036, -0.006);

    // Swept Chestnut Forehead Hair Locks + Sideburns (eliminating any bald forehead band!)
    for (const [bx, by, bz, rz, sc] of [
        [-0.088, 0.105, 0.148, 0.58, 1.0],
        [-0.028, 0.122, 0.158, 0.34, 0.92],
        [0.046, 0.118, 0.156, -0.40, 0.96],
        [0.102, 0.098, 0.144, -0.62, 0.94]
    ]) {
        const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.028 * sc, 0.10 * sc, 8, 10), hairMat);
        bang.scale.set(0.95, 1.0, 0.56);
        bang.position.set(bx, by, bz);
        bang.rotation.z = rz;
        bang.rotation.x = 0.26;
        headGroup.add(bang);
    }

    // Full Contoured 3D Jawline Beard + Sculpted Chin Goatee + Handlebar Mustache
    const jawStrap = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.026, 8, 20, Math.PI * 0.92), hairMat);
    jawStrap.rotation.x = Math.PI * 0.36;
    jawStrap.rotation.z = Math.PI * 0.04;
    jawStrap.position.set(0, -0.072, 0.042);
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), hairMat);
    chinBeard.scale.set(1.05, 1.15, 0.78);
    chinBeard.position.set(0, -0.135, 0.138);
    for (const side of [-1, 1]) {
        const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.062, 8, 10), hairMat);
        stache.rotation.z = Math.PI / 2 + side * 0.22;
        stache.position.set(side * 0.036, -0.050, 0.180);
        const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.095, 6, 8), hairMat);
        sideburn.position.set(side * 0.172, -0.025, 0.048);
        headGroup.add(stache, sideburn);
    }
    headGroup.add(neck, head, nose, hairBack, hairTop, jawStrap, chinBeard);

    for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), skinMat);
        ear.scale.set(0.5, 1.1, 0.8);
        ear.position.set(side * 0.184, 0.01, -0.01);
        headGroup.add(ear);
    }

    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.46, 1.08, 0);
        const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.18, 10, 14), darkSteelMat);
        upper.position.y = -0.13;
        const elbowCup = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), goldMat);
        elbowCup.position.y = -0.24;
        const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.086, 0.22, 16), brightSteelMat);
        gauntlet.position.y = -0.34;
        gauntlet.castShadow = true;
        const fist = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), darkSteelMat);
        fist.position.y = -0.46;
        armPivot.add(upper, elbowCup, gauntlet, fist);

        if (side === 1) {
            const mace = new THREE.Group();
            mace.position.set(0, -0.43, 0.14);
            mace.rotation.x = Math.PI * 0.36;
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.88, 14), hairMat);
            shaft.position.y = 0.24;
            const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), goldMat);
            pommel.position.y = -0.21;
            const maceCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.09, 14), goldMat);
            maceCollar.position.y = 0.52;
            const maceCore = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.25, 16), darkSteelMat);
            maceCore.position.y = 0.67;
            const maceSpike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 12), goldMat);
            maceSpike.position.y = 0.85;
            for (let f = 0; f < 6; f++) {
                const flange = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.23, 0.026), brightSteelMat);
                flange.position.y = 0.67;
                flange.rotation.y = (f * Math.PI) / 6;
                mace.add(flange);
            }
            mace.add(shaft, pommel, maceCollar, maceCore, maceSpike);
            armPivot.add(mace);
        }
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.18, 10, 14), darkSteelMat);
        thigh.position.set(side * 0.16, 0.44, 0);
        const kneeWing = new THREE.Mesh(new THREE.SphereGeometry(0.086, 14, 12), goldMat);
        kneeWing.scale.set(1.0, 1.1, 0.8);
        kneeWing.position.set(side * 0.16, 0.32, 0.04);
        const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.092, 0.26, 16), brightSteelMat);
        greave.position.set(side * 0.16, 0.18, 0);
        greave.castShadow = true;
        const sabaton = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.12, 8, 12), brightSteelMat);
        sabaton.rotation.x = Math.PI / 2;
        sabaton.scale.set(1.0, 1.0, 0.68);
        sabaton.position.set(side * 0.16, 0.055, 0.05);
        root.add(thigh, kneeWing, greave, sabaton);
    }

    root.userData = { bodyPivot, headGroup, arms };
    return root;
}

function buildElvenRangerNpc3D() {
    // High-detail Stormwind City Guard: Sculpted Plate Cuirass, Layered Feather-Plumed Knight Helm, Fuller Broadsword & Raised 3D Golden Lion Heater Shield!
    const root = new THREE.Group();
    const brightSteelMat = new THREE.MeshStandardMaterial({ color: 0xdfe7f0, roughness: 0.22, metalness: 0.86 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x556478, roughness: 0.34, metalness: 0.78 });
    const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.50 });
    const darkNavyMat = new THREE.MeshStandardMaterial({ color: 0x172e6e, roughness: 0.58 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.82 });
    const shieldTex = makeStormwindShieldTexture();
    const shieldFaceMat = new THREE.MeshStandardMaterial({ map: shieldTex, bumpMap: shieldTex, bumpScale: 0.02, roughness: 0.32, metalness: 0.50 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const cuirassGeo = makeSculptedTorsoGeometry([
        [0.23, 0.56],
        [0.21, 0.68],
        [0.24, 0.84],
        [0.31, 1.04],
        [0.29, 1.22],
        [0.18, 1.30]
    ], 24);
    const torso = new THREE.Mesh(cuirassGeo, brightSteelMat);
    torso.scale.set(1.14, 1.0, 0.86);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const tabard = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.22, 0.64, 20), darkNavyMat);
    tabard.scale.set(1.06, 1.0, 0.88);
    tabard.position.set(0, 0.91, 0.01);
    const lionCrest = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20), goldMat);
    lionCrest.position.set(0, 1.0, 0.24);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.09, 22), goldMat);
    belt.scale.set(1.14, 1.0, 0.88);
    belt.position.y = 0.60;
    for (const fz of [0.20, -0.20]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.42, 0.03), darkNavyMat);
        flap.position.set(0, 0.39, fz);
        for (const gx of [-0.11, 0.11]) {
            const gLine = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 10), goldMat);
            gLine.position.set(gx, 0.39, fz);
            bodyPivot.add(gLine);
        }
        bodyPivot.add(flap);
    }
    const guardChestLion = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.03), shieldFaceMat);
    guardChestLion.position.set(0, 0.96, 0.235);
    bodyPivot.add(tabard, guardChestLion, belt);

    for (const side of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.215, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.60), brightSteelMat);
        sh.scale.set(1.16, 0.88, 1.0);
        sh.position.set(side * 0.43, 1.23, 0);
        sh.rotation.z = -side * 0.22;
        sh.castShadow = true;
        const trim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.025, 10, 22), goldMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.set(side * 0.43, 1.17, 0);
        bodyPivot.add(sh, trim);
    }

    // Sculpted Knight Great-Helm + Golden Brow Crown + Multi-Feather Sweeping Royal-Blue Plume!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.52;
    bodyPivot.add(headGroup);

    const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.232, 24, 20), brightSteelMat);
    helmDome.position.y = 0.045;
    helmDome.castShadow = true;
    const helmFace = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.215, 0.26, 20), brightSteelMat);
    helmFace.position.y = -0.075;
    const browBand = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.018, 8, 24), goldMat);
    browBand.rotation.x = Math.PI / 2;
    browBand.position.y = 0.065;
    const visorHoriz = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.046, 0.05), darkNavyMat);
    visorHoriz.position.set(0, 0.02, 0.215);
    const visorVert = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.21, 0.05), darkNavyMat);
    visorVert.position.set(0, -0.065, 0.215);
    const plumeSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.09, 14), goldMat);
    plumeSocket.position.set(0, 0.28, -0.02);
    headGroup.add(helmDome, helmFace, browBand, visorHoriz, visorVert, plumeSocket);

    for (const [py, pz, rx, sc] of [
        [0.42, -0.04, -0.35, 1.0],
        [0.39, -0.14, -0.95, 0.92],
        [0.29, -0.24, -1.55, 0.85]
    ]) {
        const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.068 * sc, 0.18 * sc, 8, 12), royalBlueMat);
        feather.scale.set(0.68, 1.0, 1.05);
        feather.position.set(0, py, pz);
        feather.rotation.x = rx;
        feather.castShadow = true;
        headGroup.add(feather);
    }

    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.42, 1.10, 0);
        const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.080, 0.16, 10, 14), darkSteelMat);
        upper.position.y = -0.12;
        const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 12), goldMat);
        elbow.position.y = -0.22;
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.080, 0.20, 16), brightSteelMat);
        forearm.position.y = -0.32;
        forearm.castShadow = true;
        armPivot.add(upper, elbow, forearm);

        if (side === 1) {
            // Detailed Stormwind Knight Broadsword (Lion Pommel, Leather Grip, Winged Gold Crossguard, Diamond Blade & Tip)
            const sword = new THREE.Group();
            sword.position.set(0.02, -0.40, 0.14);
            sword.rotation.x = Math.PI * 0.38;
            const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), goldMat);
            pommel.position.y = -0.16;
            const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.16, 12), darkNavyMat);
            grip.position.y = -0.07;
            const guard = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.24, 8, 12), goldMat);
            guard.rotation.z = Math.PI / 2;
            const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.052, 0.78, 4), brightSteelMat);
            blade.scale.set(1.3, 1.0, 0.36);
            blade.position.y = 0.41;
            blade.castShadow = true;
            sword.add(pommel, grip, guard, blade);
            armPivot.add(sword);
        } else {
            // Crisp 512px Heraldic Golden Lion Heater Shield (BoxGeometry displays the full 512px Lion of Stormwind emblem flat & razor-sharp!)
            const shieldGroup = new THREE.Group();
            shieldGroup.position.set(-0.08, -0.27, 0.17);
            shieldGroup.rotation.y = -0.35;
            const shieldBody = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.56), shieldFaceMat);
            shieldBody.castShadow = true;
            const shieldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.78, 0.60), goldMat);
            shieldFrame.position.x = 0.012;
            shieldGroup.add(shieldFrame, shieldBody);
            armPivot.add(shieldGroup);
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.18, 10, 14), darkSteelMat);
        thigh.position.set(side * 0.15, 0.43, 0);
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.080, 12, 12), goldMat);
        knee.position.set(side * 0.15, 0.31, 0.035);
        const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.088, 0.25, 16), brightSteelMat);
        greave.position.set(side * 0.15, 0.18, 0);
        greave.castShadow = true;
        const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.11, 8, 12), brightSteelMat);
        boot.rotation.x = Math.PI / 2;
        boot.scale.set(1.0, 1.0, 0.68);
        boot.position.set(side * 0.15, 0.055, 0.045);
        root.add(thigh, knee, greave, boot);
    }

    root.userData = { bodyPivot, headGroup, arms };
    return root;
}

function buildDwarfQuartermasterNpc3D() {
    // High-detail Dwarven Quartermaster Bronzebeard: 512px HD Painted Dwarven Face, Silky Strand Fiery-Red Braids & Golden Treasure Coffer!
    const root = new THREE.Group();
    const goldPlateMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.86 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.28, metalness: 0.82 });
    const redHairTex = makeSilkyHairTexture("#c2410c", "#7c2d12", "#fb923c");
    const redBeardMat = new THREE.MeshStandardMaterial({ map: redHairTex, bumpMap: redHairTex, bumpScale: 0.022, roughness: 0.56 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xeab490, roughness: 0.52 });
    const dwarfFaceMat = new THREE.MeshStandardMaterial({ map: makeHDCharacterFaceTexture("dwarf_quartermaster"), roughness: 0.48 });
    const chestWoodMat = new THREE.MeshStandardMaterial({ map: makeDarkOakPlankTexture("#78350f", "#451a03"), roughness: 0.52 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const torsoGeo = makeSculptedTorsoGeometry([
        [0.34, 0.28],
        [0.42, 0.52],
        [0.45, 0.74],
        [0.38, 0.94],
        [0.24, 1.05]
    ], 24);
    const torso = new THREE.Mesh(torsoGeo, ironMat);
    torso.scale.set(1.12, 1.0, 0.94);
    torso.castShadow = true;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.40, 0.11, 22), goldPlateMat);
    belt.scale.set(1.13, 1.0, 0.95);
    belt.position.y = 0.48;
    bodyPivot.add(torso, belt);

    for (const side of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.60), goldPlateMat);
        pauldron.position.set(side * 0.45, 0.92, 0);
        pauldron.rotation.z = -side * 0.24;
        pauldron.castShadow = true;
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.22, 10, 14), ironMat);
        arm.position.set(side * 0.42, 0.68, 0.14);
        arm.rotation.x = -0.68;
        arm.rotation.z = side * 0.22;
        bodyPivot.add(pauldron, arm);
    }

    const headGroup = new THREE.Group();
    headGroup.position.y = 1.18;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.252, 28, 24), dwarfFaceMat);
    head.rotation.y = -Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), skinMat);
    nose.scale.set(1.05, 0.88, 1.12);
    nose.position.set(0, -0.02, 0.246);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.274, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), goldPlateMat);
    helm.castShadow = true;
    const helmRim = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.024, 10, 24), ironMat);
    helmRim.rotation.x = Math.PI / 2;
    helmRim.position.y = 0.06;
    headGroup.add(head, nose, helm, helmRim);

    const dwarfChinBase = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), redBeardMat);
    dwarfChinBase.scale.set(1.12, 0.90, 0.82);
    dwarfChinBase.position.set(0, -0.14, 0.145);
    headGroup.add(dwarfChinBase);

    for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.26, 14), goldPlateMat);
        horn.position.set(side * 0.30, 0.17, 0);
        horn.rotation.z = -side * 0.72;

        const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 10, 14), redBeardMat);
        braid.position.set(side * 0.118, -0.27, 0.172);
        braid.rotation.z = -side * 0.10;
        const clasp1 = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.013, 8, 16), goldPlateMat);
        clasp1.rotation.x = Math.PI / 2;
        clasp1.position.set(side * 0.118, -0.24, 0.172);
        const clasp2 = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 8, 16), goldPlateMat);
        clasp2.rotation.x = Math.PI / 2;
        clasp2.position.set(side * 0.126, -0.35, 0.172);
        headGroup.add(horn, braid, clasp1, clasp2);
    }
    const mustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.18, 8, 12), redBeardMat);
    mustache.rotation.z = Math.PI / 2;
    mustache.position.set(0, -0.075, 0.225);
    const centerBeard = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 12, 14), redBeardMat);
    centerBeard.scale.set(1.08, 1.0, 0.78);
    centerBeard.position.set(0, -0.27, 0.182);
    headGroup.add(mustache, centerBeard);

    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 0.62, 0.44);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.26, 0.30), chestWoodMat);
    box.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.40, 16, 1, false, 0, Math.PI), goldPlateMat);
    lid.rotation.z = Math.PI / 2;
    lid.position.y = 0.13;
    for (const bx of [-0.14, 0.14]) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.32), goldPlateMat);
        band.position.x = bx;
        giftGroup.add(band);
    }
    const lockGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.058, 1),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.0 })
    );
    lockGem.position.set(0, 0.09, 0.16);
    giftGroup.add(box, lid, lockGem);
    bodyPivot.add(giftGroup);

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.30, 16), ironMat);
        leg.position.set(side * 0.18, 0.18, 0);
        const bootToe = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.12, 8, 12), goldPlateMat);
        bootToe.rotation.x = Math.PI / 2;
        bootToe.scale.set(1.1, 1.0, 0.65);
        bootToe.position.set(side * 0.18, 0.06, 0.05);
        bootToe.castShadow = true;
        root.add(leg, bootToe);
    }

    root.userData = { bodyPivot, headGroup, giftGroup };
    return root;
}

/* ================= 3D Floating WoW Golden Quest Markers (? / ! / Treasure Crest) ================= */

function buildQuestMarker3D() {
    const group = new THREE.Group();

    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        roughness: 0.18,
        metalness: 0.72
    });
    const silverMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        emissive: 0x475569,
        emissiveIntensity: 0.22,
        roughness: 0.28,
        metalness: 0.65
    });
    const giftStarMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.78
    });

    const qGroup = new THREE.Group();
    const qArc = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 12, 24, Math.PI * 1.45), goldMat);
    qArc.rotation.z = -Math.PI * 0.32;
    qArc.position.y = 0.27;
    const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.10, 8, 10), goldMat);
    qStem.position.set(0.0, 0.08, 0);
    const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), goldMat);
    qDot.position.set(0, -0.11, 0);
    qGroup.add(qArc, qStem, qDot);

    const eGroup = new THREE.Group();
    const eBar = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.38, 14), goldMat);
    eBar.rotation.x = Math.PI;
    eBar.position.y = 0.19;
    const eTop = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 12), goldMat);
    eTop.position.y = 0.38;
    const eDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), goldMat);
    eDot.position.y = -0.11;
    eGroup.add(eBar, eTop, eDot);

    const gGroup = new THREE.Group();
    const starOct = new THREE.Mesh(new THREE.OctahedronGeometry(0.23, 0), giftStarMat);
    starOct.position.y = 0.15;
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.032, 10, 24), giftStarMat);
    starRing.position.y = 0.15;
    gGroup.add(starOct, starRing);

    group.add(qGroup, eGroup, gGroup);

    group.userData = {
        setMode(mode) {
            qGroup.visible = mode === "turnin" || mode === "silver";
            eGroup.visible = mode === "excl";
            gGroup.visible = mode === "gift";
            const mat = mode === "silver" ? silverMat : goldMat;
            qArc.material = mat;
            qStem.material = mat;
            qDot.material = mat;
        }
    };
    group.userData.setMode("excl");
    return group;
}

/* ================= 3. Home Interactive 3D Models: Pet Cat, Reclining Lounge Chair & Attribute Mirror Stand ================= */

function buildHomePetCat3D() {
    const root = new THREE.Group();
    root.name = "HomePetCatMimi";

    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });
    const furMainMat = new THREE.MeshStandardMaterial({ color: 0xebeef2, roughness: 0.68 });
    const furSilverMat = new THREE.MeshStandardMaterial({ color: 0xbac4d0, roughness: 0.72 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.55 });
    const emeraldEyeMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x062016 });

    // Plush Royal Cushion Bed for the Housecat
    const bedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.14, 24), velvetMat);
    bedBase.position.y = 0.07;
    bedBase.castShadow = true;
    bedBase.receiveShadow = true;
    const bedGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 10, 28), goldMat);
    bedGoldRim.rotation.x = Math.PI / 2;
    bedGoldRim.position.y = 0.12;
    root.add(bedBase, bedGoldRim);

    const catPivot = new THREE.Group();
    catPivot.position.y = 0.14;
    root.add(catPivot);

    // Chubby Sitting Silver-Shaded Cat Body & White Chest Bib
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 18), furSilverMat);
    body.scale.set(0.95, 1.12, 1.15);
    body.position.set(0, 0.25, -0.02);
    body.castShadow = true;
    const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), furMainMat);
    chestBib.scale.set(0.85, 0.96, 0.72);
    chestBib.position.set(0, 0.25, 0.12);
    catPivot.add(body, chestBib);

    // Cute Front Paws & Hind Haunches
    for (const side of [-1, 1]) {
        const frontPaw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), furMainMat);
        frontPaw.scale.set(0.9, 0.65, 1.2);
        frontPaw.position.set(side * 0.11, 0.055, 0.22);
        frontPaw.castShadow = true;

        const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), furSilverMat);
        haunch.scale.set(0.75, 0.9, 1.05);
        haunch.position.set(side * 0.18, 0.14, -0.08);
        catPivot.add(frontPaw, haunch);
    }

    // Golden Elven Cat Collar & Bell
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 8, 20), velvetMat);
    collar.rotation.x = Math.PI / 2 + 0.16;
    collar.position.set(0, 0.44, 0.06);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), goldMat);
    bell.position.set(0, 0.41, 0.22);
    catPivot.add(collar, bell);

    // Expressive Round Cat Head + Pointed Cat Ears + Emerald Eyes
    const catHead = new THREE.Group();
    catHead.position.set(0, 0.57, 0.10);
    catPivot.add(catHead);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.23, 22, 18), furMainMat);
    skull.scale.set(1.12, 0.96, 0.98);
    skull.castShadow = true;
    const crownPatch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), furSilverMat);
    crownPatch.position.set(0, 0.07, -0.04);
    catHead.add(skull, crownPatch);

    // Snowy Muzzle Puffs & Pink Triangle Nose
    for (const side of [-1, 1]) {
        const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), furMainMat);
        muzzle.position.set(side * 0.052, -0.045, 0.19);
        catHead.add(muzzle);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), emeraldEyeMat);
        eye.position.set(side * 0.095, 0.02, 0.195);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), pupilMat);
        pupil.scale.set(0.65, 1.15, 0.6);
        pupil.position.set(side * 0.098, 0.02, 0.232);
        catHead.add(eye, pupil);

        // Pointed Cat Ears
        const earWrap = new THREE.Group();
        earWrap.position.set(side * 0.145, 0.17, 0.0);
        earWrap.rotation.z = -side * 0.34;
        const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.20, 10), furSilverMat);
        earOuter.scale.set(1.0, 1.0, 0.55);
        earOuter.castShadow = true;
        const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 8), pinkMat);
        earInner.scale.set(1.0, 1.0, 0.35);
        earInner.position.set(0, -0.01, 0.028);
        earWrap.add(earOuter, earInner);
        catHead.add(earWrap);
    }

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.035, 3), pinkMat);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.z = Math.PI;
    nose.position.set(0, -0.02, 0.238);
    catHead.add(nose);

    // Swaying Fluffy Silver Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.16, -0.24);
    const tailSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.26, 8, 10), furSilverMat);
    tailSeg1.position.set(0, 0.14, -0.10);
    tailSeg1.rotation.x = -0.68;
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), furMainMat);
    tailTip.position.set(0, 0.28, -0.20);
    tailPivot.add(tailSeg1, tailTip);
    catPivot.add(tailPivot);

    root.traverse((c) => {
        if (c.isMesh) c.userData.homeAction = "cat";
    });
    root.userData = { catPivot, catHead, tailPivot, homeAction: "cat" };
    return root;
}

function buildHomeLoungeChair3D() {
    // Cozy Elven Velvet & Carved Oak Reclining Chaise Longue (壁炉软垫躺椅)
    const root = new THREE.Group();
    root.name = "HomeRecliningChair";

    const oakMat = new THREE.MeshStandardMaterial({ color: 0x4a2b13, roughness: 0.65 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.28, metalness: 0.8 });

    // Chaise Wooden Frame & 6 Turned Legs (oriented along Z: head at -Z, footrest at +Z)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 2.08), oakMat);
    frame.position.set(0, 0.34, 0);
    frame.castShadow = true;
    frame.receiveShadow = true;
    root.add(frame);

    for (const lx of [-0.46, 0.46]) {
        for (const lz of [-0.90, 0.0, 0.90]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.30, 10), oakMat);
            leg.position.set(lx, 0.15, lz);
            leg.castShadow = true;
            root.add(leg);
        }
        // Low Cozy Side Armrests with Gold Finials
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 1.32), oakMat);
        arm.position.set(lx, 0.56, -0.26);
        arm.castShadow = true;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), goldMat);
        finial.position.set(lx, 0.70, 0.38);
        root.add(arm, finial);
    }

    // Thick Plush Crimson Velvet Lounge Mattress
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 1.96), cushionMat);
    mattress.position.set(0, 0.49, 0.02);
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    root.add(mattress);

    // Angled Reclining Backrest & Headboard + Soft Cream Head Pillow
    const backrestWood = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.86, 0.14), oakMat);
    backrestWood.position.set(0, 0.76, -0.96);
    backrestWood.rotation.x = 0.38;
    backrestWood.castShadow = true;

    const backrestPad = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.76, 0.16), cushionMat);
    backrestPad.position.set(0, 0.76, -0.86);
    backrestPad.rotation.x = 0.38;

    const headPillow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.68, 14), pillowMat);
    headPillow.rotation.z = Math.PI / 2;
    headPillow.position.set(0, 0.72, -0.68);
    headPillow.castShadow = true;

    root.add(backrestWood, backrestPad, headPillow);

    root.traverse((c) => {
        if (c.isMesh) c.userData.homeAction = "chair";
    });
    root.userData = { homeAction: "chair" };
    return root;
}

function buildHomeAttributeAltar3D() {
    // Quel'Thalas Arcane Astrolabe & Attribute Mirror Stand (奥术属性星盘魔镜台)
    const root = new THREE.Group();
    root.name = "HomeAttributeAltar";

    const oakMat = new THREE.MeshStandardMaterial({ color: 0x3b2312, roughness: 0.68 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.84 });
    const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.75,
        roughness: 0.14,
        metalness: 0.35
    });
    const mirrorGlassMat = new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        emissive: 0x2563eb,
        emissiveIntensity: 0.45,
        roughness: 0.12,
        metalness: 0.85
    });

    const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.16, 18), oakMat);
    baseStep.position.y = 0.08;
    baseStep.castShadow = true;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.92, 16), oakMat);
    pillar.position.y = 0.60;
    pillar.castShadow = true;
    const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.14, 16), goldMat);
    goldCollar.position.y = 1.08;
    root.add(baseStep, pillar, goldCollar);

    // Floating Rotating Golden Astrolabe Mirror & Arcane Core
    const mirrorPivot = new THREE.Group();
    mirrorPivot.position.y = 1.72;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.055, 12, 32), goldMat);
    outerRing.castShadow = true;
    const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 28), mirrorGlassMat);
    mirrorDisc.rotation.x = Math.PI / 2;
    const innerRuneRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 10, 24), goldMat);
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), crystalMat);
    coreGem.position.z = 0.08;
    mirrorPivot.add(outerRing, mirrorDisc, innerRuneRing, coreGem);
    root.add(mirrorPivot);

    root.traverse((c) => {
        if (c.isMesh) c.userData.homeAction = "attributes";
    });
    root.userData = { mirrorPivot, innerRuneRing, coreGem, homeAction: "attributes" };
    return root;
}

function makeFrostsaberCoatTexture() {
    // 1:1 WoW Night Elf Armored Saber-Tooth Tiger coat: deep midnight-indigo fur with dark rosettes & pale frost highlights!
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#25264e";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
        const x = (i * 47) % 240 + 8;
        const y = (i * 73) % 240 + 8;
        ctx.fillStyle = i % 3 === 0 ? "#0e0f24" : "#151633";
        ctx.beginPath();
        ctx.ellipse(x, y, 11 + (i % 6), 5 + (i % 4), (i % 5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildArmoredFrostsaber3D() {
    // 1:1 WoW Armored Swift Frostsaber / Nightsaber Mount (matching 6desn 3 screenshots!)
    const root = new THREE.Group();
    root.name = "WoWArmoredFrostsaberMount";

    const coatMat = new THREE.MeshStandardMaterial({ map: makeFrostsaberCoatTexture(), roughness: 0.62 });
    const whitePawMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.58 });
    const silverArmorMat = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, roughness: 0.24, metalness: 0.84 });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd8a848, roughness: 0.28, metalness: 0.78 });
    const sapphireGemMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.9,
        roughness: 0.14,
        metalness: 0.4
    });
    const saddleGreenMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.62 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.72 });
    const ivoryFangMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.28 });
    const cyanEyeMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Muscular Feline Torso & Broad Chest (+Z is forward!)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.82, 10, 16), coatMat);
    torso.rotation.x = Math.PI / 2;
    torso.scale.set(1.02, 1.0, 1.08);
    torso.position.set(0, 0.62, -0.02);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), coatMat);
    chest.scale.set(1.04, 1.06, 1.12);
    chest.position.set(0, 0.66, 0.42);
    chest.castShadow = true;
    bodyPivot.add(chest);

    // Emerald-Green & Gold-Trimmed Elven Riding Saddle + Leather Girth Straps (from 6desn screenshots!)
    const saddleBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.26, 0.66), saddleGreenMat);
    saddleBlanket.position.set(0, 0.80, -0.04);
    saddleBlanket.castShadow = true;
    const saddleGoldBorder = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.70), goldTrimMat);
    saddleGoldBorder.position.set(0, 0.69, -0.04);
    const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.12), goldTrimMat);
    pommel.position.set(0, 0.96, 0.24);
    const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.12), goldTrimMat);
    cantle.position.set(0, 0.97, -0.32);
    const girthStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.12, 16), strapMat);
    girthStrap.rotation.x = Math.PI / 2;
    girthStrap.position.set(0, 0.62, 0.08);
    bodyPivot.add(saddleBlanket, saddleGoldBorder, pommel, cantle, girthStrap);

    // Layered Elven Silver-Gold Shoulder & Rear Hip Barding Plates + Glowing Blue Sapphire Gems!
    for (const side of [-1, 1]) {
        const frontPlate = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12, 0, Math.PI, 0, Math.PI * 0.75), silverArmorMat);
        frontPlate.rotation.y = side > 0 ? 0 : Math.PI;
        frontPlate.scale.set(0.55, 1.08, 1.25);
        frontPlate.position.set(side * 0.25, 0.66, 0.40);
        frontPlate.castShadow = true;

        const frontGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.42), goldTrimMat);
        frontGoldTrim.position.set(side * 0.34, 0.68, 0.40);

        const shoulderGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), sapphireGemMat);
        shoulderGem.position.set(side * 0.38, 0.70, 0.42);

        const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.46), silverArmorMat);
        rearPlate.position.set(side * 0.29, 0.68, -0.42);
        rearPlate.rotation.z = -side * 0.18;
        const rearGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), sapphireGemMat);
        rearGem.position.set(side * 0.35, 0.70, -0.42);

        bodyPivot.add(frontPlate, frontGoldTrim, shoulderGem, rearPlate, rearGem);
    }

    // Armored Neck, Saber-Tooth Head, Snowy Muzzle, Glowing Cyan Eyes, Sapphire Headpiece & Curved Ivory Fangs!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.80, 0.60);
    bodyPivot.add(headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.36, 12), coatMat);
    neck.rotation.x = 0.65;
    neck.position.set(0, 0.08, 0.10);
    const neckArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.28, 10, 1, false, -Math.PI * 0.55, Math.PI * 1.1), silverArmorMat);
    neckArmor.rotation.x = 0.65;
    neckArmor.rotation.y = Math.PI;
    neckArmor.position.set(0, 0.13, 0.10);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), coatMat);
    skull.scale.set(1.05, 0.95, 1.12);
    skull.position.set(0, 0.20, 0.30);
    skull.castShadow = true;

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.24), whitePawMat);
    muzzle.position.set(0, 0.13, 0.50);

    // Silver-Gold Elven Helm Crest + Forehead Sapphire Gem
    const helmPlate = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.38, 6), silverArmorMat);
    helmPlate.rotation.x = Math.PI * 0.56;
    helmPlate.scale.set(1.05, 1.0, 0.48);
    helmPlate.position.set(0, 0.33, 0.32);
    const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), sapphireGemMat);
    crownGem.position.set(0, 0.31, 0.45);

    headPivot.add(neck, neckArmor, skull, muzzle, helmPlate, crownGem);

    for (const side of [-1, 1]) {
        // Glowing Cyan Saber Eyes
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), cyanEyeMat);
        eye.scale.set(1.25, 0.72, 0.8);
        eye.position.set(side * 0.115, 0.23, 0.46);

        // Long Curved Ivory Saber-Tooth Fangs!
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.27, 10), ivoryFangMat);
        fang.rotation.x = Math.PI - 0.16;
        fang.position.set(side * 0.088, -0.01, 0.54);
        fang.castShadow = true;

        // Pointed Feline Ears + White Cheek Ruff
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.19, 8), coatMat);
        ear.position.set(side * 0.16, 0.38, 0.22);
        ear.rotation.z = -side * 0.35;
        ear.rotation.x = -0.18;

        const ruff = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 8), whitePawMat);
        ruff.rotation.z = -side * 1.25;
        ruff.position.set(side * 0.22, 0.15, 0.34);

        headPivot.add(eye, fang, ear, ruff);
    }

    // Long Spotted Tail with White Tip
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.68, -0.58);
    const tailBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.52, 8, 10), coatMat);
    tailBody.rotation.x = -0.82;
    tailBody.position.set(0, -0.12, -0.24);
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), whitePawMat);
    tailTip.position.set(0, -0.28, -0.46);
    tailPivot.add(tailBody, tailTip);
    bodyPivot.add(tailPivot);

    // 4 Articulated Legs with Large Snowy-White Saber Paws!
    const legs = [];
    const legCoords = [
        [-0.20, 0.52, 0.38],  // Front-Left
        [0.20, 0.52, 0.38],   // Front-Right
        [-0.21, 0.52, -0.40], // Rear-Left
        [0.21, 0.52, -0.40]   // Rear-Right
    ];
    for (const [lx, ly, lz] of legCoords) {
        const legPivot = new THREE.Group();
        legPivot.position.set(lx, ly, lz);

        const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.082, 0.30, 10), coatMat);
        upperLeg.position.y = -0.14;
        upperLeg.castShadow = true;

        const lowerWhiteLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.092, 0.22, 10), whitePawMat);
        lowerWhiteLeg.position.y = -0.35;
        lowerWhiteLeg.castShadow = true;

        const whitePaw = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), whitePawMat);
        whitePaw.scale.set(0.96, 0.62, 1.32);
        whitePaw.position.set(0, -0.46, 0.04);
        whitePaw.castShadow = true;

        legPivot.add(upperLeg, lowerWhiteLeg, whitePaw);
        root.add(legPivot);
        legs.push(legPivot);
    }

    root.userData = { bodyPivot, headPivot, tailPivot, legs, walkCycle: 0 };
    return root;
}

function makeBrownShingleRoofTexture() {
    // Warm cedar-brown shingled wagon roof (matching o8qw0 covered wagon stall screenshots!)
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#6e3f1d";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 20) {
        const shift = (y / 20) % 2 === 0 ? 0 : 14;
        for (let x = -16; x < 256; x += 28) {
            ctx.fillStyle = (x + y) % 3 === 0 ? "#885027" : ((x + y) % 2 === 0 ? "#5c3316" : "#774520");
            ctx.fillRect(x + shift + 1, y + 1, 26, 18);
            ctx.strokeStyle = "#3a1e0b";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + shift + 1, y + 1, 26, 18);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildHomeChronicleStallAndNpc3D() {
    // 1:1 Covered Wooden Wagon Market Stall + Crimson Cloth Awning + Bearded Green-Shirt Chronicle Merchant NPC (matching o8qw0 3 screenshots!)
    const root = new THREE.Group();
    root.name = "HomeChronicleWagonStall";

    const weatheredPlankMat = new THREE.MeshStandardMaterial({ map: makeDarkOakPlankTexture("#6b563c", "#3c2e1f"), roughness: 0.82 });
    const carvedTrimMat = new THREE.MeshStandardMaterial({ color: 0x6e2b18, roughness: 0.65 });
    const brownShingleMat = new THREE.MeshStandardMaterial({ map: makeBrownShingleRoofTexture(), roughness: 0.68 });
    const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.55, metalness: 0.45 });
    const wheelWoodMat = new THREE.MeshStandardMaterial({ color: 0x7a6548, roughness: 0.78 });
    const redAwningMat = new THREE.MeshStandardMaterial({ color: 0xa81c1c, roughness: 0.70, side: THREE.DoubleSide });
    const awningTrimMat = new THREE.MeshStandardMaterial({ color: 0x7d6b32, roughness: 0.72 });
    const poleWoodMat = new THREE.MeshStandardMaterial({ color: 0x4e2d16, roughness: 0.75 });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xf59e0b, emissiveIntensity: 0.9 });

    // 1. Covered Wooden Wagon Body (+Z faces forward toward the red awning & merchant!)
    const wagonGroup = new THREE.Group();
    wagonGroup.position.set(0, 0, -0.45);
    root.add(wagonGroup);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 1.48), weatheredPlankMat);
    chassis.position.y = 0.82;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    wagonGroup.add(chassis);

    // Upper Enclosed Wagon Cabin + Counter Opening Facing +Z
    const backCabinWall = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.96, 0.14), weatheredPlankMat);
    backCabinWall.position.set(0, 1.62, -0.64);
    backCabinWall.castShadow = true;
    wagonGroup.add(backCabinWall);

    for (const sx of [-1.08, 1.08]) {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 1.36), weatheredPlankMat);
        sideWall.position.set(sx, 1.62, 0);
        sideWall.castShadow = true;
        // Carved reddish-brown ornamental gable arch beams on sides (from 02_截屏!)
        const archPostF = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.02, 0.16), carvedTrimMat);
        archPostF.position.set(sx, 1.64, 0.64);
        const archPostB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.02, 0.16), carvedTrimMat);
        archPostB.position.set(sx, 1.64, -0.64);
        wagonGroup.add(sideWall, archPostF, archPostB);
    }

    // Counter Ledge + Rolled Daily Chronicle Scrolls on Counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.12, 0.36), carvedTrimMat);
    counter.position.set(0, 1.20, 0.74);
    wagonGroup.add(counter);

    const scrollMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    for (const sx of [-0.55, -0.28, 0.42]) {
        const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), scrollMat);
        sc.rotation.z = Math.PI / 2;
        sc.rotation.y = sx * 0.4;
        sc.position.set(sx, 1.31, 0.72);
        wagonGroup.add(sc);
    }

    // Steep Cedar-Brown Shingled Gable Wagon Roof + Overhanging Ridge Timber Beam!
    const roofSlopeF = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.14, 1.18), brownShingleMat);
    roofSlopeF.position.set(0, 2.38, 0.42);
    roofSlopeF.rotation.x = 0.54;
    roofSlopeF.castShadow = true;
    const roofSlopeB = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.14, 1.18), brownShingleMat);
    roofSlopeB.position.set(0, 2.38, -0.42);
    roofSlopeB.rotation.x = -0.54;
    roofSlopeB.castShadow = true;
    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.20, 0.22), poleWoodMat);
    ridgeBeam.position.set(0, 2.70, 0);
    ridgeBeam.castShadow = true;
    wagonGroup.add(roofSlopeF, roofSlopeB, ridgeBeam);

    // Hanging Warm Cage Lantern on Left Overhang + Twin Pulling Shafts & Wooden Barrels (from 03_截屏!)
    const lanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.30, 8), lanternGlowMat);
    lanternCage.position.set(-1.38, 2.24, 0.0);
    wagonGroup.add(lanternCage);

    for (const sz of [-0.36, 0.36]) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.25, 8), carvedTrimMat);
        shaft.rotation.z = Math.PI / 2 + 0.22;
        shaft.position.set(-1.62, 0.44, sz);
        wagonGroup.add(shaft);
    }
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.74 });
    for (const [bx, bz] of [[-1.85, -0.25], [-2.12, 0.12]]) {
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.46, 12), barrelMat);
        brl.position.set(bx, 0.23, bz);
        brl.castShadow = true;
        wagonGroup.add(brl);
    }

    // 4 Large 8-Spoked Wooden Wagon Wheels with Iron Tires & Hubs!
    for (const wx of [-0.76, 0.76]) {
        for (const wz of [-0.76, 0.76]) {
            const wheel = new THREE.Group();
            wheel.position.set(wx, 0.46, wz);
            const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.052, 10, 22), wheelRimMat);
            const felloe = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.036, 8, 22), wheelWoodMat);
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.15, 14), wheelRimMat);
            hub.rotation.x = Math.PI / 2;
            wheel.add(tire, felloe, hub);
            for (let sp = 0; sp < 8; sp++) {
                const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.74, 8), wheelWoodMat);
                spoke.rotation.z = (sp * Math.PI) / 4;
                wheel.add(spoke);
            }
            wagonGroup.add(wheel);
        }
    }

    // 2. Draped Crimson-Red Cloth Canopy Awning Supported by 2 Front Wooden Poles!
    const awningLeft = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 1.32), redAwningMat);
    awningLeft.position.set(-0.56, 1.88, 0.88);
    awningLeft.rotation.x = 0.14;
    awningLeft.rotation.z = 0.10;
    awningLeft.castShadow = true;

    const awningRight = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 1.32), redAwningMat);
    awningRight.position.set(0.56, 1.88, 0.88);
    awningRight.rotation.x = 0.14;
    awningRight.rotation.z = -0.10;
    awningRight.castShadow = true;

    const valenceTrim = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.10, 0.06), awningTrimMat);
    valenceTrim.position.set(0, 1.76, 1.52);
    wagonGroup.add(awningLeft, awningRight, valenceTrim);

    for (const px of [-1.06, 1.06]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 1.86, 10), poleWoodMat);
        pole.position.set(px, 0.93, 1.50);
        pole.castShadow = true;
        wagonGroup.add(pole);
    }

    // 3. Sculpted Bearded Green-Shirt Human Chronicle Merchant NPC (Bodin <每日记事>)
    const npc = new THREE.Group();
    npc.position.set(0.32, 0, 0.72);
    root.add(npc);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfa984, roughness: 0.52 });
    const merchantFaceMat = new THREE.MeshStandardMaterial({ map: makeHDCharacterFaceTexture("human_merchant"), roughness: 0.48 });
    const merchantHairTex = makeSilkyHairTexture("#4a2c16", "#261509", "#784c2a");
    const hairMat = new THREE.MeshStandardMaterial({ map: merchantHairTex, bumpMap: merchantHairTex, bumpScale: 0.02, roughness: 0.58 });
    const greenSleeveMat = new THREE.MeshStandardMaterial({ color: 0x216e1b, roughness: 0.64 });
    const oliveVestMat = new THREE.MeshStandardMaterial({ color: 0x5c5536, roughness: 0.68 });
    const olivePantsMat = new THREE.MeshStandardMaterial({ color: 0x566b24, roughness: 0.70 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x633b18, roughness: 0.60 });
    const goldBuckleMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.30, metalness: 0.75 });
    const cuffBootMat = new THREE.MeshStandardMaterial({ color: 0x9e9886, roughness: 0.68 });
    const darkShoeMat = new THREE.MeshStandardMaterial({ color: 0x231f1d, roughness: 0.72 });

    const npcBody = new THREE.Group();
    npc.add(npcBody);

    const vestGeo = makeSculptedTorsoGeometry([
        [0.23, 0.58],
        [0.22, 0.72],
        [0.25, 0.92],
        [0.28, 1.10],
        [0.24, 1.24],
        [0.15, 1.30]
    ], 22);
    const vestTorso = new THREE.Mesh(vestGeo, oliveVestMat);
    vestTorso.scale.set(1.12, 1.0, 0.86);
    vestTorso.castShadow = true;
    const collarGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, 0.12, 16), greenSleeveMat);
    collarGreen.position.set(0, 1.28, 0.03);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.252, 0.10, 20), beltMat);
    belt.scale.set(1.14, 1.0, 0.88);
    belt.position.y = 0.62;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.04), goldBuckleMat);
    buckle.position.set(0, 0.62, 0.22);
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), beltMat);
    pouch.scale.set(0.8, 1.1, 0.7);
    pouch.position.set(0.24, 0.56, 0.10);
    npcBody.add(vestTorso, collarGreen, belt, buckle, pouch);

    const npcHead = new THREE.Group();
    npcHead.position.y = 1.49;
    npcBody.add(npcHead);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.188, 28, 24), merchantFaceMat);
    head.rotation.y = -Math.PI / 2;
    head.scale.set(0.94, 1.05, 0.97);
    head.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.070, 10), skinMat);
    nose.rotation.x = Math.PI * 0.44;
    nose.position.set(0, 0.002, 0.186);
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.200, 22, 16, 0, Math.PI * 1.38), hairMat);
    hairBack.rotation.y = Math.PI * 0.81;
    hairBack.position.set(0, 0.025, -0.015);
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.198, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.40), hairMat);
    hairCrown.position.set(0, 0.035, -0.01);
    for (const side of [-1, 1]) {
        const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.095, 8, 10), hairMat);
        bang.position.set(side * 0.082, 0.102, 0.146);
        bang.rotation.z = side * 0.52;
        bang.rotation.x = 0.24;
        const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.060, 8, 10), hairMat);
        stache.rotation.z = Math.PI / 2 + side * 0.22;
        stache.position.set(side * 0.034, -0.048, 0.174);
        npcHead.add(bang, stache);
    }
    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), hairMat);
    goatee.scale.set(1.0, 1.15, 0.78);
    goatee.position.set(0, -0.128, 0.132);
    npcHead.add(head, nose, hairBack, hairCrown, goatee);

    for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(side * 0.36, 1.18, 0);
        const upperSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.20, 10, 14), greenSleeveMat);
        upperSleeve.position.y = -0.13;
        upperSleeve.castShadow = true;
        const puffedCuff = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 12), greenSleeveMat);
        puffedCuff.scale.set(0.96, 1.15, 0.96);
        puffedCuff.position.y = -0.31;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 12), skinMat);
        hand.position.y = -0.44;
        arm.add(upperSleeve, puffedCuff, hand);
        npcBody.add(arm);

        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.20, 10, 14), olivePantsMat);
        thigh.position.set(side * 0.14, 0.44, 0);
        thigh.castShadow = true;
        const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.088, 0.22, 16), cuffBootMat);
        bootCuff.position.set(side * 0.14, 0.20, 0);
        bootCuff.castShadow = true;
        const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.11, 8, 12), darkShoeMat);
        shoe.rotation.x = Math.PI / 2;
        shoe.scale.set(1.0, 1.0, 0.66);
        shoe.position.set(side * 0.14, 0.055, 0.045);
        npc.add(thigh, bootCuff, shoe);
    }

    root.traverse((c) => {
        if (c.isMesh) c.userData.homeAction = "calendar";
    });
    root.userData = { npcBody, npcHead, homeAction: "calendar" };
    return root;
}

/* ================= Main WoW Goldshire Lion's Pride Inn & Hero Home 3D World Controller ================= */

export class CozyForestWorld3D {
    constructor({ container, labelsLayer, portalBtnEl, bridgePortalBtnEl, homeDoorPortalBtnEl, onSelectNpc, onTriggerPortal, onHomeAction, onToggleTigerMount, onFootstep }) {
        this.container = container;
        this.labelsLayer = labelsLayer;
        this.portalBtnEl = portalBtnEl || null;
        this.bridgePortalBtnEl = bridgePortalBtnEl || null;
        this.homeDoorPortalBtnEl = homeDoorPortalBtnEl || null;
        this.onSelectNpc = onSelectNpc;
        this.onTriggerPortal = onTriggerPortal;
        this.onHomeAction = onHomeAction || null;
        this.onToggleTigerMount = onToggleTigerMount || null;
        this.onFootstep = onFootstep || null;
        this._roadSamplePoints = [];
        this._lastStrideHalfIdx = 0;
        this._lastTigerStrideIdx = 0;
        this._wasAirborne = false;

        this.currentSceneName = "yard"; // "yard" (3x 广阔闪金镇 + 繁花道路 + 过桥对岸家园房子与空地) | "cabin" (狮王之傲旅馆大厅) | "home" (我的家室内)
        this.webglReady = false;
        this.clock = new THREE.Clock();

        this.cameraYaw = 0.14;
        this.cameraPitch = 0.24;
        this.cameraDist = 13.6;

        this.heroPos = new THREE.Vector3(1.2, 0, 2.2);
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.heroFacingYaw = -0.18;

        // 60fps Continuous Keyboard Movement & Spacebar Jump Physics
        this.pressedMoveKeys = new Set();
        this.keyVelX = 0;
        this.keyVelZ = 0;
        this.heroJumpY = 0;
        this.heroJumpVel = 0;
        this._portalCooldown = 0;
        this._npcTriggerCooldown = 0;

        // 1000-Gold Armored Saber-Tooth Tiger Virtual Mount states
        this.ownsTigerMount = false;
        this.isHeroMountedOnTiger = false;
        this.yardTigerProp = null;
        this.yardTigerLabelEl = null;
        this.riderTigerMount = null;
        this.bridgeWalkMeshes = [];
        this.southWalkFloor = null;

        // Indoor 360° wall cutaway materials
        this.cabinWallFaders = [];
        this.homeWallFaders = [];

        // Lush roadside flora instanced meshes
        this.grassInstancedMesh = null;
        this.flowerStemInstancedMesh = null;
        this.flowerBloomInstancedMesh = null;

        // Home relaxation & cat petting states
        this.isHeroLyingOnChair = false;
        this._heroPetArmTimer = 0;
        this._catPetAnimTimer = 0;
        this._catPetIsRare = false;
        this._catSpeechHideTimer = 0;
        this.homeInteractables = new Map();
        this.catHeartPuffs = [];
        this.homeFireFlames = [];

        this.npcEntries = new Map();
        this.koiFish = [];
        this.arcaneMotes = [];
        this.smokePuffs = [];
        this.fireFlames = [];
        this.innSignBoard = null;
        this.clickRing = null;

        this._initEngine();
    }

    _initEngine() {
        const W = Math.max(320, this.container.clientWidth || 960);
        const H = Math.max(300, this.container.clientHeight || 500);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x82b4e6);
        this.scene.fog = new THREE.FogExp2(0x9ec4e2, 0.0052);

        this.camera = new THREE.PerspectiveCamera(40, W / H, 0.45, 290);

        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
            const gl = this.renderer.getContext();
            const dbg = gl && gl.getExtension ? gl.getExtension("WEBGL_debug_renderer_info") : null;
            const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
            this.isSoftwareWebGL = /SwiftShader|llvmpipe|Software/i.test(gpuName);

            this.renderer.setSize(W, H);
            this.renderer.setPixelRatio(this.isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2.5));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = this.isSoftwareWebGL ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.05;
            this.renderer.domElement.className = "world3d-webgl-canvas";
            this.container.prepend(this.renderer.domElement);
            this.webglReady = true;
        } catch (err) {
            this.webglReady = false;
            return;
        }

        this._setupStudioEnvironmentMap();
        this._setupLights();
        this._buildGoldshireExterior();
        this._buildLionsPrideInnInterior();
        this._buildElfHeroHomeInterior();
        this._buildCharacters();
        this._buildClickIndicator();
        this._applyMaxAnisotropy();
        this._bindInteractions();

        this.setScene("yard");
        this._animate();
    }

    _setupStudioEnvironmentMap() {
        // Procedural Sky-and-Sun PBR Reflection Environment Map so metallic armor, gold trim, shields & blades gleam crisply instead of reflecting black!
        try {
            const pmrem = new THREE.PMREMGenerator(this.renderer);
            const envScene = new THREE.Scene();
            const skyMesh = new THREE.Mesh(
                new THREE.SphereGeometry(40, 24, 16),
                new THREE.MeshBasicMaterial({ map: makeElwynnSkyDomeTexture(), side: THREE.BackSide })
            );
            const sunCard = new THREE.Mesh(
                new THREE.SphereGeometry(5, 12, 12),
                new THREE.MeshBasicMaterial({ color: 0xfffbeb })
            );
            sunCard.position.set(-16, 22, 16);
            const fillCard = new THREE.Mesh(
                new THREE.SphereGeometry(6, 12, 12),
                new THREE.MeshBasicMaterial({ color: 0x93c5fd })
            );
            fillCard.position.set(18, 12, 14);
            envScene.add(skyMesh, sunCard, fillCard);
            const envRT = pmrem.fromScene(envScene, 0.03);
            this.scene.environment = envRT.texture;
            if ("environmentIntensity" in this.scene) {
                this.scene.environmentIntensity = 0.50;
            }
            pmrem.dispose();
        } catch (_) {}
    }

    _applyMaxAnisotropy() {
        if (!this.renderer || !this.scene) return;
        const maxAniso = this.isSoftwareWebGL ? 2 : Math.min(16, this.renderer.capabilities.getMaxAnisotropy() || 4);
        this.scene.traverse((obj) => {
            if (!obj.isMesh || !obj.material) return;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
                for (const key of ["map", "bumpMap"]) {
                    if (m[key] && m[key].anisotropy !== maxAniso) {
                        m[key].anisotropy = maxAniso;
                        m[key].needsUpdate = true;
                    }
                }
            }
        });
    }

    _setupLights() {
        this.hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x3f6a30, 1.12);
        this.hemiLight.position.set(0, 28, 0);
        this.scene.add(this.hemiLight);

        // High-DPI Hero-Tracking Golden Sun Shadow Frustum (±16m tight frustum = 4.5x sharper character & armor shadows!)
        this.sunLight = new THREE.DirectionalLight(0xffe6b3, 1.92);
        this.sunLight.position.set(-16, 28, 18);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 85;
        const d = 16.5;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.00035;
        this.scene.add(this.sunLight);

        // Crisp Character Facial & Armor Key-Fill Follow Light
        this.heroKeyLight = new THREE.PointLight(0xfff5e0, 0.42, 10.5, 1.4);
        this.heroKeyLight.position.set(1.2, 2.4, 4.6);
        this.scene.add(this.heroKeyLight);

        // Warm Goldshire Tavern Porch Lantern Light (at 3x separated Inn location)
        this.lanternLight = new THREE.PointLight(0xffa133, 2.0, 11.0, 1.5);
        this.lanternLight.position.set(-14.6, 1.9, -9.1);
        this.scene.add(this.lanternLight);

        // Indoor Tavern / Manor Roaring Hearth Light
        this.fireplaceLight = new THREE.PointLight(0xff7b1c, 0, 12, 1.4);
        this.fireplaceLight.position.set(-3.5, 1.3, -1.2);
        this.scene.add(this.fireplaceLight);
    }

    /* ================= 1. 3x Expanded High-Detail Goldshire Exterior, Winding Roads & Lush Flora ("yard") ================= */

    _buildDetailedWindow(width, height, frameMat, glassMat, flowerColors = [0xfb7185, 0xfacc15, 0xc084fc]) {
        const win = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.16), frameMat);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, height - 0.16, 0.175), glassMat);
        const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.12, 0.19), frameMat);
        const mullionH = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.055, 0.19), frameMat);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.09, 0.28), frameMat);
        sill.position.set(0, -height * 0.5 - 0.03, 0.06);
        win.add(frame, glass, mullionV, mullionH, sill);

        // Carved wooden side shutters & blooming window flower-box
        for (const side of [-1, 1]) {
            const shutter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, height * 0.92, 0.06), frameMat);
            shutter.position.set(side * (width * 0.5 + width * 0.19), 0, 0.07);
            shutter.rotation.y = -side * 0.22;
            win.add(shutter);
        }
        if (flowerColors && flowerColors.length > 0) {
            const planter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.16, 0.24), frameMat);
            planter.position.set(0, -height * 0.5 - 0.10, 0.14);
            const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f732b, roughness: 0.85 });
            win.add(planter);
            for (let i = -2; i <= 2; i++) {
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), foliageMat);
                leaf.position.set(i * (width * 0.17), -height * 0.5 + 0.01, 0.16);
                const bloom = new THREE.Mesh(
                    new THREE.SphereGeometry(0.052, 8, 8),
                    new THREE.MeshBasicMaterial({ color: flowerColors[(i + 2) % flowerColors.length] })
                );
                bloom.position.set(leaf.position.x, leaf.position.y + 0.07, 0.18);
                win.add(leaf, bloom);
            }
        }
        return win;
    }

    _buildDetailedOakTree(tx, tz, scale = 1.0, trunkMat, leafMats) {
        // Sculpted Gnarled Elwynn Broadleaf Oak: Deep Bark Texture, 5 Root Buttresses, Forked Boughs, 11 Layered Foliage Clusters & Forest-Floor Mushrooms!
        const oak = new THREE.Group();
        oak.position.set(tx, 0, tz);
        oak.scale.setScalar(scale);

        const trunkGeo = makeSculptedTorsoGeometry([
            [0.68, 0.0],
            [0.46, 0.48],
            [0.35, 1.30],
            [0.29, 2.20],
            [0.21, 2.95]
        ], 16);
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        oak.add(trunk);

        for (let r = 0; r < 5; r++) {
            const ang = (r * Math.PI * 2) / 5 + 0.28;
            const rootButtress = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.92, 8), trunkMat);
            rootButtress.position.set(Math.cos(ang) * 0.44, 0.28, Math.sin(ang) * 0.44);
            rootButtress.rotation.z = -Math.cos(ang) * 0.62;
            rootButtress.rotation.x = Math.sin(ang) * 0.62;
            oak.add(rootButtress);
        }

        const boughs = [
            [0.54, 2.50, 0.22, -0.60, 0.24, 1.45],
            [-0.50, 2.42, -0.26, 0.58, -0.26, 1.40],
            [0.14, 2.60, -0.54, 0.16, -0.58, 1.35],
            [-0.18, 2.52, 0.50, -0.18, 0.54, 1.30],
            [0.32, 3.05, -0.22, -0.35, -0.28, 1.05]
        ];
        for (const [bx, by, bz, rz, rx, blen] of boughs) {
            const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.17, blen, 10), trunkMat);
            bough.position.set(bx, by, bz);
            bough.rotation.z = rz;
            bough.rotation.x = rx;
            bough.castShadow = true;
            oak.add(bough);
        }

        const clusters = [
            [0, 3.78, 0, 1.32],
            [1.04, 3.18, 0.40, 1.04],
            [-1.02, 3.12, -0.38, 1.02],
            [0.34, 3.24, -1.00, 0.98],
            [-0.38, 3.20, 0.96, 0.96],
            [0.72, 3.92, -0.45, 0.88],
            [-0.68, 3.86, 0.38, 0.86],
            [0.08, 4.38, 0.08, 0.84],
            [-0.65, 3.35, 0.68, 0.78],
            [0.74, 3.38, 0.64, 0.76],
            [-0.55, 3.40, -0.72, 0.76]
        ];
        clusters.forEach(([cx, cy, cz, cr], idx) => {
            const fol = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 2), leafMats[idx % leafMats.length]);
            fol.scale.set(1.14, 0.82, 1.08);
            fol.position.set(cx, cy, cz);
            fol.castShadow = true;
            oak.add(fol);
        });

        // Little woodland red-cap mushrooms nestled at the oak's mossy roots
        const stemM = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
        const capM = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
        for (const [mx, mz, msc] of [[0.62, 0.36, 1.0], [0.74, 0.22, 0.72], [-0.58, -0.42, 0.85]]) {
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * msc, 0.032 * msc, 0.12 * msc, 8), stemM);
            st.position.set(mx, 0.06 * msc, mz);
            const cp = new THREE.Mesh(new THREE.SphereGeometry(0.078 * msc, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), capM);
            cp.position.set(mx, 0.11 * msc, mz);
            oak.add(st, cp);
        }
        return oak;
    }

    _buildGoldshireExterior() {
        this.yardGroup = new THREE.Group();
        this.scene.add(this.yardGroup);

        const grassTex = makeElwynnGrassTexture();
        const cobbleTex = makeCobblestoneTexture();
        const plasterTex = makeHalfTimberPlasterTexture();
        const blueRoofTex = makeBlueSlateRoofTexture();
        const redBrickTex = makeRedBrickTexture();
        const dirtTex = makeGoldshireDirtTexture();
        const barkTex = makeOakBarkTexture();
        this.waterTex = makeWaterShimmerTexture();

        const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 });
        const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex, bumpMap: cobbleTex, bumpScale: 0.04, roughness: 0.84 });
        const halfTimberMat = new THREE.MeshStandardMaterial({ map: plasterTex, bumpMap: plasterTex, bumpScale: 0.03, roughness: 0.78 });
        const blueRoofMat = new THREE.MeshStandardMaterial({ map: blueRoofTex, bumpMap: blueRoofTex, bumpScale: 0.035, roughness: 0.58 });
        const redBrickMat = new THREE.MeshStandardMaterial({ map: redBrickTex, bumpMap: redBrickTex, bumpScale: 0.04, roughness: 0.82 });
        const dirtRoadMat = new THREE.MeshStandardMaterial({ map: dirtTex, bumpMap: dirtTex, bumpScale: 0.025, roughness: 0.90 });
        const oakBarkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 0.055, roughness: 0.86 });
        const darkBeamMat = new THREE.MeshStandardMaterial({ color: 0x3f2613, roughness: 0.80 });
        const tanTimberMat = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.76 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.28, metalness: 0.80 });
        const glowingWindowMat = new THREE.MeshStandardMaterial({ color: 0xffdf7a, emissive: 0xf59e0b, emissiveIntensity: 0.88, roughness: 0.18 });
        this._oakBarkMat = oakBarkMat;

        // 0. Painted 3D Elwynn Atmospheric Sky Dome + Radiant Golden Sun Disc & Halo!
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(235, 32, 20),
            new THREE.MeshBasicMaterial({ map: makeElwynnSkyDomeTexture(), side: THREE.BackSide, fog: false })
        );
        this.yardGroup.add(skyDome);

        const sunDisc = new THREE.Mesh(
            new THREE.SphereGeometry(7.2, 20, 16),
            new THREE.MeshBasicMaterial({ color: 0xfff7cc, fog: false })
        );
        sunDisc.position.set(-88, 92, -125);
        const sunHalo = new THREE.Mesh(
            new THREE.SphereGeometry(13.5, 20, 16),
            new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.26, fog: false })
        );
        sunHalo.position.copy(sunDisc.position);
        this.yardGroup.add(sunDisc, sunHalo);

        // 1. 3x Expanded Elwynn Forest Terrain (260 x 244 total world footprint!) + Crystalbrook River at z = 11.7
        const northLawn = new THREE.Mesh(new THREE.BoxGeometry(260, 0.8, 120.0), grassMat);
        northLawn.position.set(0, -0.4, -50.15);
        northLawn.receiveShadow = true;
        this.yardGroup.add(northLawn);
        this.yardWalkFloor = northLawn;

        const southBank = new THREE.Mesh(new THREE.BoxGeometry(260, 0.8, 120.0), grassMat);
        southBank.position.set(0, -0.4, 73.55);
        southBank.receiveShadow = true;
        this.yardGroup.add(southBank);
        this.southWalkFloor = southBank;

        // 360° Horizon Ring of Rolling Green Foothills + Towering Misty Snow-Capped Stormwind/Redridge Mountain Peaks!
        const hillMatNear = new THREE.MeshStandardMaterial({ color: 0x3b6b29, roughness: 0.95 });
        const hillMatFar = new THREE.MeshStandardMaterial({ color: 0x2f5a27, roughness: 0.96 });
        const horizonHills = [
            [-48, -5.5, -68, 26, hillMatNear], [-12, -6.2, -74, 30, hillMatFar], [28, -5.8, -70, 27, hillMatNear], [64, -5.2, -62, 24, hillMatFar],
            [-78, -5.5, -24, 25, hillMatFar], [-82, -5.8, 18, 27, hillMatNear], [-66, -5.6, 58, 25, hillMatFar],
            [80, -5.5, -20, 26, hillMatNear], [84, -6.0, 22, 28, hillMatFar], [68, -5.6, 62, 25, hillMatNear],
            [-32, -6.0, 82, 28, hillMatNear], [10, -6.4, 86, 31, hillMatFar], [46, -5.8, 78, 26, hillMatNear]
        ];
        for (const [hx, hy, hz, hr, hMat] of horizonHills) {
            const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 24, 16), hMat);
            hill.scale.set(1.65, 0.34, 1.05);
            hill.position.set(hx, hy - 1.4, hz);
            this.yardGroup.add(hill);
        }

        const alpineTex = makeAlpineMountainTexture();
        const mtnAlpineMat = new THREE.MeshStandardMaterial({
            map: alpineTex,
            bumpMap: alpineTex,
            bumpScale: 0.25,
            roughness: 0.82
        });
        const alpinePeaks = [
            [-75, -112, 36, 44], [-28, -118, 42, 54], [22, -115, 38, 48], [72, -108, 34, 42],
            [-116, -45, 34, 40], [116, -38, 36, 44], [-65, 118, 38, 46], [12, 124, 42, 50], [68, 116, 36, 42]
        ];
        alpinePeaks.forEach(([mx, mz, mr, mh], pIdx) => {
            const mtnGeo = new THREE.ConeGeometry(mr, mh, 14, 6);
            const posAttr = mtnGeo.attributes.position;
            for (let vi = 0; vi < posAttr.count; vi++) {
                const vx = posAttr.getX(vi);
                const vy = posAttr.getY(vi);
                const vz = posAttr.getZ(vi);
                const hFrac = (vy + mh * 0.5) / mh;
                if (hFrac > 0.05 && hFrac < 0.96) {
                    const ang = Math.atan2(vz, vx);
                    const crag = 1.0 + 0.14 * Math.sin(ang * 5 + pIdx * 1.7) + 0.08 * Math.cos(hFrac * 11 + ang * 3);
                    posAttr.setX(vi, vx * crag);
                    posAttr.setZ(vi, vz * crag);
                }
            }
            mtnGeo.computeVertexNormals();
            const peak = new THREE.Mesh(mtnGeo, mtnAlpineMat);
            peak.position.set(mx, mh * 0.44, mz);
            peak.rotation.y = pIdx * 0.72;
            this.yardGroup.add(peak);

            // Secondary flanking sub-peak ridge so each mountain has an authentic Warcraft multi-peak silhouette!
            const subGeo = new THREE.ConeGeometry(mr * 0.62, mh * 0.68, 10, 4);
            const subPeak = new THREE.Mesh(subGeo, mtnAlpineMat);
            subPeak.position.set(mx + (pIdx % 2 === 0 ? 15 : -15), mh * 0.28, mz + 6);
            subPeak.rotation.y = pIdx * 1.1;
            this.yardGroup.add(subPeak);
        });

        // 360° Distant Elwynn Pine & Broadleaf Forest Treeline Ring (eliminates any flat green horizon edge behind town!)
        const pineLeafTex = makeLeafCanopyTexture("#245929", "#3f7d38", "#143519");
        const distantPineMat = new THREE.MeshStandardMaterial({ map: pineLeafTex, roughness: 0.88 });
        const distantTrunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2412, roughness: 0.92 });
        for (let ti = 0; ti < 52; ti++) {
            const ang = (ti / 52) * Math.PI * 2;
            const distR = 54 + (ti % 4) * 5.5;
            const tx = Math.cos(ang) * distR;
            const tz = Math.sin(ang) * distR;
            if (Math.abs(tz - 11.7) < 5.5) continue; // Keep Crystalbrook River channel clear
            const sc = 1.15 + (ti % 3) * 0.28;
            const pine = new THREE.Group();
            pine.position.set(tx, 0, tz);
            const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 2.2 * sc, 7), distantTrunkMat);
            tr.position.y = 1.1 * sc;
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.95 * sc, 3.6 * sc, 9), distantPineMat);
            c1.position.y = 3.1 * sc;
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.45 * sc, 3.0 * sc, 9), distantPineMat);
            c2.position.y = 4.9 * sc;
            pine.add(tr, c1, c2);
            this.yardGroup.add(pine);
        }

        // Crystalbrook River Channel + Scrolling Shimmer Water + Floating Lotus Water-Lilies + Swimming Koi + Rotating Timber Waterwheel!
        const creekBed = new THREE.Mesh(
            new THREE.BoxGeometry(260, 0.5, 4.0),
            new THREE.MeshStandardMaterial({ color: 0x244242, roughness: 0.92 })
        );
        creekBed.position.set(0, -0.62, 11.7);
        this.yardGroup.add(creekBed);

        this.waterMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(260, 3.55, 96, 8),
            new THREE.MeshStandardMaterial({
                map: this.waterTex,
                color: 0x4cc3f0,
                transparent: true,
                opacity: 0.84,
                roughness: 0.10,
                metalness: 0.28
            })
        );
        this.waterMesh.rotation.x = -Math.PI / 2;
        this.waterMesh.position.set(0, -0.13, 11.7);
        this.yardGroup.add(this.waterMesh);

        // Blooming 3D Water-Lilies & Swimming Golden/Crimson Koi Fish in Crystalbrook
        const lilyPadMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.55 });
        const lotusPinkMat = new THREE.MeshBasicMaterial({ color: 0xf9a8d4 });
        const lotusWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
        const lilySpots = [
            [-11.5, 11.1], [-10.8, 12.2], [-4.6, 10.9], [-3.9, 12.3], [5.4, 11.0],
            [6.2, 12.4], [11.4, 11.2], [12.3, 12.1], [17.8, 11.4], [-17.5, 11.9]
        ];
        lilySpots.forEach(([lx, lz], idx) => {
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 14, 1, false, 0, Math.PI * 1.82), lilyPadMat);
            pad.position.set(lx, -0.10, lz);
            pad.rotation.y = idx * 1.1;
            this.yardGroup.add(pad);
            if (idx % 2 === 0) {
                const lotus = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 1), idx % 4 === 0 ? lotusPinkMat : lotusWhiteMat);
                lotus.scale.set(1.2, 0.68, 1.2);
                lotus.position.set(lx, -0.04, lz);
                this.yardGroup.add(lotus);
            }
        });

        this.koiFish = [];
        const koiOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        const koiGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        for (let k = 0; k < 8; k++) {
            const fish = new THREE.Group();
            const fMat = k % 2 === 0 ? koiOrangeMat : koiGoldMat;
            const fBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.20, 6, 10), fMat);
            fBody.rotation.z = Math.PI / 2;
            const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 4), lotusWhiteMat);
            fTail.rotation.z = -Math.PI / 2;
            fTail.scale.set(1, 1, 0.35);
            fTail.position.x = -0.17;
            fish.add(fBody, fTail);
            const centerX = -14 + k * 4.2;
            fish.position.set(centerX, -0.22, 11.7);
            this.yardGroup.add(fish);
            this.koiFish.push({ group: fish, centerX, radiusX: 1.4 + (k % 3) * 0.5, speed: 0.65 + (k % 4) * 0.18, phase: k * 1.3 });
        }

        // Rotating 3D Wooden Watermill Wheel & Stone Mill Pier on Crystalbrook North Bank (x = -7.8, z = 10.15)
        const millPier = new THREE.Group();
        millPier.position.set(-7.8, 0, 10.05);
        const pierStone = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 1.15), cobbleMat);
        pierStone.position.set(0, 0.45, -0.45);
        pierStone.castShadow = true;
        const axlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45, 12), darkBeamMat);
        axlePost.rotation.x = Math.PI / 2;
        axlePost.position.set(0, 0.85, 0.18);
        millPier.add(pierStone, axlePost);

        this.waterWheelMesh = new THREE.Group();
        this.waterWheelMesh.position.set(0, 0.85, 0.68);
        for (const wz of [-0.18, 0.18]) {
            const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.065, 10, 24), darkBeamMat);
            rim.position.z = wz;
            this.waterWheelMesh.add(rim);
        }
        for (let p = 0; p < 10; p++) {
            const ang = (p / 10) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.32, 0.07), tanTimberMat);
            spoke.rotation.z = ang;
            const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.42), tanTimberMat);
            paddle.position.set(Math.cos(ang) * 1.18, Math.sin(ang) * 1.18, 0);
            paddle.rotation.z = ang;
            this.waterWheelMesh.add(spoke, paddle);
        }
        millPier.add(this.waterWheelMesh);
        this.yardGroup.add(millPier);

        // Riverbank Mossy Boulders & Cattail Reeds along Crystalbrook
        const reedStemMat = new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.85 });
        const reedHeadMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.88 });
        for (let x = -46.0; x <= 46.0; x += 1.55) {
            for (const bz of [9.95, 13.45]) {
                if (Math.abs(x - 2.0) < 1.85) continue;
                const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), cobbleMat);
                boulder.scale.set(1.35, 0.68, 1.05);
                boulder.position.set(x + Math.sin(x * 1.7) * 0.25, -0.02, bz);
                boulder.receiveShadow = true;
                this.yardGroup.add(boulder);

                if (Math.abs(Math.sin(x * 2.3)) > 0.52) {
                    for (let r = -1; r <= 1; r++) {
                        const rx = x + r * 0.14;
                        const rz = bz + (bz < 11.7 ? -0.18 : 0.18);
                        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.82, 6), reedStemMat);
                        stem.position.set(rx, 0.36, rz);
                        stem.rotation.z = r * 0.11;
                        const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 6, 8), reedHeadMat);
                        head.position.set(rx + r * 0.04, 0.72, rz);
                        head.rotation.z = r * 0.11;
                        this.yardGroup.add(stem, head);
                    }
                }
            }
        }

        // Sculpted Arched Stone-Masonry & Oak Bridge over Crystalbrook (at x = 2.0, z = 11.7)
        this.bridgeWalkMeshes = [];
        const bridge = new THREE.Group();
        bridge.position.set(2.0, 0.02, 11.7);
        for (let i = -6; i <= 6; i++) {
            const archY = Math.cos((i / 6.5) * (Math.PI / 2)) * 0.34;
            const plank = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 0.29), darkBeamMat);
            plank.position.set(0, archY, i * 0.31);
            plank.castShadow = true;
            plank.receiveShadow = true;
            bridge.add(plank);
            this.bridgeWalkMeshes.push(plank);
        }
        for (const side of [-1.16, 1.16]) {
            for (const pz of [-1.88, 0, 1.88]) {
                const baseY = pz === 0 ? 0.34 : 0.04;
                const stonePost = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.76, 0.30), cobbleMat);
                stonePost.position.set(side, baseY + 0.34, pz);
                stonePost.castShadow = true;
                const postCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 4), blueRoofMat);
                postCap.rotation.y = Math.PI / 4;
                postCap.position.set(side, baseY + 0.80, pz);
                bridge.add(stonePost, postCap);

                if (pz !== 0) {
                    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), glowingWindowMat);
                    orb.position.set(side, baseY + 0.96, pz);
                    bridge.add(orb);
                }
            }
            for (const [rz, rotX] of [[-0.94, -0.18], [0.94, 0.18]]) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 1.92), tanTimberMat);
                rail.position.set(side, 0.76, rz);
                rail.rotation.x = rotX;
                bridge.add(rail);
            }
        }
        this.yardGroup.add(bridge);

        // 2. Build Continuous Winding Cobblestone-Edged Sandy Roads + Lush Roadside Wildflowers & Grass!
        this._buildWindingRoadsAndLushFlora({ dirtRoadMat, cobbleMat, tanTimberMat, glowingWindowMat });

        // 3. Central Goldshire Crossroads Plaza: Sculpted Stone Well & Multi-Arm Directional Signpost!
        this._buildGoldshireCrossroadsWellAndSign({ cobbleMat, blueRoofMat, darkBeamMat, tanTimberMat, goldMat });

        // 4. South-Bank Hero's Homestead Cottage (Separated 3x across the river & meadow at x = -11.2, z = 22.8!)
        this._buildSouthBankHomestead({ cobbleMat, halfTimberMat, blueRoofMat, darkBeamMat, goldMat, glowingWindowMat });

        /* ====== 5. HIGH-DETAIL LION'S PRIDE INN (3x Separated at x = -13.5, z = -11.5!) ====== */
        const inn = new THREE.Group();
        inn.position.set(-13.5, 0, -11.5);

        // A. Left Long Horizontal Tavern Wing
        const leftFound = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.46, 2.98), cobbleMat);
        leftFound.position.set(-1.35, 0.23, -0.15);
        leftFound.receiveShadow = true;
        const leftWall1 = new THREE.Mesh(new THREE.BoxGeometry(3.28, 1.58, 2.78), halfTimberMat);
        leftWall1.position.set(-1.35, 1.20, -0.15);
        leftWall1.castShadow = true;
        const leftWall2 = new THREE.Mesh(new THREE.BoxGeometry(3.44, 1.34, 2.96), halfTimberMat);
        leftWall2.position.set(-1.35, 2.63, -0.15);
        leftWall2.castShadow = true;
        const leftBeam = new THREE.Mesh(new THREE.BoxGeometry(3.54, 0.18, 3.08), darkBeamMat);
        leftBeam.position.set(-1.35, 1.96, -0.15);
        inn.add(leftFound, leftWall1, leftWall2, leftBeam);

        const leftFrontWin = this._buildDetailedWindow(0.88, 0.72, darkBeamMat, glowingWindowMat);
        leftFrontWin.position.set(-1.15, 1.25, 1.28);
        const leftBackWin = this._buildDetailedWindow(0.92, 0.72, darkBeamMat, glowingWindowMat);
        leftBackWin.rotation.y = Math.PI;
        leftBackWin.position.set(-1.35, 1.25, -1.58);
        const leftSideWin = this._buildDetailedWindow(0.86, 0.70, darkBeamMat, glowingWindowMat);
        leftSideWin.rotation.y = -Math.PI / 2;
        leftSideWin.position.set(-3.02, 1.25, -0.15);
        inn.add(leftFrontWin, leftBackWin, leftSideWin);

        const leftRoof = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.86, 3.68, 3), blueRoofMat);
        leftRoof.rotation.z = Math.PI / 2;
        leftRoof.rotation.x = Math.PI / 6;
        leftRoof.scale.set(1.0, 1.0, 1.12);
        leftRoof.position.set(-1.35, 3.86, -0.15);
        leftRoof.castShadow = true;
        inn.add(leftRoof);

        // Tall Red-Brick Chimney on Front-Left of Lion's Pride Inn
        const brickChimneyBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.65, 0.88), redBrickMat);
        brickChimneyBase.position.set(-2.05, 1.82, 1.25);
        brickChimneyBase.castShadow = true;
        const brickChimneyTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.95, 0.74), redBrickMat);
        brickChimneyTop.position.set(-2.05, 4.55, 1.10);
        brickChimneyTop.castShadow = true;
        const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.16, 0.88), cobbleMat);
        chimneyCap.position.set(-2.05, 5.56, 1.10);
        inn.add(brickChimneyBase, brickChimneyTop, chimneyCap);

        for (const dx of [-1.25, -0.35]) {
            const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.72), halfTimberMat);
            dBox.position.set(dx, 3.92, 0.92);
            const dRoof = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.48, 4), blueRoofMat);
            dRoof.rotation.y = Math.PI / 4;
            dRoof.position.set(dx, 4.46, 0.94);
            const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.08), glowingWindowMat);
            dWin.position.set(dx, 3.90, 1.29);
            inn.add(dBox, dRoof, dWin);
        }

        // B. Right Projecting Front Gable Wing
        const rightWingX = 1.05;
        const rightFound = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.46, 3.46), cobbleMat);
        rightFound.position.set(rightWingX, 0.23, 0.18);
        rightFound.receiveShadow = true;
        const rightWall1 = new THREE.Mesh(new THREE.BoxGeometry(2.80, 1.64, 3.26), halfTimberMat);
        rightWall1.position.set(rightWingX, 1.25, 0.18);
        rightWall1.castShadow = true;
        const rightWall2 = new THREE.Mesh(new THREE.BoxGeometry(2.98, 1.48, 3.44), halfTimberMat);
        rightWall2.position.set(rightWingX, 2.78, 0.18);
        rightWall2.castShadow = true;
        const rightMidBeam = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.22, 3.56), darkBeamMat);
        rightMidBeam.position.set(rightWingX, 2.04, 0.18);
        inn.add(rightFound, rightWall1, rightWall2, rightMidBeam);

        for (const bx of [-2.88, -0.18, 2.42]) {
            const buttress = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.35, 8), tanTimberMat);
            buttress.position.set(bx, 1.68, 1.75);
            buttress.castShadow = true;
            inn.add(buttress);
        }

        const rightGableWall = new THREE.Mesh(new THREE.ConeGeometry(2.12, 1.55, 4), halfTimberMat);
        rightGableWall.rotation.y = Math.PI / 4;
        rightGableWall.scale.set(0.98, 1.0, 1.12);
        rightGableWall.position.set(rightWingX, 4.25, 0.18);
        const rightGableRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 3.78), blueRoofMat);
        rightGableRoofL.position.set(rightWingX - 0.80, 4.22, 0.20);
        rightGableRoofL.rotation.z = 0.64;
        rightGableRoofL.castShadow = true;
        const rightGableRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 3.78), blueRoofMat);
        rightGableRoofR.position.set(rightWingX + 0.80, 4.22, 0.20);
        rightGableRoofR.rotation.z = -0.64;
        rightGableRoofR.castShadow = true;
        const apexRidgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 4.15), tanTimberMat);
        apexRidgeBeam.position.set(rightWingX, 4.82, 0.28);
        apexRidgeBeam.castShadow = true;
        inn.add(rightGableWall, rightGableRoofL, rightGableRoofR, apexRidgeBeam);

        const archFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 0.16), darkBeamMat);
        archFrame.position.set(rightWingX, 2.76, 1.88);
        const archTopFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 20), darkBeamMat);
        archTopFrame.rotation.x = Math.PI / 2;
        archTopFrame.position.set(rightWingX, 3.22, 1.88);
        const archGlass = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.86, 0.18), glowingWindowMat);
        archGlass.position.set(rightWingX, 2.76, 1.89);
        const archTopGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.18, 20), glowingWindowMat);
        archTopGlass.rotation.x = Math.PI / 2;
        archTopGlass.position.set(rightWingX, 3.20, 1.89);

        const atticFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.16), darkBeamMat);
        atticFrame.position.set(rightWingX, 4.02, 1.86);
        const atticGlass = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.30, 0.18), glowingWindowMat);
        atticGlass.position.set(rightWingX, 4.02, 1.87);

        const groundBayWin = this._buildDetailedWindow(1.36, 0.82, darkBeamMat, glowingWindowMat);
        groundBayWin.position.set(rightWingX, 1.16, 1.83);
        const eastSideWin = this._buildDetailedWindow(1.10, 0.78, darkBeamMat, glowingWindowMat);
        eastSideWin.rotation.y = Math.PI / 2;
        eastSideWin.position.set(rightWingX + 1.44, 1.24, 0.18);
        inn.add(archFrame, archTopFrame, archGlass, archTopGlass, atticFrame, atticGlass, groundBayWin, eastSideWin);

        // Wooden Hitching Rail & Detailed 3D Chestnut Horse with Saddle & Bridle
        const hitchRail = new THREE.Group();
        hitchRail.position.set(rightWingX + 0.25, 0, 2.55);
        for (const hx of [-0.68, 0.68]) {
            const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 10), tanTimberMat);
            hp.position.set(hx, 0.41, 0);
            hitchRail.add(hp);
        }
        const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.52, 10), tanTimberMat);
        hBar.rotation.z = Math.PI / 2;
        hBar.position.y = 0.70;
        hitchRail.add(hBar);

        const horseMat = new THREE.MeshStandardMaterial({ color: 0x7c4520, roughness: 0.66 });
        const maneMat = new THREE.MeshStandardMaterial({ color: 0xf3d9a4, roughness: 0.76 });
        const horse = new THREE.Group();
        horse.position.set(rightWingX + 0.72, 0, 2.95);
        horse.rotation.y = -0.35;
        const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.58, 10, 16), horseMat);
        hBody.rotation.x = Math.PI / 2;
        hBody.position.y = 0.80;
        hBody.castShadow = true;
        const hSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.44), darkBeamMat);
        hSaddle.position.set(0, 0.98, -0.02);
        const hNeck = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.34, 8, 12), horseMat);
        hNeck.position.set(0, 1.08, -0.34);
        hNeck.rotation.x = -0.52;
        const hHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.24, 8, 12), horseMat);
        hHead.position.set(0, 1.22, -0.54);
        hHead.rotation.x = 0.95;
        const hMane = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 6, 10), maneMat);
        hMane.position.set(0, 1.16, -0.26);
        hMane.rotation.x = -0.52;
        const hTail = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.52, 10), maneMat);
        hTail.position.set(0, 0.70, 0.48);
        hTail.rotation.x = -0.28;
        horse.add(hBody, hSaddle, hNeck, hHead, hMane, hTail);
        for (const lx of [-0.14, 0.14]) {
            for (const lz of [-0.25, 0.25]) {
                const hLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.70, 10), horseMat);
                hLeg.position.set(lx, 0.35, lz);
                const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.050, 0.08, 10), darkBeamMat);
                hoof.position.set(lx, 0.04, lz);
                horse.add(hLeg, hoof);
            }
        }
        inn.add(hitchRail, horse);

        // C. Covered Entrance Porch (local x = -0.52, z = 1.85 -> world (-14.02, 0, -9.65))
        const porchX = -0.52;
        const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.20, 1.32), cobbleMat);
        porchStep.position.set(porchX, 0.10, 1.85);
        porchStep.receiveShadow = true;
        porchStep.userData = { isPortal: "cabin" };

        const porchRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.12, 1.36), blueRoofMat);
        porchRoofL.position.set(porchX - 0.44, 1.98, 1.92);
        porchRoofL.rotation.z = 0.48;
        porchRoofL.castShadow = true;
        const porchRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.12, 1.36), blueRoofMat);
        porchRoofR.position.set(porchX + 0.44, 1.98, 1.92);
        porchRoofR.rotation.z = -0.48;
        porchRoofR.castShadow = true;

        for (const px of [porchX - 0.74, porchX + 0.74]) {
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.74, 12), tanTimberMat);
            pillar.position.set(px, 0.96, 2.38);
            pillar.castShadow = true;
            inn.add(pillar);
        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.60, 0.16), darkBeamMat);
        doorFrame.position.set(porchX, 1.12, 1.32);
        const doorWood = new THREE.Mesh(
            new THREE.BoxGeometry(0.94, 1.46, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.66 })
        );
        doorWood.position.set(porchX, 1.08, 1.34);
        doorWood.userData = { isPortal: "cabin" };

        const signArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.68), darkBeamMat);
        signArm.position.set(porchX + 0.80, 1.92, 2.22);
        this.innSignBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.54), goldMat);
        this.innSignBoard.position.set(porchX + 0.80, 1.64, 2.36);

        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.72 });
        for (const [bx, by, bz] of [[porchX + 0.88, 0.34, 1.88], [porchX + 1.22, 0.34, 1.98]]) {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.48, 14), barrelMat);
            barrel.position.set(bx, by, bz);
            barrel.castShadow = true;
            inn.add(barrel);
        }

        const lanternOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffcf56 })
        );
        lanternOrb.position.set(porchX - 0.74, 1.56, 2.48);
        inn.add(porchStep, porchRoofL, porchRoofR, doorFrame, doorWood, signArm, this.innSignBoard, lanternOrb);
        this.yardGroup.add(inn);

        // Red-Brick Chimney Smoke Puffs (matching new Inn position -13.5 - 2.05 = -15.55, -11.5 + 1.10 = -10.40)
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55, roughness: 1 });
        for (let i = 0; i < 5; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), smokeMat.clone());
            puff.position.set(-15.55, 5.6 + i * 0.52, -10.40);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.20 });
        }

        /* ====== 6. HIGH-DETAIL GOLDSHIRE BLACKSMITH FORGE (3x Separated at x = 16.8, z = 2.8!) ====== */
        const smithy = new THREE.Group();
        smithy.position.set(16.8, 0, 2.8);
        smithy.rotation.y = -0.38;

        const smBase = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.40, 2.65), cobbleMat);
        smBase.position.y = 0.20;
        const smBody = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.92, 2.42), cobbleMat);
        smBody.position.y = 1.32;
        smBody.castShadow = true;
        const smRoof = new THREE.Mesh(new THREE.ConeGeometry(2.42, 1.48, 4), blueRoofMat);
        smRoof.rotation.y = Math.PI / 4;
        smRoof.position.y = 2.98;
        smRoof.castShadow = true;

        const forgeHood = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.68, 2.15, 4), cobbleMat);
        forgeHood.rotation.y = Math.PI / 4;
        forgeHood.position.set(0.15, 2.45, 1.24);
        const furnaceFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.56, 0.24), darkBeamMat);
        furnaceFrame.position.set(0.15, 0.94, 1.20);
        const furnaceGlow = new THREE.Mesh(
            new THREE.BoxGeometry(0.98, 0.40, 0.26),
            new THREE.MeshBasicMaterial({ color: 0xff8c1a })
        );
        furnaceGlow.position.set(0.15, 0.94, 1.21);
        smithy.add(smBase, smBody, smRoof, forgeHood, furnaceFrame, furnaceGlow);
        for (const barX of [-0.26, 0.0, 0.26]) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.28), cobbleMat);
            bar.position.set(0.15 + barX, 0.94, 1.22);
            smithy.add(bar);
        }

        // Outdoor Forge Workyard: Iron Anvil on Oak Stump, Glowing Red-Hot Blade, Quenching Water Barrel & Weapon Rack!
        const ironAnvilMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 });
        const anvilStump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.52, 12), tanTimberMat);
        anvilStump.position.set(-0.85, 0.26, 2.05);
        const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.28), ironAnvilMat);
        anvilBase.position.set(-0.85, 0.62, 2.05);
        const anvilHorn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 10), ironAnvilMat);
        anvilHorn.rotation.z = Math.PI / 2;
        anvilHorn.position.set(-0.48, 0.65, 2.05);
        const hotBlade = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.03, 0.08),
            new THREE.MeshBasicMaterial({ color: 0xff6b00 })
        );
        hotBlade.position.set(-0.82, 0.75, 2.05);
        const quenchBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.64, 14), barrelMat);
        quenchBarrel.position.set(-1.55, 0.32, 1.85);
        const quenchWater = new THREE.Mesh(new THREE.CircleGeometry(0.25, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        quenchWater.rotation.x = -Math.PI / 2;
        quenchWater.position.set(-1.55, 0.65, 1.85);
        smithy.add(anvilStump, anvilBase, anvilHorn, hotBlade, quenchBarrel, quenchWater);
        this.yardGroup.add(smithy);

        /* ====== 7. 3D ELWYNN GREAT-TREE ALLIANCE WATCHTOWER (3x Separated at x = 13.8, z = -10.6!) ====== */
        const treeBastion = new THREE.Group();
        treeBastion.position.set(13.8, 0, -10.6);

        const watchtowerBarkTex = makeOakBarkTexture();
        const watchtowerBarkMat = new THREE.MeshStandardMaterial({
            map: watchtowerBarkTex,
            bumpMap: watchtowerBarkTex,
            bumpScale: 0.055,
            roughness: 0.88
        });
        const trunkGeo = makeSculptedTorsoGeometry([
            [1.26, 0.0],
            [0.95, 0.65],
            [0.76, 1.55],
            [0.66, 2.75]
        ], 20);
        const trunk = new THREE.Mesh(trunkGeo, watchtowerBarkMat);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeBastion.add(trunk);

        for (let r = 0; r < 5; r++) {
            const ang = (r / 5) * Math.PI * 2 + 0.35;
            const root = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.92, 8), watchtowerBarkMat);
            root.position.set(Math.cos(ang) * 0.92, 0.32, Math.sin(ang) * 0.92);
            root.rotation.z = -Math.cos(ang) * 0.58;
            root.rotation.x = Math.sin(ang) * 0.58;
            root.castShadow = true;
            treeBastion.add(root);
        }

        const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.42, 0.24, 22), darkBeamMat);
        deck.position.set(-0.2, 2.22, 0.25);
        deck.castShadow = true;
        deck.receiveShadow = true;
        deck.userData = { npcId: "quartermaster" };
        treeBastion.add(deck);

        const towerHut = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.18, 1.16), halfTimberMat);
        towerHut.position.set(0.28, 2.86, -0.36);
        towerHut.castShadow = true;
        towerHut.userData = { npcId: "quartermaster" };
        const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.14, 0.92, 4), blueRoofMat);
        towerRoof.rotation.y = Math.PI / 4;
        towerRoof.position.set(0.28, 3.86, -0.36);
        treeBastion.add(towerHut, towerRoof);

        for (let a = -0.8; a <= 1.5; a += 0.58) {
            const rx = -0.2 + Math.cos(a) * 1.38;
            const rz = 0.25 + Math.sin(a) * 1.38;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.10), darkBeamMat);
            post.position.set(rx, 2.48, rz);
            const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.05, 8), goldMat);
            shield.rotation.x = Math.PI / 2;
            shield.rotation.z = -a;
            shield.position.set(rx * 1.04, 2.46, rz * 1.04);
            treeBastion.add(post, shield);
        }

        const ladderGroup = new THREE.Group();
        ladderGroup.position.set(-1.12, 1.12, 0.92);
        ladderGroup.rotation.x = -0.26;
        ladderGroup.rotation.z = -0.14;
        for (const lx of [-0.25, 0.25]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.38, 0.08), darkBeamMat);
            rail.position.x = lx;
            rail.userData = { npcId: "quartermaster" };
            ladderGroup.add(rail);
        }
        for (let ly = -0.88; ly <= 0.88; ly += 0.34) {
            const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.52, 8), darkBeamMat);
            rung.rotation.z = Math.PI / 2;
            rung.position.y = ly;
            rung.userData = { npcId: "quartermaster" };
            ladderGroup.add(rung);
        }
        treeBastion.add(ladderGroup);

        const leafTexEmerald = makeLeafCanopyTexture("#2e7031", "#68b03e", "#163d19");
        const leafTexOlive = makeLeafCanopyTexture("#4f7c28", "#88b83c", "#264714");
        const leafTexGold = makeLeafCanopyTexture("#7c7a24", "#b8a836", "#3f4212");
        const elwynnLeafMats = [
            new THREE.MeshStandardMaterial({ map: leafTexEmerald, bumpMap: leafTexEmerald, bumpScale: 0.04, roughness: 0.78 }),
            new THREE.MeshStandardMaterial({ map: leafTexOlive, bumpMap: leafTexOlive, bumpScale: 0.04, roughness: 0.78 }),
            new THREE.MeshStandardMaterial({ map: leafTexGold, bumpMap: leafTexGold, bumpScale: 0.04, roughness: 0.78 }),
            new THREE.MeshStandardMaterial({ map: leafTexEmerald, bumpMap: leafTexEmerald, bumpScale: 0.04, roughness: 0.78 }),
            new THREE.MeshStandardMaterial({ map: leafTexOlive, bumpMap: leafTexOlive, bumpScale: 0.04, roughness: 0.78 })
        ];
        this._shrubLeafMat1 = elwynnLeafMats[0];
        this._shrubLeafMat2 = elwynnLeafMats[1];
        const canopyOffsets = [
            [0.3, 4.25, -0.4, 1.55],
            [-1.1, 3.9, -0.3, 1.20],
            [1.25, 3.8, 0.25, 1.22],
            [0.1, 4.85, 0.2, 1.28],
            [0.7, 3.7, -1.2, 1.15],
            [-0.4, 4.1, 0.9, 1.08]
        ];
        canopyOffsets.forEach(([cx, cy, cz, r], idx) => {
            const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 2), elwynnLeafMats[idx % elwynnLeafMats.length]);
            foliage.scale.set(1.1, 0.85, 1.08);
            foliage.position.set(cx, cy, cz);
            foliage.castShadow = true;
            treeBastion.add(foliage);
        });
        this.yardGroup.add(treeBastion);

        // 8. Gnarled Multi-Branch Elwynn Broadleaf Oak Grove Across All 4 Quadrants of the 3x Map!
        const oakCoords = [
            [-24.5, -16.5, 1.55], [-19.5, -22.0, 1.70], [-8.5, -24.5, 1.60], [6.5, -25.0, 1.65],
            [21.5, -18.5, 1.55], [27.5, -9.5, 1.48], [26.0, 7.5, 1.45], [-25.0, -3.5, 1.48],
            [-22.5, 6.2, 1.38], [-6.8, -16.2, 1.35], [7.2, -16.8, 1.38], [23.5, 18.5, 1.50],
            [18.5, 29.5, 1.60], [3.5, 33.5, 1.55], [-19.5, 29.5, 1.58], [-24.5, 18.2, 1.45],
            [-36.0, -18.0, 1.75], [36.5, -16.0, 1.72], [-34.0, 28.0, 1.68], [34.0, 26.0, 1.65]
        ];
        for (const [tx, tz, sc] of oakCoords) {
            this.yardGroup.add(this._buildDetailedOakTree(tx, tz, sc, oakBarkMat, elwynnLeafMats));
        }

        // 9. Rich Village Life & Homestead 3D Props (Bulletin Board, Outdoor Tavern Beer-Garden, Blacksmith Weapon Rack, Classic WoW Mailbox, Pumpkin Patch, Campfire & Fluttering Butterflies!)
        this._buildVillageAndHomesteadProps({ cobbleMat, blueRoofMat, darkBeamMat, tanTimberMat, goldMat, glowingWindowMat });

        // Floating Golden Elwynn Forest Sunbeam Motes Across the Expanded Valley
        const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        for (let i = 0; i < 28; i++) {
            const mote = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), moteMat);
            mote.position.set(-22 + Math.random() * 44, 0.7 + Math.random() * 2.2, -16 + Math.random() * 44);
            this.yardGroup.add(mote);
            this.arcaneMotes.push({ mesh: mote, baseY: mote.position.y, phase: i * 0.85 });
        }
    }

    _buildVillageAndHomesteadProps({ cobbleMat, blueRoofMat, darkBeamMat, tanTimberMat, goldMat, glowingWindowMat }) {
        const parchmentMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
        const waxSealMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 });
        const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.24, metalness: 0.86 });
        const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.52 });

        // A. Goldshire Crossroads Quest Bulletin Board (at x = 3.95, z = -3.85)
        const board = new THREE.Group();
        board.position.set(3.95, 0, -3.85);
        board.rotation.y = -0.42;
        for (const px of [-0.82, 0.82]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.05, 10), darkBeamMat);
            post.position.set(px, 1.02, 0);
            post.castShadow = true;
            board.add(post);
        }
        const backing = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.96, 0.10), tanTimberMat);
        backing.position.y = 1.34;
        backing.castShadow = true;
        const bRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.09, 0.48), blueRoofMat);
        bRoofL.position.set(0, 2.04, 0.16);
        bRoofL.rotation.x = 0.42;
        const bRoofB = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.09, 0.48), blueRoofMat);
        bRoofB.position.set(0, 2.04, -0.16);
        bRoofB.rotation.x = -0.42;
        board.add(backing, bRoofL, bRoofB);
        for (const [nx, ny, rotZ] of [[-0.45, 1.42, 0.08], [0.02, 1.32, -0.05], [0.46, 1.40, 0.06]]) {
            const scroll = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.03), parchmentMat);
            scroll.position.set(nx, ny, 0.065);
            scroll.rotation.z = rotZ;
            const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10), waxSealMat);
            seal.rotation.x = Math.PI / 2;
            seal.position.set(nx + 0.08, ny - 0.12, 0.075);
            board.add(scroll, seal);
        }
        this.yardGroup.add(board);

        // B. Lion's Pride Inn Outdoor Beer-Garden Picnic Table, Benches, Golden Ale Tankards & Flaming Braziers!
        const beerGarden = new THREE.Group();
        beerGarden.position.set(-16.9, 0, -8.35);
        beerGarden.rotation.y = 0.28;
        const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.11, 0.86), tanTimberMat);
        tblTop.position.y = 0.74;
        tblTop.castShadow = true;
        beerGarden.add(tblTop);
        for (const lx of [-0.68, 0.68]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.72), darkBeamMat);
            leg.position.set(lx, 0.36, 0);
            beerGarden.add(leg);
        }
        for (const bz of [-0.72, 0.72]) {
            const bench = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.09, 0.32), tanTimberMat);
            bench.position.set(0, 0.44, bz);
            bench.castShadow = true;
            beerGarden.add(bench);
        }
        for (const [mx, mz] of [[-0.42, -0.15], [0.28, 0.16], [0.52, -0.12]]) {
            const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.18, 10), tanTimberMat);
            mug.position.set(mx, 0.88, mz);
            const foam = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
            foam.position.set(mx, 0.98, mz);
            beerGarden.add(mug, foam);
        }
        this.yardGroup.add(beerGarden);

        // Stacked Wooden Supply Crates & Grain Sacks beside Inn
        for (const [cx, cy, cz, cs] of [[-10.4, 0.32, -8.9, 0.64], [-9.75, 0.28, -9.05, 0.56], [-10.1, 0.88, -8.95, 0.48]]) {
            const crate = new THREE.Mesh(new THREE.BoxGeometry(cs, cs, cs), tanTimberMat);
            crate.position.set(cx, cy, cz);
            crate.rotation.y = cx * 0.4;
            crate.castShadow = true;
            this.yardGroup.add(crate);
        }

        // Wrought-Iron Flaming Braziers flanking the Crossroads & Inn Approach
        for (const [bx, bz] of [[-12.5, -7.8], [3.4, 9.2]]) {
            const brazier = new THREE.Group();
            brazier.position.set(bx, 0, bz);
            const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.95, 10), cobbleMat);
            pedestal.position.y = 0.48;
            const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.16, 0.28, 12), darkBeamMat);
            bowl.position.y = 1.06;
            const ember = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 10), new THREE.MeshBasicMaterial({ color: 0xff8c1a }));
            ember.position.y = 1.36;
            brazier.add(pedestal, bowl, ember);
            this.yardGroup.add(brazier);
        }

        // C. Blacksmith Outdoor Weapon & Shield Display Rack (at x = 18.8, z = 4.6)
        const rack = new THREE.Group();
        rack.position.set(18.8, 0, 4.6);
        rack.rotation.y = -0.55;
        const rFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 0.14), darkBeamMat);
        rFrame.position.y = 0.72;
        rFrame.rotation.x = -0.16;
        rFrame.castShadow = true;
        rack.add(rFrame);
        for (const sx of [-0.46, 0.0, 0.46]) {
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.03), steelMat);
            blade.position.set(sx, 0.82, 0.10);
            blade.rotation.x = -0.16;
            const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.06), goldMat);
            guard.position.set(sx, 1.16, 0.04);
            rack.add(blade, guard);
        }
        const rackShield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.08, 12), royalBlueMat);
        rackShield.rotation.x = Math.PI / 2;
        rackShield.position.set(0.95, 0.48, 0.24);
        rack.add(rackShield);
        this.yardGroup.add(rack);

        // D. South-Bank Homestead Props: Classic WoW Alliance Mailbox, Harvest Pumpkin Patch & Cozy Campfire!
        const mailbox = new THREE.Group();
        mailbox.position.set(-8.65, 0, 24.45);
        mailbox.rotation.y = 0.45;
        const mPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.05, 10), tanTimberMat);
        mPost.position.y = 0.52;
        mPost.castShadow = true;
        const mBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.56), royalBlueMat);
        mBox.position.y = 1.14;
        mBox.castShadow = true;
        const mVault = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.56, 14, 1, false, 0, Math.PI), royalBlueMat);
        mVault.rotation.z = Math.PI / 2;
        mVault.rotation.y = Math.PI / 2;
        mVault.position.y = 1.30;
        const mGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.60), goldMat);
        mGoldTrim.position.y = 1.02;
        const mFlag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.10), waxSealMat);
        mFlag.position.set(0.24, 1.28, 0.12);
        mailbox.add(mPost, mBox, mVault, mGoldTrim, mFlag);
        this.yardGroup.add(mailbox);

        // Golden-Orange Harvest Pumpkin Patch beside South-Bank Homestead
        const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.52 });
        const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f732b, roughness: 0.80 });
        for (const [px, pz, pr] of [[-13.8, 25.2, 0.32], [-14.4, 25.8, 0.26], [-13.3, 26.0, 0.24], [-14.0, 26.5, 0.29]]) {
            const pmp = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), pumpkinMat);
            pmp.scale.set(1.15, 0.82, 1.15);
            pmp.position.set(px, pr * 0.75, pz);
            pmp.castShadow = true;
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.12, 6), vineMat);
            stem.position.set(px, pr * 1.5, pz);
            this.yardGroup.add(pmp, stem);
        }

        // Cozy South-Bank Meadow Campfire Ring & Log Seats (at x = -4.2, z = 25.6)
        const camp = new THREE.Group();
        camp.position.set(-4.2, 0, 25.6);
        for (let s = 0; s < 10; s++) {
            const a = (s / 10) * Math.PI * 2;
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), cobbleMat);
            rock.position.set(Math.cos(a) * 0.56, 0.08, Math.sin(a) * 0.56);
            camp.add(rock);
        }
        const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 10), new THREE.MeshBasicMaterial({ color: 0xff8c1a }));
        cFlame.position.y = 0.34;
        const logSeat1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 10), tanTimberMat);
        logSeat1.rotation.z = Math.PI / 2;
        logSeat1.position.set(0, 0.16, 1.25);
        logSeat1.castShadow = true;
        camp.add(cFlame, logSeat1);
        this.yardGroup.add(camp);

        // 14 Fluttering 3D Elwynn Meadow Butterflies
        this.butterflies = [];
        const bfColors = [0xfef08a, 0x38bdf8, 0xf472b6, 0xc084fc];
        for (let b = 0; b < 14; b++) {
            const bf = new THREE.Group();
            const wingMat = new THREE.MeshBasicMaterial({ color: bfColors[b % bfColors.length], side: THREE.DoubleSide });
            const wL = new THREE.Mesh(new THREE.CircleGeometry(0.085, 6), wingMat);
            wL.position.x = -0.05;
            const wR = new THREE.Mesh(new THREE.CircleGeometry(0.085, 6), wingMat);
            wR.position.x = 0.05;
            bf.add(wL, wR);
            const bx = -16 + (b * 5.3) % 34;
            const bz = -10 + (b * 7.1) % 36;
            bf.position.set(bx, 0.85, bz);
            this.yardGroup.add(bf);
            this.butterflies.push({ group: bf, wL, wR, baseX: bx, baseZ: bz, phase: b * 1.15 });
        }
    }

    _buildGoldshireCrossroadsWellAndSign({ cobbleMat, blueRoofMat, darkBeamMat, tanTimberMat, goldMat }) {
        // Ornate Inlaid Circular Alliance Compass Cobblestone Courtyard around the Crossroads Wishing Well!
        const plazaCenter = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.95, 0.038, 32), cobbleMat);
        plazaCenter.position.set(1.2, 0.012, -3.4);
        plazaCenter.receiveShadow = true;
        const plazaGoldRim = new THREE.Mesh(new THREE.TorusGeometry(3.78, 0.055, 8, 36), goldMat);
        plazaGoldRim.rotation.x = Math.PI / 2;
        plazaGoldRim.position.set(1.2, 0.032, -3.4);
        this.yardGroup.add(plazaCenter, plazaGoldRim);

        // Central Goldshire Crossroads Sculpted Stone Wishing Well (at x = 1.2, z = -3.4)
        const well = new THREE.Group();
        well.position.set(1.2, 0, -3.4);

        const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.68, 16), cobbleMat);
        baseRing.position.y = 0.34;
        baseRing.castShadow = true;
        baseRing.receiveShadow = true;
        const innerWater = new THREE.Mesh(
            new THREE.CircleGeometry(0.76, 16),
            new THREE.MeshStandardMaterial({ color: 0x1d77a8, roughness: 0.12, metalness: 0.3 })
        );
        innerWater.rotation.x = -Math.PI / 2;
        innerWater.position.y = 0.56;
        const wellLip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.10, 10, 20), cobbleMat);
        wellLip.rotation.x = Math.PI / 2;
        wellLip.position.y = 0.68;
        well.add(baseRing, innerWater, wellLip);

        for (const sx of [-0.78, 0.78]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.65, 10), darkBeamMat);
            post.position.set(sx, 1.45, 0);
            post.castShadow = true;
            well.add(post);
        }
        const winchAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.62, 10), tanTimberMat);
        winchAxle.rotation.z = Math.PI / 2;
        winchAxle.position.y = 1.92;
        const bucketRope = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 6), goldMat);
        bucketRope.position.y = 1.60;
        const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 12), tanTimberMat);
        bucket.position.y = 1.24;
        const canopyL = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 1.36), blueRoofMat);
        canopyL.position.set(-0.46, 2.48, 0);
        canopyL.rotation.z = 0.52;
        canopyL.castShadow = true;
        const canopyR = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 1.36), blueRoofMat);
        canopyR.position.set(0.46, 2.48, 0);
        canopyR.rotation.z = -0.52;
        canopyR.castShadow = true;
        well.add(winchAxle, bucketRope, bucket, canopyL, canopyR);
        this.yardGroup.add(well);

        // Multi-Arm Wooden Goldshire Directional Signpost (at x = -0.95, z = -2.45)
        const sign = new THREE.Group();
        sign.position.set(-0.95, 0, -2.45);
        const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 2.25, 10), darkBeamMat);
        sPost.position.y = 1.12;
        sPost.castShadow = true;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), goldMat);
        finial.position.y = 2.28;
        sign.add(sPost, finial);
        const arms = [
            [1.96, 2.45, -0.32], // Points NW toward Lion's Pride Inn
            [1.76, 0.55, 0.32],  // Points NE toward Great-Tree Watchtower
            [1.56, -0.25, 0.34], // Points SE toward Blacksmith Forge
            [1.36, -1.45, -0.32] // Points South toward Bridge & My Home
        ];
        for (const [ay, rotY, offsetX] of arms) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.15, 0.05), tanTimberMat);
            plank.position.set(Math.cos(rotY) * offsetX, ay, -Math.sin(rotY) * offsetX);
            plank.rotation.y = rotY;
            plank.castShadow = true;
            sign.add(plank);
        }
        this.yardGroup.add(sign);
    }

    _buildWindingRoadsAndLushFlora({ dirtRoadMat, cobbleMat, tanTimberMat, glowingWindowMat }) {
        const isClearForFlora = (x, z) => {
            // Keep clear of Crystalbrook River & Bridge
            if (z > 9.35 && z < 14.05) return false;
            // Keep clear of Lion's Pride Inn (-13.5, -11.5)
            if (x > -17.4 && x < -9.8 && z > -13.9 && z < -8.6) return false;
            // Keep clear of Great-Tree Watchtower (13.8, -10.6)
            if (Math.hypot(x - 13.8, z + 10.6) < 2.6) return false;
            // Keep clear of Blacksmith Forge (16.8, 2.8)
            if (x > 14.4 && x < 19.2 && z > 0.5 && z < 5.4) return false;
            // Keep clear of Crossroads Well (1.2, -3.4)
            if (Math.hypot(x - 1.2, z + 3.4) < 1.8) return false;
            // Keep clear of South-Bank Homestead Cottage (-11.2, 22.8)
            if (x > -13.8 && x < -8.6 && z > 20.4 && z < 25.4) return false;
            return true;
        };

        const roadDefinitions = [
            // 1. King's North-South Highway to Crystalbrook Bridge
            { halfW: 1.55, pts: [[0.8, -36.0], [0.9, -20.0], [1.1, -9.0], [1.3, -1.2], [1.8, 4.8], [2.0, 9.75]] },
            // 2. Winding Lane from Crossroads to Lion's Pride Inn Porch
            { halfW: 1.45, pts: [[1.1, -1.4], [-3.4, -3.2], [-8.6, -6.0], [-12.6, -8.2], [-14.0, -9.1]] },
            // 3. Winding Avenue from Crossroads to Great-Tree Watchtower
            { halfW: 1.38, pts: [[1.4, -1.6], [5.6, -4.2], [9.6, -6.8], [12.4, -8.9]] },
            // 4. Blacksmith & Eastward Elwynn Forest Road
            { halfW: 1.42, pts: [[1.5, -0.8], [7.8, 0.8], [14.8, 2.6], [24.0, 3.6], [38.0, 4.2]] },
            // 5. Westward Elwynn Forest Road beyond Lion's Pride Inn
            { halfW: 1.35, pts: [[-14.0, -8.8], [-22.0, -8.6], [-38.0, -7.4]] },
            // 6. South-Bank Bridge Landing -> Hero's Homestead Cottage Front Porch
            { halfW: 1.42, pts: [[2.0, 13.65], [0.2, 16.8], [-3.8, 20.4], [-7.6, 23.4], [-10.1, 24.6]] },
            // 7. South-Bank Fork -> Frostsaber Tiger Meadow & Scenic East Lawn
            { halfW: 1.30, pts: [[1.4, 15.2], [4.6, 17.6], [7.8, 20.2], [15.5, 23.2], [26.0, 25.0]] }
        ];

        const allRoadSamples = [];
        this._roadSamplePoints = allRoadSamples;

        // Build smooth continuous ribbon road meshes + cobblestone curb edging stones!
        for (const rd of roadDefinitions) {
            const vecPts = rd.pts.map(([x, z]) => new THREE.Vector3(x, 0.025, z));
            const curve = new THREE.CatmullRomCurve3(vecPts);
            const totalLen = curve.getLength();
            const segs = Math.max(20, Math.ceil(totalLen * 2.0));

            const positions = [];
            const normals = [];
            const uvs = [];
            const indices = [];

            for (let i = 0; i <= segs; i++) {
                const t = i / segs;
                const pt = curve.getPoint(t);
                const tan = curve.getTangent(t);
                const perp = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

                const left = pt.clone().addScaledVector(perp, -rd.halfW);
                const right = pt.clone().addScaledVector(perp, rd.halfW);

                positions.push(left.x, 0.026, left.z, right.x, 0.026, right.z);
                normals.push(0, 1, 0, 0, 1, 0);
                const vCoord = (t * totalLen) / 3.2;
                uvs.push(0, vCoord, 1, vCoord);

                if (i < segs) {
                    const base = i * 2;
                    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
                }

                if (i % 2 === 0) {
                    allRoadSamples.push({ pt, perp, halfW: rd.halfW });
                }
            }

            const roadGeo = new THREE.BufferGeometry();
            roadGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            roadGeo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
            roadGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
            roadGeo.setIndex(indices);

            const roadMesh = new THREE.Mesh(roadGeo, dirtRoadMat);
            roadMesh.receiveShadow = true;
            this.yardGroup.add(roadMesh);
        }

        // Helper ensuring roadside flora never spills onto ANY road surface at intersections
        const isInsideAnyRoad = (x, z) => {
            for (const s of allRoadSamples) {
                const dx = x - s.pt.x;
                const dz = z - s.pt.z;
                if (dx * dx + dz * dz < (s.halfW + 0.22) * (s.halfW + 0.22)) {
                    return true;
                }
            }
            return false;
        };

        // Cobblestone road curb stones along road shoulders
        const curbStoneGeo = new THREE.DodecahedronGeometry(0.18, 0);
        const curbPositions = [];
        for (let idx = 0; idx < allRoadSamples.length; idx += 2) {
            const s = allRoadSamples[idx];
            for (const side of [-1, 1]) {
                const cx = s.pt.x + s.perp.x * side * (s.halfW + 0.06);
                const cz = s.pt.z + s.perp.z * side * (s.halfW + 0.06);
                if (!isClearForFlora(cx, cz)) continue;
                // Skip curb stone if it overlaps an intersecting road's interior
                let insideOther = false;
                for (const o of allRoadSamples) {
                    const dx = cx - o.pt.x;
                    const dz = cz - o.pt.z;
                    if (dx * dx + dz * dz < (o.halfW - 0.12) * (o.halfW - 0.12)) {
                        insideOther = true;
                        break;
                    }
                }
                if (!insideOther) curbPositions.push([cx, cz, idx * 1.3 + side]);
            }
        }
        if (curbPositions.length > 0) {
            const curbInst = new THREE.InstancedMesh(curbStoneGeo, cobbleMat, curbPositions.length);
            curbInst.receiveShadow = true;
            const dummy = new THREE.Object3D();
            curbPositions.forEach(([cx, cz, rot], i) => {
                dummy.position.set(cx, 0.03, cz);
                dummy.rotation.set(0, rot, 0);
                dummy.scale.set(1.25, 0.52, 0.95);
                dummy.updateMatrix();
                curbInst.setMatrixAt(i, dummy.matrix);
            });
            this.yardGroup.add(curbInst);
        }

        // Deterministic PRNG so lush roadside flowers & grass look natural and reproducible
        let seed = 133742;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        // Build Multi-Blade 3D Grass Tuft Geometry (both sides wound FrontSide with upward normals so it NEVER turns dark at any 360° sun/camera angle!)
        const makeGrassTuftGeometry = () => {
            const positions = [];
            const normals = [];
            for (let b = 0; b < 4; b++) {
                const ang = (b * Math.PI) / 4 + 0.25;
                const ca = Math.cos(ang);
                const sa = Math.sin(ang);
                const lean = (b % 2 === 0 ? 1 : -1) * 0.11;
                const w = 0.068;
                const h = 0.40 + (b % 2) * 0.11;
                const p0 = [-ca * w, 0, -sa * w];
                const p1 = [ca * w, 0, sa * w];
                const p2 = [lean - sa * 0.06, h, lean + ca * 0.06];
                // Both windings with bright upward normal (0, 1, 0) so FrontSide renders vividly from all 360° angles!
                positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p1);
                for (let k = 0; k < 6; k++) normals.push(0, 1, 0);
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
            return g;
        };

        // Build Sculpted 5-Petal 3D Wildflower Blossom Geometry (both windings with upward normals so blossoms stay bright & vibrant from all 360°!)
        const makeWildflowerBlossomGeometry = () => {
            const positions = [];
            const normals = [];
            const petalCount = 5;
            for (let p = 0; p < petalCount; p++) {
                const a0 = (p / petalCount) * Math.PI * 2;
                const aL = a0 - 0.42;
                const aR = a0 + 0.42;
                const rOut = 0.16;
                const lift = 0.038;
                const vC = [0, 0.01, 0];
                const vL = [Math.cos(aL) * rOut * 0.84, lift, Math.sin(aL) * rOut * 0.84];
                const vTip = [Math.cos(a0) * rOut, lift * 1.3, Math.sin(a0) * rOut];
                const vR = [Math.cos(aR) * rOut * 0.84, lift, Math.sin(aR) * rOut * 0.84];
                positions.push(
                    ...vC, ...vTip, ...vL,
                    ...vC, ...vL, ...vTip,
                    ...vC, ...vR, ...vTip,
                    ...vC, ...vTip, ...vR
                );
                for (let k = 0; k < 12; k++) normals.push(0, 1, 0);
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
            return g;
        };

        const grassSpots = [];
        const flowerSpots = [];

        // Densely line BOTH sides of every winding road with lush grass & blooming wildflowers!
        for (const s of allRoadSamples) {
            for (const side of [-1, 1]) {
                for (let g = 0; g < 4; g++) {
                    const offset = s.halfW + 0.30 + rand() * 3.2;
                    const jitterAlong = (rand() - 0.5) * 1.2;
                    const gx = s.pt.x + s.perp.x * side * offset - s.perp.z * jitterAlong;
                    const gz = s.pt.z + s.perp.z * side * offset + s.perp.x * jitterAlong;
                    if (isClearForFlora(gx, gz) && !isInsideAnyRoad(gx, gz)) {
                        grassSpots.push([gx, gz, 0.78 + rand() * 0.85, rand() * Math.PI * 2]);
                    }
                }
                for (let f = 0; f < 2; f++) {
                    const offset = s.halfW + 0.35 + rand() * 2.6;
                    const jitterAlong = (rand() - 0.5) * 1.1;
                    const fx = s.pt.x + s.perp.x * side * offset - s.perp.z * jitterAlong;
                    const fz = s.pt.z + s.perp.z * side * offset + s.perp.x * jitterAlong;
                    if (isClearForFlora(fx, fz) && !isInsideAnyRoad(fx, fz)) {
                        flowerSpots.push([fx, fz, 0.82 + rand() * 0.65, rand() * Math.PI * 2]);
                    }
                }
            }
        }

        // Additional wildflower & grass patches across the scenic North & South meadows
        for (let m = 0; m < 360; m++) {
            const mx = (rand() - 0.5) * 76;
            const mz = -32 + rand() * 72;
            if (isClearForFlora(mx, mz) && !isInsideAnyRoad(mx, mz)) {
                grassSpots.push([mx, mz, 0.85 + rand() * 0.9, rand() * Math.PI * 2]);
                if (m % 3 === 0) {
                    flowerSpots.push([mx + 0.18, mz + 0.14, 0.85 + rand() * 0.6, rand() * Math.PI * 2]);
                }
            }
        }

        const dummy = new THREE.Object3D();
        const colorTmp = new THREE.Color();

        // Instanced Multi-Blade Grass Tufts (1 single fast GPU draw call, FrontSide upward normals for lush sunlit emerald tones!)
        const grassMatInst = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.82,
            metalness: 0.0
        });
        const grassPalette = [0x4c8c30, 0x5da137, 0x70ad3b, 0x3f7b2a, 0x82b340];
        this.grassInstancedMesh = new THREE.InstancedMesh(makeGrassTuftGeometry(), grassMatInst, grassSpots.length);
        grassSpots.forEach(([gx, gz, sc, rot], i) => {
            dummy.position.set(gx, 0.01, gz);
            dummy.rotation.set(0, rot, 0);
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            this.grassInstancedMesh.setMatrixAt(i, dummy.matrix);
            colorTmp.setHex(grassPalette[i % grassPalette.length]);
            this.grassInstancedMesh.setColorAt(i, colorTmp);
        });
        this.grassInstancedMesh.instanceMatrix.needsUpdate = true;
        if (this.grassInstancedMesh.instanceColor) this.grassInstancedMesh.instanceColor.needsUpdate = true;
        this.yardGroup.add(this.grassInstancedMesh);

        // Instanced Wildflower Stems & 5-Petal Colorful Blossoms (2 fast GPU draw calls!)
        const stemGeo = new THREE.CylinderGeometry(0.014, 0.020, 0.36, 6);
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x45852c, roughness: 0.80 });
        const bloomMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.45,
            metalness: 0.0
        });
        const flowerPalette = [0xfacc15, 0xfb7185, 0xc084fc, 0x60a5fa, 0xfef08a, 0xf472b6];

        this.flowerStemInstancedMesh = new THREE.InstancedMesh(stemGeo, stemMat, flowerSpots.length);
        this.flowerBloomInstancedMesh = new THREE.InstancedMesh(makeWildflowerBlossomGeometry(), bloomMat, flowerSpots.length);

        flowerSpots.forEach(([fx, fz, sc, rot], i) => {
            const h = 0.34 * sc;
            dummy.position.set(fx, h * 0.5, fz);
            dummy.rotation.set(0, rot, 0);
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            this.flowerStemInstancedMesh.setMatrixAt(i, dummy.matrix);

            dummy.position.set(fx, h, fz);
            dummy.rotation.set(0.16, rot, 0.08);
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            this.flowerBloomInstancedMesh.setMatrixAt(i, dummy.matrix);
            colorTmp.setHex(flowerPalette[i % flowerPalette.length]);
            this.flowerBloomInstancedMesh.setColorAt(i, colorTmp);
        });
        this.flowerStemInstancedMesh.instanceMatrix.needsUpdate = true;
        this.flowerBloomInstancedMesh.instanceMatrix.needsUpdate = true;
        if (this.flowerBloomInstancedMesh.instanceColor) this.flowerBloomInstancedMesh.instanceColor.needsUpdate = true;
        this.yardGroup.add(this.flowerStemInstancedMesh, this.flowerBloomInstancedMesh);

        // Sculpted Multi-Lobe Leaf-Textured Flowering Shrubs, Rustic Split-Rail Fences & Wooden T-Post Hanging Road Lanterns!
        const shrubTexA = makeLeafCanopyTexture("#2f742c", "#6cb842", "#173e18");
        const shrubTexB = makeLeafCanopyTexture("#458430", "#82c444", "#224a16");
        const shrubMat1 = new THREE.MeshStandardMaterial({ map: shrubTexA, bumpMap: shrubTexA, bumpScale: 0.035, roughness: 0.76 });
        const shrubMat2 = new THREE.MeshStandardMaterial({ map: shrubTexB, bumpMap: shrubTexB, bumpScale: 0.035, roughness: 0.76 });
        const shrubSpots = [
            [-6.4, -4.4], [-10.5, -7.2], [-15.8, -7.8], [4.8, -4.8], [9.2, -7.8],
            [6.4, 1.8], [12.2, 3.4], [-0.4, 4.6], [3.8, 5.2], [-0.2, 8.2],
            [3.8, 15.8], [-2.2, 16.8], [-6.4, 20.6], [-8.8, 25.8], [5.8, 20.8], [10.4, 21.8]
        ];
        shrubSpots.forEach(([sx, sz], idx) => {
            const bush = new THREE.Group();
            bush.position.set(sx, 0, sz);
            for (const [ox, oy, oz, r] of [[0, 0.28, 0, 0.42], [0.28, 0.22, 0.16, 0.32], [-0.26, 0.20, -0.14, 0.30]]) {
                const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), idx % 2 === 0 ? shrubMat1 : shrubMat2);
                lobe.scale.set(1.15, 0.80, 1.08);
                lobe.position.set(ox, oy, oz);
                lobe.castShadow = true;
                bush.add(lobe);
            }
            for (let b = 0; b < 4; b++) {
                const ang = b * 1.55 + idx;
                const fl = new THREE.Mesh(
                    new THREE.SphereGeometry(0.068, 8, 8),
                    new THREE.MeshBasicMaterial({ color: flowerPalette[(idx + b) % flowerPalette.length] })
                );
                fl.position.set(Math.cos(ang) * 0.32, 0.46, Math.sin(ang) * 0.28);
                bush.add(fl);
            }
            this.yardGroup.add(bush);
        });

        const buildFenceSegment = (fx, fz, rotY) => {
            const fg = new THREE.Group();
            fg.position.set(fx, 0, fz);
            fg.rotation.y = rotY;
            for (const px of [-0.95, 0.95]) {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.82, 8), tanTimberMat);
                post.position.set(px, 0.41, 0);
                post.castShadow = true;
                fg.add(post);
            }
            for (const ry of [0.30, 0.60]) {
                const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.02, 8), tanTimberMat);
                rail.rotation.z = Math.PI / 2;
                rail.position.y = ry;
                fg.add(rail);
            }
            this.yardGroup.add(fg);
        };
        const fencePlacements = [
            [-6.8, -2.6, 0.48], [-9.2, -3.9, 0.50], [6.4, -2.4, -0.46], [8.8, -3.8, -0.48],
            [-0.4, 6.2, 1.48], [3.9, 6.2, 1.62], [8.8, 0.9, -0.24], [11.4, 1.5, -0.24],
            [-4.8, 17.8, 0.72], [-6.8, 19.6, 0.72], [5.8, 16.4, -0.62], [-14.2, 24.8, 1.35]
        ];
        for (const [fx, fz, ry] of fencePlacements) {
            buildFenceSegment(fx, fz, ry);
        }

        const buildWoodenLanternPost = (lx, lz, rotY = 0) => {
            const lg = new THREE.Group();
            lg.position.set(lx, 0, lz);
            lg.rotation.y = rotY;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 2.15, 10), tanTimberMat);
            post.position.y = 1.07;
            post.castShadow = true;
            const brace = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), tanTimberMat);
            brace.position.set(0.14, 1.82, 0);
            brace.rotation.z = 0.65;
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.08), tanTimberMat);
            arm.position.set(0.22, 1.98, 0);
            const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 4), cobbleMat);
            lampCap.rotation.y = Math.PI / 4;
            lampCap.position.set(0.44, 1.86, 0);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.28, 0.19), glowingWindowMat);
            lamp.position.set(0.44, 1.68, 0);
            lg.add(post, brace, arm, lampCap, lamp);
            this.yardGroup.add(lg);
        };
        for (const [lx, lz, ry] of [
            [-11.6, -7.2, 0.3], [-5.4, -4.6, 0.4], [3.2, -1.2, -0.5], [10.4, -6.2, -0.4],
            [13.4, 3.6, -0.3], [0.2, 8.6, 0.0], [3.8, 14.6, Math.PI], [-8.2, 23.2, 0.5], [6.4, 19.2, -0.6]
        ]) {
            buildWoodenLanternPost(lx, lz, ry);
        }
    }

    _buildSouthBankHomestead({ cobbleMat, halfTimberMat, blueRoofMat, darkBeamMat, goldMat, glowingWindowMat }) {
        // 3D Hero's Homestead Cottage Across the Bridge (3x Separated at x = -11.2, z = 22.8!)
        const house = new THREE.Group();
        house.position.set(-11.2, 0, 22.8);
        house.rotation.y = 0.55; // Front porch door faces southeast toward world (-10.43, 0, 24.06)!

        const redBrickTex = makeRedBrickTexture();
        const redBrickMat = new THREE.MeshStandardMaterial({ map: redBrickTex, bumpMap: redBrickTex, bumpScale: 0.04, roughness: 0.82 });
        const tanTimberMat = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.76 });

        const found = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.38, 2.52), cobbleMat);
        found.position.y = 0.19;
        found.receiveShadow = true;

        const wall1 = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.62, 2.34), halfTimberMat);
        wall1.position.y = 1.16;
        wall1.castShadow = true;

        const midBeam = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.18, 2.50), darkBeamMat);
        midBeam.position.y = 1.98;

        const atticGable = new THREE.Mesh(new THREE.ConeGeometry(2.02, 1.44, 4), halfTimberMat);
        atticGable.rotation.y = Math.PI / 4;
        atticGable.scale.set(1.06, 1.0, 0.88);
        atticGable.position.y = 2.74;

        const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 2.86), blueRoofMat);
        roofL.position.set(-0.78, 2.74, 0);
        roofL.rotation.z = 0.62;
        roofL.castShadow = true;

        const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 2.86), blueRoofMat);
        roofR.position.set(0.78, 2.74, 0);
        roofR.rotation.z = -0.62;
        roofR.castShadow = true;

        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 3.12), tanTimberMat);
        ridge.position.set(0, 3.30, 0.05);

        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.12, 0.62), redBrickMat);
        chimney.position.set(-1.12, 2.02, -0.38);
        chimney.castShadow = true;

        house.add(found, wall1, midBeam, atticGable, roofL, roofR, ridge, chimney);

        // Detailed Mullioned Windows with Shutters & Blooming Flower-Boxes on All Sides!
        for (const wx of [-0.88, 0.88]) {
            const frontWin = this._buildDetailedWindow(0.62, 0.62, darkBeamMat, glowingWindowMat);
            frontWin.position.set(wx, 1.24, 1.18);
            house.add(frontWin);
        }
        const atticWinF = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.14), darkBeamMat);
        atticWinF.position.set(0, 2.52, 1.12);
        const atticWinG = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.16), glowingWindowMat);
        atticWinG.position.set(0, 2.52, 1.13);
        const eastWin = this._buildDetailedWindow(0.84, 0.66, darkBeamMat, glowingWindowMat);
        eastWin.rotation.y = Math.PI / 2;
        eastWin.position.set(1.44, 1.24, 0.0);
        const backWin = this._buildDetailedWindow(0.88, 0.66, darkBeamMat, glowingWindowMat);
        backWin.rotation.y = Math.PI;
        backWin.position.set(0.0, 1.24, -1.18);
        house.add(atticWinF, atticWinG, eastWin, backWin);

        // Covered Front Porch & Interactive Wooden Front Door (Enters "home" Interior!)
        const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.18, 0.98), cobbleMat);
        porchStep.position.set(0, 0.09, 1.54);
        porchStep.receiveShadow = true;
        porchStep.userData = { isPortal: "home" };

        const porchRoof = new THREE.Mesh(new THREE.ConeGeometry(1.10, 0.60, 4), blueRoofMat);
        porchRoof.rotation.y = Math.PI / 4;
        porchRoof.scale.set(1.06, 1.0, 0.78);
        porchRoof.position.set(0, 2.08, 1.58);
        porchRoof.castShadow = true;

        for (const px of [-0.58, 0.58]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.66, 10), tanTimberMat);
            post.position.set(px, 0.94, 1.90);
            post.castShadow = true;
            house.add(post);
        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.42, 0.14), darkBeamMat);
        doorFrame.position.set(0, 1.04, 1.18);
        const doorWood = new THREE.Mesh(
            new THREE.BoxGeometry(0.80, 1.30, 0.16),
            new THREE.MeshStandardMaterial({ color: 0x6b3b19, roughness: 0.64 })
        );
        doorWood.position.set(0, 1.00, 1.20);
        doorWood.userData = { isPortal: "home" };
        const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 8, 16), goldMat);
        doorRing.position.set(0.24, 0.98, 1.29);
        doorRing.userData = { isPortal: "home" };

        const porchLantern = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffdf7a })
        );
        porchLantern.position.set(0.60, 1.58, 1.98);

        house.add(porchStep, porchRoof, doorFrame, doorWood, doorRing, porchLantern);
        this.yardGroup.add(house);
    }

    /* ================= 2. 3D Lion's Pride Inn Tavern Hall Interior ("cabin") ================= */

    _buildLionsPrideInnInterior() {
        this.cabinGroup = new THREE.Group();
        this.cabinGroup.visible = false;
        this.scene.add(this.cabinGroup);

        const floorPlankTex = makeDarkOakPlankTexture("#5c3a1e", "#261509");
        const floorMat = new THREE.MeshStandardMaterial({ map: floorPlankTex, bumpMap: floorPlankTex, bumpScale: 0.02, roughness: 0.68 });
        const plasterTex = makeHalfTimberPlasterTexture();
        const makeFadeWallMat = () => new THREE.MeshStandardMaterial({
            map: plasterTex,
            bumpMap: plasterTex,
            bumpScale: 0.025,
            roughness: 0.80,
            transparent: true,
            opacity: 1.0
        });
        const ashlarTex = makeAshlarMasonryTexture();
        const stoneMat = new THREE.MeshStandardMaterial({ map: ashlarTex, bumpMap: ashlarTex, bumpScale: 0.035, roughness: 0.82 });
        const darkOakMat = new THREE.MeshStandardMaterial({ color: 0x3f2410, roughness: 0.64 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.24, metalness: 0.84 });
        const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.80 });
        const crimsonRugMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.86 });

        const floor = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.5, 11.4), floorMat);
        floor.position.set(0, -0.25, 0.4);
        floor.receiveShadow = true;
        this.cabinGroup.add(floor);
        this.cabinWalkFloor = floor;

        const rugGoldBorder = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.03, 36), goldMat);
        rugGoldBorder.position.set(0, 0.015, 0.4);
        const rugBlue = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 0.036, 36), royalBlueMat);
        rugBlue.position.set(0, 0.018, 0.4);
        const rugCrimsonInner = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 36), crimsonRugMat);
        rugCrimsonInner.position.set(0, 0.021, 0.4);
        this.cabinGroup.add(rugGoldBorder, rugBlue, rugCrimsonInner);

        // 4 Half-Timbered Medieval Tavern Walls with Auto-Fade Cutaway for Full 360° Camera Rotation!
        const backMat = makeFadeWallMat();
        const leftMat = makeFadeWallMat();
        const rightMat = makeFadeWallMat();
        const frontMat = makeFadeWallMat();
        this.cabinWallFaders = [
            { mat: backMat, nx: 0, nz: -1 },
            { mat: leftMat, nx: -1, nz: 0 },
            { mat: rightMat, nx: 1, nz: 0 },
            { mat: frontMat, nx: 0, nz: 1 }
        ];

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.2, 3.8, 0.36), backMat);
        backWall.position.set(0, 1.9, -5.12);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), leftMat);
        leftWall.position.set(-8.42, 1.9, 0.4);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), rightMat);
        rightWall.position.set(8.42, 1.9, 0.4);
        const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 0.36), frontMat);
        frontWallL.position.set(-5.0, 1.9, 5.92);
        const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 0.36), frontMat);
        frontWallR.position.set(5.0, 1.9, 5.92);
        const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 0.36), frontMat);
        frontHeader.position.set(0, 3.2, 5.92);
        this.cabinGroup.add(backWall, leftWall, rightWall, frontWallL, frontWallR, frontHeader);

        const lionBannerTex = makeStormwindShieldTexture();
        const lionBannerMat = new THREE.MeshStandardMaterial({ map: lionBannerTex, roughness: 0.55 });
        for (const bx of [-2.6, 2.6]) {
            const bannerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.24, 10), goldMat);
            bannerRod.rotation.z = Math.PI / 2;
            bannerRod.position.set(bx, 3.14, -4.86);
            const banner = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.72, 0.06), royalBlueMat);
            banner.position.set(bx, 2.25, -4.88);
            const crest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.86, 0.075), lionBannerMat);
            crest.position.set(bx, 2.30, -4.86);
            this.cabinGroup.add(bannerRod, banner, crest);
        }

        const hearthGroup = new THREE.Group();
        hearthGroup.position.set(-5.8, 0, -1.2);
        const hearthStone = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.45, 2.35), stoneMat);
        hearthStone.position.y = 1.22;
        hearthStone.castShadow = true;
        const chimneyBreast = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.4, 1.6), stoneMat);
        chimneyBreast.position.set(-0.1, 3.1, 0);
        const fireChamber = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 1.18, 1.45),
            new THREE.MeshStandardMaterial({ color: 0x1a110d, roughness: 0.95 })
        );
        fireChamber.position.set(0.36, 0.62, 0);
        hearthGroup.add(hearthStone, chimneyBreast, fireChamber);

        for (let i = 0; i < 4; i++) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.22, 0.68, 12),
                new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b00 : 0xfef08a })
            );
            flame.position.set(0.48, 0.38, -0.42 + i * 0.28);
            hearthGroup.add(flame);
            this.fireFlames.push({ mesh: flame, phase: i * 1.7 });
        }
        // Mounted Golden Alliance Shield & Crossed Steel Broadswords above the Inn Hearth Mantel
        const mantelShelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 2.48), darkOakMat);
        mantelShelf.position.set(0.55, 1.92, 0);
        const hearthShield = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.08, 10), goldMat);
        hearthShield.rotation.z = Math.PI / 2;
        hearthShield.position.set(0.54, 2.52, 0);
        const hearthShieldCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.10, 10), royalBlueMat);
        hearthShieldCore.rotation.z = Math.PI / 2;
        hearthShieldCore.position.set(0.56, 2.52, 0);
        const steelBladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 });
        for (const sgn of [-1, 1]) {
            const sword = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 0.09), steelBladeMat);
            sword.position.set(0.50, 2.52, 0);
            sword.rotation.x = sgn * 0.68;
            hearthGroup.add(sword);
        }
        hearthGroup.add(mantelShelf, hearthShield, hearthShieldCore);
        this.cabinGroup.add(hearthGroup);

        const warTable = new THREE.Group();
        warTable.position.set(0, 0, -2.55);
        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 1.28), darkOakMat);
        tableTop.position.y = 0.90;
        tableTop.castShadow = true;
        warTable.add(tableTop);
        for (const lx of [-1.24, 1.24]) {
            for (const lz of [-0.48, 0.48]) {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.88, 12), darkOakMat);
                leg.position.set(lx, 0.44, lz);
                warTable.add(leg);
            }
        }
        const mapScroll = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.74), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
        mapScroll.position.set(-0.2, 1.0, 0.05);
        const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 20), goldMat);
        compassRing.rotation.x = Math.PI / 2;
        compassRing.position.set(-0.55, 1.02, 0.12);
        const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.12, 10), goldMat);
        inkwell.position.set(0.62, 1.04, 0.22);
        const quillFeather = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
        quillFeather.position.set(0.68, 1.20, 0.22);
        quillFeather.rotation.z = -0.42;
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xfffbeb }));
        candle.position.set(0.95, 1.10, -0.2);
        const candleFlame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        candleFlame.position.set(0.95, 1.26, -0.2);
        warTable.add(mapScroll, compassRing, inkwell, quillFeather, candle, candleFlame);
        this.cabinGroup.add(warTable);

        // Carved Oak Structural Wall Columns & Overhead Wrought-Iron Candle Chandeliers!
        for (const px of [-6.8, -3.6, 3.6, 6.8]) {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.76, 0.34), darkOakMat);
            pillar.position.set(px, 1.88, -4.85);
            pillar.castShadow = true;
            this.cabinGroup.add(pillar);
        }
        const ironMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.40, metalness: 0.78 });
        const flameGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const waxMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.45 });
        for (const cx of [-3.2, 3.2]) {
            const chand = new THREE.Group();
            chand.position.set(cx, 3.25, -0.4);
            const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8), ironMat);
            chain.position.y = 0.32;
            const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.038, 10, 24), ironMat);
            wheel.rotation.x = Math.PI / 2;
            chand.add(chain, wheel);
            for (let c = 0; c < 6; c++) {
                const a = (c / 6) * Math.PI * 2;
                const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.16, 8), waxMat);
                cd.position.set(Math.cos(a) * 0.68, 0.10, Math.sin(a) * 0.68);
                const fl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), flameGlowMat);
                fl.position.set(Math.cos(a) * 0.68, 0.21, Math.sin(a) * 0.68);
                chand.add(cd, fl);
            }
            this.cabinGroup.add(chand);
        }

        // Two Detailed Tavern Guest Round Tables with Stools, Ale Tankards, Golden Goblets, Bread Loaves & Feast Platters
        const mugFoamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 });
        const roastMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.46 });
        const breadMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 });
        for (const [gx, gz] of [[-4.15, 2.35], [4.05, 2.45]]) {
            const guestTbl = new THREE.Group();
            guestTbl.position.set(gx, 0, gz);
            const gTop = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.84, 0.11, 24), darkOakMat);
            gTop.position.y = 0.78;
            gTop.castShadow = true;
            const gTrim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.022, 8, 24), goldMat);
            gTrim.rotation.x = Math.PI / 2;
            gTrim.position.y = 0.80;
            const gPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.76, 14), darkOakMat);
            gPedestal.position.y = 0.38;
            const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.035, 18), goldMat);
            platter.position.set(-0.08, 0.85, 0);
            const roast = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 8, 12), roastMat);
            roast.rotation.z = Math.PI / 2;
            roast.position.set(-0.08, 0.92, 0);
            const bread = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 8, 10), breadMat);
            bread.rotation.z = Math.PI / 2;
            bread.rotation.y = 0.6;
            bread.position.set(0.26, 0.88, -0.18);
            const goblet = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.032, 0.15, 12), goldMat);
            goblet.position.set(0.24, 0.91, 0.22);
            const tblCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.040, 0.16, 10), waxMat);
            tblCandle.position.set(-0.30, 0.91, -0.24);
            const tblFlame = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), flameGlowMat);
            tblFlame.position.set(-0.30, 1.02, -0.24);
            guestTbl.add(gTop, gTrim, gPedestal, platter, roast, bread, goblet, tblCandle, tblFlame);
            for (let s = 0; s < 3; s++) {
                const ang = (s / 3) * Math.PI * 2 + 0.4;
                const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.46, 14), darkOakMat);
                stool.position.set(Math.cos(ang) * 1.12, 0.23, Math.sin(ang) * 1.12);
                stool.castShadow = true;
                const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.17, 12), darkOakMat);
                mug.position.set(Math.cos(ang) * 0.54, 0.92, Math.sin(ang) * 0.54);
                const mugBand = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.008, 6, 12), goldMat);
                mugBand.rotation.x = Math.PI / 2;
                mugBand.position.set(Math.cos(ang) * 0.54, 0.92, Math.sin(ang) * 0.54);
                const foam = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mugFoamMat);
                foam.position.set(Math.cos(ang) * 0.54, 1.01, Math.sin(ang) * 0.54);
                guestTbl.add(stool, mug, mugBand, foam);
            }
            this.cabinGroup.add(guestTbl);
        }

        const barCounter = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.12, 3.6), darkOakMat);
        barCounter.position.set(4.65, 0.56, -0.9);
        barCounter.castShadow = true;
        this.cabinGroup.add(barCounter);

        // Bar Counter Tankards & Glowing Potion/Vintage Bottle Shelf behind the Bar
        const bottleColors = [0x10b981, 0xf59e0b, 0xef4444, 0x3b82f6, 0xa855f7];
        const bottleRack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.35, 2.65), darkOakMat);
        bottleRack.position.set(6.12, 1.85, -0.95);
        this.cabinGroup.add(bottleRack);
        for (let row = 0; row < 2; row++) {
            for (let b = 0; b < 5; b++) {
                const bMat = new THREE.MeshStandardMaterial({
                    color: bottleColors[(row + b) % bottleColors.length],
                    emissive: bottleColors[(row + b) % bottleColors.length],
                    emissiveIntensity: 0.28,
                    roughness: 0.18,
                    metalness: 0.15
                });
                const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.26, 10), bMat);
                bottle.position.set(5.98, 1.46 + row * 0.54, -1.85 + b * 0.45);
                this.cabinGroup.add(bottle);
            }
        }

        const kegMat = new THREE.MeshStandardMaterial({ color: 0x78441c, roughness: 0.72 });
        for (let r = 0; r < 2; r++) {
            for (let k = 0; k < 3; k++) {
                const keg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.64, 16), kegMat);
                keg.rotation.z = Math.PI / 2;
                keg.position.set(5.65, 0.42 + r * 0.58, -2.0 + k * 0.85);
                keg.castShadow = true;
                this.cabinGroup.add(keg);
            }
        }

        const exitThreshold = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.06, 0.98),
            new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e40af, emissiveIntensity: 0.28, roughness: 0.72 })
        );
        exitThreshold.position.set(0, 0.03, 4.15);
        exitThreshold.userData = { isPortal: "yard" };
        this.cabinGroup.add(exitThreshold);
    }

    /* ================= 2B. 3D Elf Hero's Cozy Manor Home Across the Bridge ("home") ================= */

    _buildElfHeroHomeInterior() {
        this.homeGroup = new THREE.Group();
        this.homeGroup.visible = false;
        this.scene.add(this.homeGroup);

        const homePlankTex = makeDarkOakPlankTexture("#6b3f21", "#2b1609");
        const floorMat = new THREE.MeshStandardMaterial({ map: homePlankTex, bumpMap: homePlankTex, bumpScale: 0.02, roughness: 0.64 });
        const plasterTex = makeHalfTimberPlasterTexture();
        const makeFadeWallMat = () => new THREE.MeshStandardMaterial({
            map: plasterTex,
            bumpMap: plasterTex,
            bumpScale: 0.025,
            roughness: 0.78,
            transparent: true,
            opacity: 1.0
        });
        const homeAshlarTex = makeAshlarMasonryTexture();
        const stoneMat = new THREE.MeshStandardMaterial({ map: homeAshlarTex, bumpMap: homeAshlarTex, bumpScale: 0.035, roughness: 0.82 });
        const oakMat = new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.64 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.84 });
        const crimsonRugMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.86 });
        const innerGoldRugMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.84 });
        const windowGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.75, roughness: 0.18 });

        const floor = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.5, 11.4), floorMat);
        floor.position.set(0, -0.25, 0.4);
        floor.receiveShadow = true;
        this.homeGroup.add(floor);
        this.homeWalkFloor = floor;

        const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.03, 36), goldMat);
        rugOuter.position.set(-0.4, 0.015, 0.35);
        const rugMid = new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.036, 36), crimsonRugMat);
        rugMid.position.set(-0.4, 0.018, 0.35);
        const rugCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.041, 36), innerGoldRugMat);
        rugCenter.position.set(-0.4, 0.021, 0.35);
        this.homeGroup.add(rugOuter, rugMid, rugCenter);

        const backMat = makeFadeWallMat();
        const leftMat = makeFadeWallMat();
        const rightMat = makeFadeWallMat();
        const frontMat = makeFadeWallMat();
        this.homeWallFaders = [
            { mat: backMat, nx: 0, nz: -1 },
            { mat: leftMat, nx: -1, nz: 0 },
            { mat: rightMat, nx: 1, nz: 0 },
            { mat: frontMat, nx: 0, nz: 1 }
        ];

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.2, 3.8, 0.36), backMat);
        backWall.position.set(0, 1.9, -5.02);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), leftMat);
        leftWall.position.set(-8.42, 1.9, 0.4);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), rightMat);
        rightWall.position.set(8.42, 1.9, 0.4);
        const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 0.36), frontMat);
        frontWallL.position.set(-5.0, 1.9, 5.92);
        const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 0.36), frontMat);
        frontWallR.position.set(5.0, 1.9, 5.92);
        const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 0.36), frontMat);
        frontHeader.position.set(0, 3.2, 5.92);
        this.homeGroup.add(backWall, leftWall, rightWall, frontWallL, frontWallR, frontHeader);

        for (const wx of [-3.65, 1.65]) {
            const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.32, 0.12), oakMat);
            wFrame.position.set(wx, 2.25, -4.82);
            const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.10, 0.14), windowGlowMat);
            wPane.position.set(wx, 2.25, -4.81);
            this.homeGroup.add(wFrame, wPane);
        }

        const homeHearth = new THREE.Group();
        homeHearth.position.set(-6.25, 0, -1.05);
        const hStone = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.3, 2.1), stoneMat);
        hStone.position.y = 1.15;
        hStone.castShadow = true;
        const hChimney = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.45, 1.45), stoneMat);
        hChimney.position.set(-0.08, 3.0, 0);
        const hBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.05, 1.3), new THREE.MeshStandardMaterial({ color: 0x18100c }));
        hBox.position.set(0.34, 0.56, 0);
        homeHearth.add(hStone, hChimney, hBox);
        for (let i = 0; i < 3; i++) {
            const fl = new THREE.Mesh(
                new THREE.ConeGeometry(0.20, 0.62, 12),
                new THREE.MeshBasicMaterial({ color: i === 1 ? 0xfef08a : 0xff7b00 })
            );
            fl.position.set(0.45, 0.36, -0.32 + i * 0.32);
            homeHearth.add(fl);
            this.homeFireFlames.push({ mesh: fl, phase: i * 1.9 });
        }
        this.homeGroup.add(homeHearth);

        const shelf = new THREE.Group();
        shelf.position.set(-1.85, 0, -4.35);
        shelf.rotation.y = Math.PI / 2;
        const shelfBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.35, 2.15), oakMat);
        shelfBody.position.y = 1.18;
        shelfBody.castShadow = true;
        shelf.add(shelfBody);
        const bookColors = [0x991b1b, 0x1d4ed8, 0x047857, 0xb45309, 0x6d28d9];
        for (let row = 0; row < 3; row++) {
            for (let b = 0; b < 5; b++) {
                const bk = new THREE.Mesh(
                    new THREE.BoxGeometry(0.26, 0.36, 0.14),
                    new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length], roughness: 0.58 })
                );
                bk.position.set(-0.32, 0.62 + row * 0.64, -0.68 + b * 0.32);
                shelf.add(bk);
            }
        }
        // Alchemical Glowing Potion Flasks & Crystal Astrolabe Globe atop the Home Study Shelf
        const flaskColors = [0x38bdf8, 0xc084fc, 0x34d399];
        flaskColors.forEach((col, idx) => {
            const fMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.16 });
            const flask = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fMat);
            flask.position.set(0, 2.46, -0.52 + idx * 0.52);
            const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 8), goldMat);
            neck.position.set(0, 2.58, -0.52 + idx * 0.52);
            shelf.add(flask, neck);
        });
        this.homeGroup.add(shelf);

        // Quel'Thalas Crimson & Gold Tapestries on the Manor Back Wall
        for (const tx of [-5.55, 3.35]) {
            const tapRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.32, 10), goldMat);
            tapRod.rotation.z = Math.PI / 2;
            tapRod.position.set(tx, 2.95, -4.80);
            const tapCloth = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.72, 0.05), crimsonRugMat);
            tapCloth.position.set(tx, 2.08, -4.81);
            const tapSun = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 20), goldMat);
            tapSun.position.set(tx, 2.16, -4.77);
            this.homeGroup.add(tapRod, tapCloth, tapSun);
        }

        // Glowing Inlaid Golden Sunwell Floor Rune Circle beneath the Arcane Attribute Altar
        const runeGlowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.68 });
        this.homeFloorRuneRing = new THREE.Group();
        this.homeFloorRuneRing.position.set(-0.25, 0.032, -2.35);
        const outerRune = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.26, 36), runeGlowMat);
        outerRune.rotation.x = -Math.PI / 2;
        const innerRune = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.82, 24), runeGlowMat);
        innerRune.rotation.x = -Math.PI / 2;
        this.homeFloorRuneRing.add(outerRune, innerRune);
        for (let r = 0; r < 6; r++) {
            const ang = (r / 6) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.42), runeGlowMat);
            spoke.position.set(Math.cos(ang) * 0.98, 0, Math.sin(ang) * 0.98);
            spoke.rotation.y = -ang;
            this.homeFloorRuneRing.add(spoke);
        }
        this.homeGroup.add(this.homeFloorRuneRing);

        // Cozy Elven Tea Side-Table with Porcelain Teapot & Cups beside the Reclining Lounge Chair
        const teaTable = new THREE.Group();
        teaTable.position.set(-4.18, 0, -0.92);
        const ttTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 0.07, 18), oakMat);
        ttTop.position.y = 0.58;
        const ttLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 0.56, 12), oakMat);
        ttLeg.position.y = 0.28;
        const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.1 });
        const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), porcelainMat);
        teapot.position.set(-0.06, 0.71, -0.04);
        const teapotLid = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.06, 10), goldMat);
        teapotLid.position.set(-0.06, 0.84, -0.04);
        const teacup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.08, 12), porcelainMat);
        teacup.position.set(0.15, 0.66, 0.10);
        teaTable.add(ttTop, ttLeg, teapot, teapotLid, teacup);
        this.homeGroup.add(teaTable);

        // 1. Interactive 3D Arcane Attribute Mirror Stand
        this.homeAltarGroup = buildHomeAttributeAltar3D();
        this.homeAltarGroup.position.set(-0.25, 0, -2.35);
        this.homeGroup.add(this.homeAltarGroup);
        this._registerHomeProp(
            "attributes",
            this.homeAltarGroup,
            new THREE.Vector3(-0.25, 0, -1.02),
            new THREE.Vector3(-0.25, -0.10, -1.82),
            "奥术属性星盘台",
            ""
        );

        // 2. Interactive 3D Reclining Lounge Chair
        this.homeChairGroup = buildHomeLoungeChair3D();
        this.homeChairGroup.position.set(-2.95, 0, -0.55);
        this.homeChairGroup.rotation.y = 0.28;
        this.homeGroup.add(this.homeChairGroup);
        this._registerHomeProp(
            "chair",
            this.homeChairGroup,
            new THREE.Vector3(-1.88, 0, -0.35),
            new THREE.Vector3(-2.95, -0.06, 0.42),
            "壁炉软垫躺椅",
            ""
        );

        // 3. Interactive 3D Pettable Silver-Shaded Housecat Mimi
        this.homeCatGroup = buildHomePetCat3D();
        this.homeCatGroup.position.set(1.15, 0, 0.22);
        this.homeCatGroup.rotation.y = -0.32;
        this.homeGroup.add(this.homeCatGroup);
        this._registerHomeProp(
            "cat",
            this.homeCatGroup,
            new THREE.Vector3(0.45, 0, 0.68),
            new THREE.Vector3(1.15, -0.08, 0.88),
            "家养灵猫·咪咪",
            ""
        );

        // 4. Interactive 3D Covered Wooden Wagon Stall + Bearded Green-Shirt Daily Chronicle Merchant NPC
        this.homeChronicleStallGroup = buildHomeChronicleStallAndNpc3D();
        this.homeChronicleStallGroup.position.set(4.35, 0, -1.65);
        this.homeChronicleStallGroup.rotation.y = -0.38;
        this.homeGroup.add(this.homeChronicleStallGroup);
        this._registerHomeProp(
            "calendar",
            this.homeChronicleStallGroup,
            new THREE.Vector3(3.25, 0, 0.05),
            new THREE.Vector3(4.25, -0.08, -0.60),
            "博丁 <每日记事>",
            "点击打开日历"
        );

        this.catSpeechEl = document.createElement("div");
        this.catSpeechEl.className = "cat3d-speech-bubble is-hidden";
        this.labelsLayer.appendChild(this.catSpeechEl);

        const homeExitMat = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.06, 0.98),
            new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0xd97706, emissiveIntensity: 0.30, roughness: 0.70 })
        );
        homeExitMat.position.set(0, 0.03, 4.10);
        homeExitMat.userData = { isPortal: "yard_from_bridge" };
        this.homeGroup.add(homeExitMat);
    }

    _registerHomeProp(action, group, approachPos, labelWorldPos, titleText, subText) {
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "char3d-floating-label is-npc";
        wrap.dataset.homeAction = action;
        wrap.style.display = "none";

        const nameSpan = document.createElement("span");
        nameSpan.className = "char3d-name";
        nameSpan.textContent = titleText;
        const subSpan = document.createElement("span");
        subSpan.className = "char3d-sub";
        subSpan.textContent = subText;
        subSpan.classList.toggle("is-hidden", !subText);
        wrap.append(nameSpan, subSpan);

        wrap.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.walkToAndInteractHomeProp(action);
        });
        this.labelsLayer.appendChild(wrap);

        this.homeInteractables.set(action, {
            action,
            group,
            approachPos,
            labelWorldPos,
            labelWrap: wrap,
            nameSpan,
            subSpan
        });
    }

    /* ================= 3. Instantiate 3D Night Elf Archmage Protagonist & 3 WoW 3D NPCs ================= */

    _buildCharacters() {
        this.activeProtagonistRole = "hero";
        this.heroCat = new THREE.Group();
        this.elfHeroModel = buildMaleElfHero3D();
        this.cloudMentorModel = buildCloudMentor3D();
        this.cloudMentorModel.visible = false;
        this.heroCat.add(this.elfHeroModel, this.cloudMentorModel);
        this.heroCat.userData = this.elfHeroModel.userData;

        this.riderTigerMount = buildArmoredFrostsaber3D();
        this.riderTigerMount.visible = false;
        this.heroCat.add(this.riderTigerMount);

        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.labelsLayer.appendChild(this.heroLabelEl);

        // 1000-Gold Virtual Mount Parked in South-Bank Flower Meadow (at x = 8.2, z = 20.4!)
        this.yardTigerProp = buildArmoredFrostsaber3D();
        this.yardTigerProp.position.set(8.2, 0, 20.4);
        this.yardTigerProp.rotation.y = -0.48;
        this.yardTigerProp.visible = false;
        this.yardTigerProp.traverse((c) => {
            if (c.isMesh) c.userData.isTigerMount = true;
        });
        this.yardGroup.add(this.yardTigerProp);

        this.yardTigerLabelEl = document.createElement("button");
        this.yardTigerLabelEl.type = "button";
        this.yardTigerLabelEl.className = "char3d-floating-label is-npc has-turnin";
        this.yardTigerLabelEl.style.display = "none";
        this.yardTigerLabelEl.innerHTML = `<span class="char3d-name">迅捷暗夜战虎</span><span class="char3d-sub">点击骑乘</span>`;
        this.yardTigerLabelEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.walkToAndMountTiger();
        });
        this.labelsLayer.appendChild(this.yardTigerLabelEl);

        // 3D NPC 1: Marshal Commander Dughan (Inside Lion's Pride Inn)
        const marshalGroup = buildMarshalCommanderNpc3D();
        marshalGroup.position.set(0.0, 0, -1.25);
        const marshalMarker = buildQuestMarker3D();
        marshalMarker.position.set(0, 2.22, 0);
        marshalGroup.add(marshalMarker);
        this.cabinGroup.add(marshalGroup);
        this._registerNpc3D("commander", "cabin", marshalGroup, marshalMarker, new THREE.Vector3(0.0, 0, 0.25));

        // 3D NPC 2: Stormwind City Guard (At Goldshire Crossroads Plaza beside the Signpost!)
        const rangerGroup = buildElvenRangerNpc3D();
        rangerGroup.position.set(-2.4, 0, -1.2);
        rangerGroup.rotation.y = 0.34;
        const rangerMarker = buildQuestMarker3D();
        rangerMarker.position.set(0, 2.18, 0);
        rangerGroup.add(rangerMarker);
        this.yardGroup.add(rangerGroup);
        this._registerNpc3D("loremaster", "yard", rangerGroup, rangerMarker, new THREE.Vector3(-1.95, 0, 0.15));

        // 3D NPC 3: Dwarven Royal Quartermaster Bronzebeard (Up on the 3x-Separated Great-Tree Watchtower at 13.2, 2.33, -10.0!)
        const dwarfGroup = buildDwarfQuartermasterNpc3D();
        dwarfGroup.position.set(13.2, 2.33, -10.0);
        dwarfGroup.rotation.y = -0.52;
        const dwarfMarker = buildQuestMarker3D();
        dwarfMarker.position.set(0, 1.92, 0);
        dwarfMarker.userData.setMode("gift");
        dwarfGroup.add(dwarfMarker);
        this.yardGroup.add(dwarfGroup);
        this._registerNpc3D("quartermaster", "yard", dwarfGroup, dwarfMarker, new THREE.Vector3(12.15, 0, -8.95));
    }

    _registerNpc3D(id, sceneName, group, marker, approachPos) {
        group.traverse((child) => {
            if (child.isMesh) {
                child.userData.npcId = id;
            }
        });

        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "char3d-floating-label is-npc";
        wrap.dataset.npcId = id;

        const nameSpan = document.createElement("span");
        nameSpan.className = "char3d-name";
        const subSpan = document.createElement("span");
        subSpan.className = "char3d-sub";
        wrap.append(nameSpan, subSpan);

        wrap.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.walkToAndInteractNpc(id);
        });
        this.labelsLayer.appendChild(wrap);

        this.npcEntries.set(id, {
            id,
            scene: sceneName,
            group,
            marker,
            approachPos,
            labelWrap: wrap,
            nameSpan,
            subSpan
        });
    }

    _buildClickIndicator() {
        const ringGeo = new THREE.RingGeometry(0.20, 0.34, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0 });
        this.clickRing = new THREE.Mesh(ringGeo, ringMat);
        this.clickRing.rotation.x = -Math.PI / 2;
        this.clickRing.position.y = 0.04;
        this.scene.add(this.clickRing);
        this._clickRingAge = 99;
    }

    /* ================= 4. Raycasting, Full 360° Orbit Rotation, 60fps WASD & Spacebar Jump ================= */

    _normalizeControlKey(codeOrKey) {
        const s = String(codeOrKey || "").toLowerCase();
        if (s === "keyw" || s === "w" || s === "arrowup") return "w";
        if (s === "keys" || s === "s" || s === "arrowdown") return "s";
        if (s === "keya" || s === "a" || s === "arrowleft") return "a";
        if (s === "keyd" || s === "d" || s === "arrowright") return "d";
        if (s === "keyq" || s === "q") return "q";
        if (s === "keye" || s === "e") return "e";
        return "";
    }

    setMoveKeyState(codeOrKey, isDown) {
        const k = this._normalizeControlKey(codeOrKey);
        if (!k) return;
        if (isDown) {
            this.pressedMoveKeys.add(k);
            if (k === "w" || k === "a" || k === "s" || k === "d") {
                if (this.isHeroLyingOnChair) {
                    this.standUpFromChair();
                }
                this.heroTarget = null;
                this.heroWaypointQueue = [];
                this.heroArriveCallback = null;
            }
        } else {
            this.pressedMoveKeys.delete(k);
        }
    }

    clearMoveKeys() {
        this.pressedMoveKeys.clear();
        this.keyVelX = 0;
        this.keyVelZ = 0;
    }

    triggerHeroJump() {
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        // Allow responsive jump when on or very close to the ground
        if (this.heroJumpY > 0.08) return false;
        this.heroJumpY = Math.max(0.01, this.heroJumpY);
        this.heroJumpVel = this.isHeroMountedOnTiger ? 8.8 : 7.8;
        if (this.clickRing) {
            this.clickRing.position.set(this.heroPos.x, 0.05, this.heroPos.z);
            this._clickRingAge = 0;
        }
        return true;
    }

    _bindInteractions() {
        this.raycaster = new THREE.Raycaster();
        this.pointerNdc = new THREE.Vector2();

        let isDragging = false;
        let downX = 0;
        let downY = 0;
        let startYaw = 0;
        let startPitch = 0;

        const dom = this.renderer.domElement;

        dom.addEventListener("pointerdown", (ev) => {
            isDragging = true;
            downX = ev.clientX;
            downY = ev.clientY;
            startYaw = this.cameraYaw;
            startPitch = this.cameraPitch;
        });

        window.addEventListener("pointermove", (ev) => {
            if (!isDragging) return;
            const dx = ev.clientX - downX;
            const dy = ev.clientY - downY;
            if (Math.hypot(dx, dy) > 4) {
                // Full Unclamped 360° Horizontal Rotation + Smooth Vertical Pitch!
                this.cameraYaw = startYaw - dx * 0.0058;
                this.cameraPitch = Math.max(0.08, Math.min(1.08, startPitch + dy * 0.0035));
            }
        });

        window.addEventListener("pointerup", (ev) => {
            if (!isDragging) return;
            isDragging = false;
            const movedDist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
            if (movedDist <= 7 && ev.target === dom) {
                this._handleCanvasClick(ev);
            }
        });

        dom.addEventListener("wheel", (ev) => {
            ev.preventDefault();
            this.cameraDist = Math.max(3.4, Math.min(26.0, this.cameraDist + ev.deltaY * 0.0075));
        }, { passive: false });

        window.addEventListener("resize", () => this.resize());
        if (typeof ResizeObserver !== "undefined" && this.container) {
            this._resizeObserver = new ResizeObserver(() => this.resize());
            this._resizeObserver.observe(this.container);
        }
    }

    _getActiveSceneGroup() {
        if (this.currentSceneName === "cabin") return this.cabinGroup;
        if (this.currentSceneName === "home") return this.homeGroup;
        return this.yardGroup;
    }

    _getActiveWalkFloors() {
        if (this.currentSceneName === "cabin") return [this.cabinWalkFloor].filter(Boolean);
        if (this.currentSceneName === "home") return [this.homeWalkFloor].filter(Boolean);
        return [this.yardWalkFloor, this.southWalkFloor, ...(this.bridgeWalkMeshes || [])].filter(Boolean);
    }

    _handleCanvasClick(ev) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointerNdc.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this.pointerNdc.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

        this.raycaster.setFromCamera(this.pointerNdc, this.camera);

        const activeRoot = this._getActiveSceneGroup();
        const hits = this.raycaster.intersectObjects(activeRoot.children, true);

        for (const h of hits) {
            let obj = h.object;
            while (obj) {
                if (!obj.visible) break;
                if (obj.userData?.isTigerMount) {
                    this.walkToAndMountTiger();
                    return;
                }
                if (obj.userData?.npcId) {
                    this.walkToAndInteractNpc(obj.userData.npcId);
                    return;
                }
                if (obj.userData?.homeAction) {
                    this.walkToAndInteractHomeProp(obj.userData.homeAction);
                    return;
                }
                if (obj.userData?.isPortal) {
                    const targetScene = obj.userData.isPortal;
                    if (targetScene === "home" && this.currentSceneName === "yard") {
                        this.walkToSouthBankHomeDoorAndEnter();
                        return;
                    }
                    this.standUpFromChair();
                    const portalSpot = targetScene === "cabin"
                        ? new THREE.Vector3(-14.02, 0, -9.05)
                        : new THREE.Vector3(0, 0, 3.85);
                    this.walkHeroToPoint(portalSpot, () => {
                        if (typeof this.onTriggerPortal === "function") this.onTriggerPortal(targetScene);
                    });
                    return;
                }
                obj = obj.parent;
            }
        }

        const floorMeshes = this._getActiveWalkFloors();
        const floorHits = this.raycaster.intersectObjects(floorMeshes, false);
        if (floorHits.length > 0) {
            if (this.isHeroLyingOnChair) {
                this.standUpFromChair();
            }
            const pt = floorHits[0].point;
            const clamped = this._clampHeroPosition(pt.x, pt.z, true);
            this.clickRing.position.set(clamped.x, 0.04, clamped.z);
            this._clickRingAge = 0;
            this.walkHeroToPoint(clamped, () => this._checkProximityTriggers());
        }
    }

    walkAcrossBridgeToggle() {
        if (this.currentSceneName !== "yard") return;
        if (this.heroPos.z < 11.7) {
            // Cross southward over the Crystalbrook Bridge onto the 3x South-Bank Open Meadow!
            this.walkHeroToPoint(new THREE.Vector3(1.85, 0, 16.2));
        } else {
            // Cross northward over the bridge back to Goldshire Crossroads!
            this.walkHeroToPoint(new THREE.Vector3(1.85, 0, 7.2));
        }
    }

    walkToSouthBankHomeDoorAndEnter() {
        if (this.currentSceneName !== "yard") {
            if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
            return;
        }
        this.walkHeroToPoint(new THREE.Vector3(-10.05, 0, 24.65), () => {
            if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
        });
    }

    walkToAndMountTiger() {
        if (!this.ownsTigerMount || this.currentSceneName !== "yard") return;
        if (this.isHeroMountedOnTiger) {
            this.setTigerMountState({ owned: true, mounted: false });
            if (typeof this.onToggleTigerMount === "function") this.onToggleTigerMount(false);
            return;
        }
        this.walkHeroToPoint(new THREE.Vector3(7.35, 0, 20.4), () => {
            this.setTigerMountState({ owned: true, mounted: true });
            if (typeof this.onToggleTigerMount === "function") this.onToggleTigerMount(true);
        });
    }

    setTigerMountState({ owned = false, mounted = false } = {}) {
        this.ownsTigerMount = Boolean(owned);
        const canMountNow = this.ownsTigerMount && Boolean(mounted) && this.currentSceneName === "yard";
        this.isHeroMountedOnTiger = canMountNow;
        if (this.riderTigerMount) {
            this.riderTigerMount.visible = canMountNow;
        }
        if (this.yardTigerProp) {
            this.yardTigerProp.visible = this.ownsTigerMount && !canMountNow && this.currentSceneName === "yard";
        }
        if (!canMountNow && this.heroCat?.userData) {
            this.heroCat.userData.legs[0].rotation.z = 0;
            this.heroCat.userData.legs[1].rotation.z = 0;
        }
    }

    _clampHeroPosition(x, z, fromClick = false) {
        if (this.currentSceneName === "yard") {
            // 1. Bridge corridor over Crystalbrook River (9.85 < z < 13.55, bridge centered at x = 2.0)
            if (z > 9.85 && z < 13.55) {
                if (fromClick || Math.abs(x - 2.0) <= 1.55 || (this.heroPos.z > 9.78 && this.heroPos.z < 13.62)) {
                    return new THREE.Vector3(
                        Math.max(1.02, Math.min(2.98, x)),
                        0,
                        Math.max(9.85, Math.min(13.55, z))
                    );
                }
                const bankZ = this.heroPos.z >= 11.7 ? 13.58 : 9.82;
                return new THREE.Vector3(
                    Math.max(-52.0, Math.min(52.0, x)),
                    0,
                    bankZ
                );
            }

            // 2. 3x Expanded South-Bank Open Walkable Meadow Around Hero's Homestead Cottage (z >= 13.55)
            if (z >= 13.55) {
                let sx = Math.max(-52.0, Math.min(52.0, x));
                let sz = Math.max(13.55, Math.min(54.0, z));
                // Slide smoothly outside the solid walls of South-Bank Homestead Cottage (centered at -11.2, 22.8)
                if (sx > -13.05 && sx < -9.45 && sz > 21.15 && sz < 24.22) {
                    if (sz >= 23.45 || this.heroPos.z >= 24.15) {
                        sz = 24.25;
                    } else if (sx <= -11.2) {
                        sx = -13.08;
                    } else {
                        sx = -9.42;
                    }
                }
                return new THREE.Vector3(sx, 0, sz);
            }

            // 3. 3x Expanded North-Bank Goldshire & Elwynn Forest Terrain (z <= 9.85)
            let nx = Math.max(-52.0, Math.min(52.0, x));
            let nz = Math.max(-42.0, Math.min(9.85, z));

            // Slide around solid walls of Lion's Pride Inn (centered at -13.5, -11.5)
            if (nx > -16.85 && nx < -10.75 && nz > -13.35 && nz < -9.75) {
                if (this.heroPos.z >= -9.90) nz = -9.72;
                else if (nx < -13.8) nx = -16.88;
                else nx = -10.72;
            }
            // Slide around solid walls of Blacksmith Forge (centered at 16.8, 2.8)
            if (nx > 15.05 && nx < 18.55 && nz > 1.35 && nz < 4.25) {
                if (this.heroPos.x <= 15.2) nx = 15.02;
                else if (this.heroPos.z >= 4.1) nz = 4.28;
                else nz = 1.32;
            }
            // Slide smoothly around Great-Tree Watchtower Trunk (13.8, -10.6)
            const dxTree = nx - 13.8;
            const dzTree = nz - (-10.6);
            const distTree = Math.hypot(dxTree, dzTree);
            if (distTree < 1.28 && distTree > 0.001) {
                nx = 13.8 + (dxTree / distTree) * 1.28;
                nz = -10.6 + (dzTree / distTree) * 1.28;
            }
            // Slide smoothly around Goldshire Crossroads Stone Well (1.2, -3.4)
            const dxWell = nx - 1.2;
            const dzWell = nz - (-3.4);
            const distWell = Math.hypot(dxWell, dzWell);
            if (distWell < 1.18 && distWell > 0.001) {
                nx = 1.2 + (dxWell / distWell) * 1.18;
                nz = -3.4 + (dzWell / distWell) * 1.18;
            }
            return new THREE.Vector3(nx, 0, nz);
        }

        // Full-Screen Indoor Walkable Hall ("cabin" & "home")
        let ix = Math.max(-7.5, Math.min(7.5, x));
        let iz = Math.max(-3.85, Math.min(4.85, z));
        if (this.currentSceneName === "home" && ix > 2.85 && ix < 5.85 && iz < -0.55) {
            iz = -0.52;
        }
        return new THREE.Vector3(ix, 0, iz);
    }

    handleKeyStep(dx, dz) {
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        const speed = this.isHeroMountedOnTiger ? 0.58 : 0.38;
        const next = this._clampHeroPosition(this.heroPos.x + dx * speed, this.heroPos.z + dz * speed, false);
        if (Math.hypot(next.x - this.heroPos.x, next.z - this.heroPos.z) > 0.001) {
            this.heroFacingYaw = Math.atan2(next.x - this.heroPos.x, next.z - this.heroPos.z);
            this.heroPos.copy(next);
            this._manualWalkPulse = 0.25;
            this._checkProximityTriggers();
        }
    }

    walkHeroToPoint(targetVec3, onArrive = null) {
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        const finalTarget = targetVec3.clone();
        this.heroWaypointQueue = [];

        // Auto-route across the arched Crystalbrook Bridge (at x = 2.0, z = 9.85..13.55) whenever crossing between North & South Banks!
        if (this.currentSceneName === "yard") {
            const heroNorth = this.heroPos.z <= 9.95;
            const heroSouth = this.heroPos.z >= 13.45;
            const destNorth = finalTarget.z <= 9.95;
            const destSouth = finalTarget.z >= 13.45;

            if (heroNorth && destSouth) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(2.0, 0, 9.75),
                    new THREE.Vector3(2.0, 0, 13.65),
                    finalTarget
                );
            } else if (heroSouth && destNorth) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(2.0, 0, 13.65),
                    new THREE.Vector3(2.0, 0, 9.75),
                    finalTarget
                );
            } else if (!heroNorth && !heroSouth && (destNorth || destSouth)) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(2.0, 0, destSouth ? 13.65 : 9.75),
                    finalTarget
                );
            } else {
                this.heroWaypointQueue.push(finalTarget);
            }
        } else {
            this.heroWaypointQueue.push(finalTarget);
        }

        this.heroTarget = this.heroWaypointQueue.shift() || null;
        this.heroArriveCallback = onArrive;
    }

    walkToAndInteractNpc(npcId) {
        const entry = this.npcEntries.get(npcId);
        if (!entry) return;
        const finishInteract = () => {
            this.heroFacingYaw = Math.atan2(
                entry.group.position.x - this.heroPos.x,
                entry.group.position.z - this.heroPos.z
            );
            if (typeof this.onSelectNpc === "function") {
                this.onSelectNpc(npcId);
            }
        };
        const dist = Math.hypot(
            this.heroPos.x - entry.approachPos.x,
            this.heroPos.z - entry.approachPos.z
        );
        if (dist <= 0.75) {
            finishInteract();
        } else {
            this.walkHeroToPoint(entry.approachPos, finishInteract);
        }
    }

    walkToAndInteractHomeProp(action) {
        if (this.currentSceneName !== "home") return;
        const item = this.homeInteractables.get(action);
        if (!item) return;

        if (action === "chair" && this.isHeroLyingOnChair) {
            this.standUpFromChair();
            if (typeof this.onHomeAction === "function") {
                this.onHomeAction("chair", { isLying: false });
            }
            return;
        }

        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }

        const dist = Math.hypot(
            this.heroPos.x - item.approachPos.x,
            this.heroPos.z - item.approachPos.z
        );

        const finishInteract = () => {
            this.heroFacingYaw = Math.atan2(
                item.group.position.x - this.heroPos.x,
                item.group.position.z - this.heroPos.z
            );
            if (action === "chair") {
                this.setChairLyingState(true);
                if (typeof this.onHomeAction === "function") {
                    this.onHomeAction("chair", { isLying: true });
                }
            } else if (action === "cat") {
                this._heroPetArmTimer = 0.72;
                if (typeof this.onHomeAction === "function") {
                    this.onHomeAction("cat");
                }
            } else if (action === "attributes") {
                if (typeof this.onHomeAction === "function") {
                    this.onHomeAction("attributes");
                }
            } else if (action === "calendar") {
                if (typeof this.onHomeAction === "function") {
                    this.onHomeAction("calendar");
                }
            }
        };

        if (dist <= 0.50) {
            finishInteract();
        } else {
            this.walkHeroToPoint(item.approachPos, finishInteract);
        }
    }

    setChairLyingState(isLying) {
        this.isHeroLyingOnChair = Boolean(isLying);
        if (this.isHeroLyingOnChair) {
            this.heroTarget = null;
            this.heroArriveCallback = null;
            this.clearMoveKeys();
        } else if (this.heroCat) {
            this.heroCat.rotation.x = 0;
            this.heroCat.rotation.z = 0;
            this.heroCat.position.y = 0;
            const ud = this.heroCat.userData;
            if (ud?.headGroup) ud.headGroup.rotation.set(0, 0, 0);
            if (ud?.heroSword) ud.heroSword.visible = true;
            this.heroPos.set(-1.75, 0, -0.35);
            this.heroFacingYaw = 0.45;
        }
        const chairEntry = this.homeInteractables.get("chair");
        if (chairEntry) {
            chairEntry.subSpan.textContent = this.isHeroLyingOnChair ? "休憩中" : "";
            chairEntry.subSpan.classList.toggle("is-hidden", !this.isHeroLyingOnChair);
            chairEntry.labelWrap.classList.toggle("has-turnin", this.isHeroLyingOnChair);
        }
    }

    standUpFromChair() {
        if (!this.isHeroLyingOnChair) return;
        this.setChairLyingState(false);
    }

    triggerPetCatFeedback({ bubbleText = "喵呜～ ♥", isRare = false, subStatusText = "" } = {}) {
        this._catPetIsRare = Boolean(isRare);
        this._catPetAnimTimer = isRare ? 1.85 : 0.98;
        this._heroPetArmTimer = 0.72;

        if (this.catSpeechEl) {
            this.catSpeechEl.textContent = bubbleText;
            this.catSpeechEl.classList.toggle("is-rare", isRare);
            this.catSpeechEl.classList.remove("is-hidden");
            this._catSpeechHideTimer = isRare ? 3.8 : 2.1;
        }

        const catEntry = this.homeInteractables.get("cat");
        if (catEntry && subStatusText) {
            catEntry.subSpan.textContent = subStatusText;
            catEntry.subSpan.classList.remove("is-hidden");
        }

        if (this.homeGroup && this.homeCatGroup) {
            const count = isRare ? 7 : 3;
            for (let i = 0; i < count; i++) {
                const orb = new THREE.Mesh(
                    new THREE.OctahedronGeometry(isRare ? 0.085 : 0.065, 0),
                    new THREE.MeshBasicMaterial({
                        color: isRare ? (i % 2 === 0 ? 0xfacc15 : 0x38bdf8) : 0xfb7185,
                        transparent: true,
                        opacity: 0.95
                    })
                );
                orb.position.set(
                    this.homeCatGroup.position.x + (Math.random() - 0.5) * 0.55,
                    0.95 + Math.random() * 0.25,
                    this.homeCatGroup.position.z + (Math.random() - 0.5) * 0.45
                );
                this.homeGroup.add(orb);
                this.catHeartPuffs.push({
                    mesh: orb,
                    age: 0,
                    maxAge: isRare ? 1.55 : 1.05,
                    vx: (Math.random() - 0.5) * 0.35,
                    vy: 0.75 + Math.random() * 0.45
                });
            }
        }
    }

    _checkProximityTriggers() {
        if (this._portalCooldown <= 0) {
            if (this.currentSceneName === "yard") {
                if (this.heroPos.distanceTo(new THREE.Vector3(-14.02, 0, -9.35)) < 0.85) {
                    this._portalCooldown = 1.1;
                    this.clearMoveKeys();
                    if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("cabin");
                    return;
                }
                if (this.heroPos.distanceTo(new THREE.Vector3(-10.30, 0, 24.25)) < 0.85) {
                    this._portalCooldown = 1.1;
                    this.clearMoveKeys();
                    if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
                    return;
                }
            } else if (this.currentSceneName === "cabin") {
                if (this.heroPos.distanceTo(new THREE.Vector3(0, 0, 4.10)) < 0.75) {
                    this._portalCooldown = 1.1;
                    this.clearMoveKeys();
                    if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("yard");
                    return;
                }
            } else if (this.currentSceneName === "home") {
                if (this.heroPos.distanceTo(new THREE.Vector3(0, 0, 4.05)) < 0.75) {
                    this._portalCooldown = 1.1;
                    this.clearMoveKeys();
                    if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("yard_from_bridge");
                    return;
                }
            }
        }

        if (this._npcTriggerCooldown <= 0) {
            for (const entry of this.npcEntries.values()) {
                if (entry.scene !== this.currentSceneName) continue;
                const flatDist = Math.hypot(
                    this.heroPos.x - entry.approachPos.x,
                    this.heroPos.z - entry.approachPos.z
                );
                if (flatDist < 0.65) {
                    this._npcTriggerCooldown = 1.8;
                    this.clearMoveKeys();
                    if (typeof this.onSelectNpc === "function") this.onSelectNpc(entry.id);
                    break;
                }
            }
        }
    }

    setScene(sceneName, { spawnAtDoor = false, spawnFromBridge = false } = {}) {
        this.standUpFromChair();
        this.clearMoveKeys();
        this.heroJumpY = 0;
        this.heroJumpVel = 0;
        this._portalCooldown = 0.85;

        if (this.catSpeechEl) {
            this.catSpeechEl.classList.add("is-hidden");
        }

        if (sceneName === "cabin" || sceneName === "home") {
            this.currentSceneName = sceneName;
        } else {
            this.currentSceneName = "yard";
        }
        const isYard = this.currentSceneName === "yard";
        const isCabin = this.currentSceneName === "cabin";
        const isHome = this.currentSceneName === "home";

        if (this.yardGroup) this.yardGroup.visible = isYard;
        if (this.cabinGroup) this.cabinGroup.visible = isCabin;
        if (this.homeGroup) this.homeGroup.visible = isHome;

        if (this.scene) {
            this.scene.background = new THREE.Color(isYard ? 0x7cb2e8 : (isHome ? 0x1f140d : 0x1a120b));
            this.scene.fog.color.setHex(isYard ? 0xaad0ec : (isHome ? 0x261810 : 0x22170e));
            this.scene.fog.density = isYard ? 0.0024 : 0.0075;
        }
        if (this.fireplaceLight) {
            this.fireplaceLight.intensity = isYard ? 0 : 2.6;
        }
        if (this.lanternLight) {
            this.lanternLight.intensity = isYard ? 2.0 : 0;
        }
        if (this.sunLight) {
            this.sunLight.intensity = isYard ? 1.92 : (isHome ? 1.28 : 1.15);
        }

        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.cameraYaw = isYard ? 0.12 : 0.0;
        this.cameraPitch = isYard ? 0.22 : 0.34;

        if (isYard) {
            if (spawnFromBridge) {
                // Stepping out of your South-Bank House spawns on your South-Bank Open Meadow outside the front porch!
                this.heroPos.set(-9.55, 0, 25.45);
                this.heroFacingYaw = 0.62;
            } else if (spawnAtDoor) {
                // Stepping out of Lion's Pride Inn spawns on the Inn's flower-lined front lane!
                this.heroPos.set(-13.85, 0, -8.05);
                this.heroFacingYaw = 0.52;
            } else {
                // Default spawn at scenic Goldshire Crossroads Plaza
                this.heroPos.set(1.2, 0, 2.2);
                this.heroFacingYaw = -0.18;
            }
            this.cameraDist = 8.4;
        } else if (isHome) {
            this.heroPos.set(0.0, 0, 2.55);
            this.heroFacingYaw = Math.PI;
            this.cameraDist = 7.6;
        } else {
            this.heroPos.set(spawnAtDoor ? 0.0 : -1.1, 0, spawnAtDoor ? 2.75 : 1.45);
            this.heroFacingYaw = 0.15;
            this.cameraDist = 7.6;
        }

        this.setTigerMountState({
            owned: this.ownsTigerMount,
            mounted: isYard ? this.isHeroMountedOnTiger : false
        });

        if (this.heroCat) {
            this.heroCat.position.copy(this.heroPos);
            this.heroCat.rotation.set(0, this.heroFacingYaw, 0);
        }

        // Immediately snap indoor cutaway walls on scene entry so front blocking walls never flash or ghost!
        const initFaders = this.currentSceneName === "cabin"
            ? this.cabinWallFaders
            : (this.currentSceneName === "home" ? this.homeWallFaders : null);
        if (initFaders) {
            const sY = Math.sin(this.cameraYaw);
            const cY = Math.cos(this.cameraYaw);
            for (const w of initFaders) {
                const blocking = (w.nx * sY + w.nz * cY) > 0.22;
                w.mat.opacity = blocking ? 0.0 : 1.0;
                w.mat.visible = !blocking;
                w.mat.depthWrite = !blocking;
            }
        }
    }

    setProtagonistRole(roleName) {
        const nextRole = roleName === "mentor" ? "mentor" : "hero";
        const changed = this.activeProtagonistRole !== nextRole;
        this.activeProtagonistRole = nextRole;
        if (this.elfHeroModel && this.cloudMentorModel && this.heroCat) {
            const isMentor = nextRole === "mentor";
            this.elfHeroModel.visible = !isMentor;
            this.cloudMentorModel.visible = isMentor;
            this.heroCat.userData = isMentor ? this.cloudMentorModel.userData : this.elfHeroModel.userData;
            if (changed && this.clickRing) {
                this.clickRing.position.set(this.heroPos.x, 0.05, this.heroPos.z);
                this._clickRingAge = 0;
            }
        }
        if (this.heroLabelEl) {
            this.heroLabelEl.classList.toggle("is-mentor", nextRole === "mentor");
        }
    }

    syncState({ heroTitleText, activeRole = "hero", npcStatusList, ownsTigerMount = false }) {
        this.setProtagonistRole(activeRole);
        if (this.heroLabelEl) {
            this.heroLabelEl.textContent = heroTitleText;
        }
        if (Boolean(ownsTigerMount) !== this.ownsTigerMount) {
            this.setTigerMountState({
                owned: Boolean(ownsTigerMount),
                mounted: Boolean(ownsTigerMount) && this.isHeroMountedOnTiger
            });
        } else if (this.yardTigerProp) {
            this.yardTigerProp.visible = this.ownsTigerMount && !this.isHeroMountedOnTiger && this.currentSceneName === "yard";
        }
        for (const item of npcStatusList) {
            const entry = this.npcEntries.get(item.id);
            if (!entry) continue;
            entry.nameSpan.textContent = item.name;
            entry.subSpan.textContent = item.subStatus || "";
            entry.subSpan.classList.toggle("is-hidden", !item.subStatus);
            entry.marker.userData.setMode(item.markerMode);
            entry.labelWrap.classList.toggle("has-turnin", item.markerMode === "turnin");
        }
    }

    cycleCameraZoomPreset() {
        const presets = [
            { dist: 8.4, pitch: 0.22, shortLabel: "视角: 标准", desc: "已切换至【标准清晰视角】" },
            { dist: 4.1, pitch: 0.14, shortLabel: "视角: 特写", desc: "已拉近至【人物超清特写】：可近距离观赏角色五官、发丝与雕花装备细节！" },
            { dist: 14.2, pitch: 0.30, shortLabel: "视角: 全景", desc: "已拉远至【全景视野】：饱览闪金镇建筑群、远山雪峰与繁花溪流！" }
        ];
        this._zoomPresetIdx = ((this._zoomPresetIdx || 0) + 1) % presets.length;
        const p = presets[this._zoomPresetIdx];
        this.cameraDist = p.dist;
        this.cameraPitch = p.pitch;
        return p;
    }

    _detectFootstepSurface(x, z) {
        if (this.currentSceneName === "cabin" || this.currentSceneName === "home") {
            return "wood";
        }
        // Crystalbrook Stone Arch Bridge & Crossroads Cobblestone Compass Plaza
        if ((z > 9.65 && z < 13.75 && Math.abs(x - 2.0) <= 1.75) || Math.hypot(x - 1.2, z + 3.4) <= 3.95) {
            return "stone";
        }
        if (this._roadSamplePoints && this._roadSamplePoints.length > 0) {
            for (let i = 0; i < this._roadSamplePoints.length; i += 2) {
                const s = this._roadSamplePoints[i];
                const dx = x - s.pt.x;
                const dz = z - s.pt.z;
                if (dx * dx + dz * dz <= (s.halfW + 0.15) * (s.halfW + 0.15)) {
                    return "dirt";
                }
            }
        }
        return "grass";
    }

    resize() {
        if (!this.webglReady || !this.container) return;
        const W = Math.max(300, this.container.clientWidth);
        const H = Math.max(280, this.container.clientHeight);
        this.camera.aspect = W / H;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(W, H);
    }

    _animate() {
        if (!this.webglReady) return;
        if (this.isSoftwareWebGL) {
            setTimeout(() => requestAnimationFrame(() => this._animate()), 36);
        } else {
            requestAnimationFrame(() => this._animate());
        }

        const dt = Math.min(0.12, this.clock.getDelta());
        const elapsed = this.clock.elapsedTime;

        if (this._portalCooldown > 0) this._portalCooldown = Math.max(0, this._portalCooldown - dt);
        if (this._npcTriggerCooldown > 0) this._npcTriggerCooldown = Math.max(0, this._npcTriggerCooldown - dt);

        this._updateMaleElfAnimation(dt, elapsed);
        this._updateNpcsAnimation(elapsed);
        this._updateEnvironmentAnimation(dt, elapsed);
        this._updateCamera(dt);

        this.renderer.render(this.scene, this.camera);
        this._projectFloatingLabels();
    }

    _updateMaleElfAnimation(dt, elapsed) {
        if (!this.heroCat) return;
        const ud = this.heroCat.userData;

        // Smooth Q/E 360° Keyboard Camera Orbit Rotation
        const rotInput = (this.pressedMoveKeys.has("q") ? 1 : 0) - (this.pressedMoveKeys.has("e") ? 1 : 0);
        if (rotInput !== 0) {
            this.cameraYaw += rotInput * 2.15 * dt;
        }

        // Special Pose: Lying down relaxing on the 3D Lounge Chair inside Home!
        if (this.isHeroLyingOnChair && this.currentSceneName === "home") {
            const breath = Math.sin(elapsed * 1.85) * 0.016;
            this.heroCat.position.set(-2.92, 0.74 + breath, -0.42);
            this.heroCat.rotation.set(-1.32, 0.28, 0);
            if (ud.heroSword) ud.heroSword.visible = false;
            ud.bodyPivot.position.y = 0;
            ud.legs[0].rotation.x = 0.08;
            ud.legs[1].rotation.x = 0.04;
            ud.arms[0].rotation.x = 0.22;
            ud.arms[1].rotation.x = 0.20;
            ud.headGroup.rotation.set(0.46, Math.sin(elapsed * 0.85) * 0.06, 0);
            ud.cloakPivot.rotation.x = 0.04;
            return;
        }

        if (ud.heroSword && !ud.heroSword.visible) {
            ud.heroSword.visible = true;
        }
        this.heroCat.rotation.x = 0;
        this.heroCat.rotation.z = 0;
        ud.headGroup.rotation.x = 0;

        // 1. Buttery-Smooth 60fps Camera-Relative WASD Continuous Velocity Integration (Zero Key-Repeat Stutter!)
        const fwdInput = (this.pressedMoveKeys.has("w") ? 1 : 0) - (this.pressedMoveKeys.has("s") ? 1 : 0);
        const rightInput = (this.pressedMoveKeys.has("d") ? 1 : 0) - (this.pressedMoveKeys.has("a") ? 1 : 0);

        let targetVx = 0;
        let targetVz = 0;
        if (fwdInput !== 0 || rightInput !== 0) {
            const sinY = Math.sin(this.cameraYaw);
            const cosY = Math.cos(this.cameraYaw);
            // Camera sits at (+sinY, +cosY) looking toward focus -> forward into screen is (-sinY, -cosY), right is (+cosY, -sinY)
            let dirX = -sinY * fwdInput + cosY * rightInput;
            let dirZ = -cosY * fwdInput - sinY * rightInput;
            const len = Math.hypot(dirX, dirZ) || 1;
            dirX /= len;
            dirZ /= len;
            const maxSpeed = this.isHeroMountedOnTiger ? 14.2 : 8.4;
            targetVx = dirX * maxSpeed;
            targetVz = dirZ * maxSpeed;
        }

        const velBlend = 1 - Math.exp(-22 * dt);
        this.keyVelX += (targetVx - this.keyVelX) * velBlend;
        this.keyVelZ += (targetVz - this.keyVelZ) * velBlend;
        const keySpeed = Math.hypot(this.keyVelX, this.keyVelZ);

        let isRunning = false;

        if (keySpeed > 0.12) {
            isRunning = true;
            const next = this._clampHeroPosition(
                this.heroPos.x + this.keyVelX * dt,
                this.heroPos.z + this.keyVelZ * dt,
                false
            );
            const movedX = next.x - this.heroPos.x;
            const movedZ = next.z - this.heroPos.z;
            this.heroPos.copy(next);
            if (fwdInput !== 0 || rightInput !== 0) {
                this.heroFacingYaw = Math.atan2(this.keyVelX, this.keyVelZ);
            } else if (Math.hypot(movedX, movedZ) > 0.001) {
                this.heroFacingYaw = Math.atan2(movedX, movedZ);
            }
            if (fwdInput !== 0 || rightInput !== 0) {
                this._checkProximityTriggers();
            }
        } else {
            this.keyVelX = 0;
            this.keyVelZ = 0;

            if (this.heroTarget) {
                const diff = new THREE.Vector3().subVectors(this.heroTarget, this.heroPos);
                diff.y = 0;
                const dist = diff.length();
                if (dist < 0.11) {
                    this.heroPos.copy(this.heroTarget);
                    if (this.heroWaypointQueue && this.heroWaypointQueue.length > 0) {
                        this.heroTarget = this.heroWaypointQueue.shift();
                    } else {
                        this.heroTarget = null;
                        const cb = this.heroArriveCallback;
                        this.heroArriveCallback = null;
                        if (typeof cb === "function") cb();
                    }
                } else {
                    isRunning = true;
                    const moveSpeed = this.isHeroMountedOnTiger ? 13.5 : 8.0;
                    const step = Math.min(dist, moveSpeed * dt);
                    diff.normalize();
                    this.heroPos.addScaledVector(diff, step);
                    this.heroFacingYaw = Math.atan2(diff.x, diff.z);
                }
            } else if (this._manualWalkPulse > 0) {
                isRunning = true;
                this._manualWalkPulse -= dt;
            }
        }

        // 2. Spacebar Jump Vertical Physics Integration!
        if (this.heroJumpY > 0 || this.heroJumpVel !== 0) {
            this.heroJumpY += this.heroJumpVel * dt;
            this.heroJumpVel -= 21.0 * dt;
            if (this.heroJumpY <= 0) {
                this.heroJumpY = 0;
                this.heroJumpVel = 0;
            }
        }
        const isAirborne = this.heroJumpY > 0.05;
        if (this._wasAirborne && !isAirborne && typeof this.onFootstep === "function") {
            this.onFootstep({
                surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                isMounted: Boolean(this.isHeroMountedOnTiger && this.currentSceneName === "yard")
            });
        }
        this._wasAirborne = isAirborne;

        // 3. Smooth Bridge Arch Elevation Across Crystalbrook Bridge (x = 2.0, z = 9.75 .. 13.65)
        let bridgeY = 0;
        if (this.currentSceneName === "yard" && this.heroPos.z > 9.75 && this.heroPos.z < 13.65 && Math.abs(this.heroPos.x - 2.0) <= 1.55) {
            const norm = Math.max(-1, Math.min(1, (this.heroPos.z - 11.7) / 1.95));
            bridgeY = Math.max(0, Math.cos(norm * (Math.PI / 2)) * 0.36);
        }

        this.heroCat.position.x = this.heroPos.x;
        this.heroCat.position.y = bridgeY + this.heroJumpY;
        this.heroCat.position.z = this.heroPos.z;

        let angleDiff = this.heroFacingYaw - this.heroCat.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.heroCat.rotation.y += angleDiff * Math.min(1, dt * 16);

        if (ud.staffCrystal) {
            ud.staffCrystal.rotation.y = elapsed * 2.4;
            ud.staffCrystal.position.y = 1.27 + Math.sin(elapsed * 3.6) * 0.025;
        }
        if (ud.staffHalo) {
            ud.staffHalo.rotation.x = Math.sin(elapsed * 1.9) * 0.45;
            ud.staffHalo.rotation.y = elapsed * 1.8;
        }
        if (ud.mentorAuraRing) {
            ud.mentorAuraRing.rotation.y = elapsed * 0.95;
        }

        // Mounted on 1000-Gold Armored Saber-Tooth Tiger Pose, Gallop & Mid-Air Leap!
        if (this.isHeroMountedOnTiger && this.riderTigerMount && this.currentSceneName === "yard") {
            const tud = this.riderTigerMount.userData;
            if (isAirborne) {
                const pitchLeap = Math.max(-0.28, Math.min(0.32, -this.heroJumpVel * 0.032));
                this.riderTigerMount.rotation.x = pitchLeap;
                tud.legs[0].rotation.x = -0.65;
                tud.legs[1].rotation.x = -0.58;
                tud.legs[2].rotation.x = 0.62;
                tud.legs[3].rotation.x = 0.56;
                tud.bodyPivot.position.y = 0.06;
                ud.bodyPivot.position.y = 0.44;
            } else {
                this.riderTigerMount.rotation.x = 0;
                if (isRunning) {
                    tud.walkCycle += dt * 17.5;
                    const tigerStepIdx = Math.floor(tud.walkCycle / Math.PI);
                    if (tigerStepIdx !== this._lastTigerStrideIdx) {
                        this._lastTigerStrideIdx = tigerStepIdx;
                        if (typeof this.onFootstep === "function") {
                            this.onFootstep({
                                surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                                isMounted: true
                            });
                        }
                    }
                    const gallop = Math.sin(tud.walkCycle) * 0.64;
                    tud.legs[0].rotation.x = gallop;
                    tud.legs[1].rotation.x = gallop * 0.78;
                    tud.legs[2].rotation.x = -gallop;
                    tud.legs[3].rotation.x = -gallop * 0.82;
                    const bounce = Math.abs(Math.sin(tud.walkCycle)) * 0.09;
                    tud.bodyPivot.position.y = bounce;
                    tud.tailPivot.rotation.z = Math.sin(tud.walkCycle * 1.4) * 0.35;
                    ud.bodyPivot.position.y = 0.40 + bounce;
                } else {
                    for (const tl of tud.legs) tl.rotation.x *= 0.82;
                    const idleBreath = Math.sin(elapsed * 2.3) * 0.018;
                    tud.bodyPivot.position.y = idleBreath;
                    tud.headPivot.rotation.y = Math.sin(elapsed * 0.9) * 0.08;
                    tud.tailPivot.rotation.z = Math.sin(elapsed * 2.6) * 0.22;
                    ud.bodyPivot.position.y = 0.40 + idleBreath;
                }
            }
            ud.legs[0].position.y = 1.00;
            ud.legs[1].position.y = 1.00;
            ud.legs[0].rotation.z = -0.36;
            ud.legs[1].rotation.z = 0.36;
            ud.legs[0].rotation.x = -0.44;
            ud.legs[1].rotation.x = -0.44;
            ud.arms[0].rotation.x = -0.52;
            ud.arms[1].rotation.x = isAirborne ? -0.62 : -0.26;
            ud.cloakPivot.rotation.x = (isRunning || isAirborne) ? 0.54 : 0.16;
            return;
        }

        ud.legs[0].position.y = 0.60;
        ud.legs[1].position.y = 0.60;
        ud.legs[0].rotation.z = 0;
        ud.legs[1].rotation.z = 0;

        if (isAirborne) {
            // Expressive Night Elf Mage Mid-Air Jump Posture!
            ud.legs[0].rotation.x = 0.46;
            ud.legs[1].rotation.x = -0.34;
            ud.arms[0].rotation.x = -0.88;
            ud.arms[1].rotation.x = -0.68;
            ud.bodyPivot.position.y = 0.04;
            ud.cloakPivot.rotation.x = 0.62;
        } else if (isRunning) {
            ud.walkCycle += dt * 13.8;
            const strideHalfIdx = Math.floor(ud.walkCycle / Math.PI);
            if (strideHalfIdx !== this._lastStrideHalfIdx) {
                this._lastStrideHalfIdx = strideHalfIdx;
                if (typeof this.onFootstep === "function") {
                    this.onFootstep({
                        surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                        isMounted: false
                    });
                }
            }
            const stride = Math.sin(ud.walkCycle) * 0.58;
            ud.legs[0].rotation.x = stride;
            ud.legs[1].rotation.x = -stride;
            ud.arms[0].rotation.x = -stride * 0.64;
            ud.arms[1].rotation.x = -0.18 + stride * 0.28;
            ud.bodyPivot.position.y = Math.abs(Math.sin(ud.walkCycle)) * 0.075;
            ud.cloakPivot.rotation.x = 0.42 + Math.abs(Math.sin(ud.walkCycle)) * 0.22;
        } else {
            ud.legs[0].rotation.x *= 0.82;
            ud.legs[1].rotation.x *= 0.82;
            if (this._heroPetArmTimer > 0) {
                this._heroPetArmTimer -= dt;
                ud.arms[0].rotation.x = -0.85 + Math.sin(elapsed * 16) * 0.22;
            } else {
                ud.arms[0].rotation.x = Math.sin(elapsed * 1.9) * 0.05;
            }
            ud.arms[1].rotation.x = -0.22 + Math.sin(elapsed * 1.9) * 0.04;
            ud.bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.02;
            ud.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.06;
            ud.cloakPivot.rotation.x = 0.10 + Math.sin(elapsed * 2.0) * 0.05;
        }
    }

    _updateNpcsAnimation(elapsed) {
        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) continue;

            entry.marker.rotation.y = elapsed * 1.9;
            entry.marker.position.y = (entry.id === "quartermaster" ? 1.92 : 2.20) + Math.sin(elapsed * 3.1) * 0.08;

            const ud = entry.group.userData;
            if (ud.bodyPivot) {
                ud.bodyPivot.position.y = Math.sin(elapsed * 2.1 + entry.id.length) * 0.024;
            }
            if (ud.headGroup) {
                const dx = this.heroPos.x - entry.group.position.x;
                const dz = this.heroPos.z - entry.group.position.z;
                if (Math.hypot(dx, dz) < 5.5) {
                    const worldAngle = Math.atan2(dx, dz) - entry.group.rotation.y;
                    const clamped = Math.max(-0.55, Math.min(0.55, Math.sin(worldAngle) * 0.55));
                    ud.headGroup.rotation.y += (clamped - ud.headGroup.rotation.y) * 0.08;
                } else {
                    ud.headGroup.rotation.y *= 0.94;
                }
            }
            if (entry.id === "quartermaster" && ud.giftGroup) {
                ud.giftGroup.position.y = 0.62 + Math.abs(Math.sin(elapsed * 2.8)) * 0.035;
            }
        }
    }

    _updateEnvironmentAnimation(dt, elapsed) {
        if (this.currentSceneName === "yard") {
            if (this.waterMesh) {
                this.waterMesh.position.y = -0.14 + Math.sin(elapsed * 2.1) * 0.018;
            }
            if (this.waterTex) {
                this.waterTex.offset.x = (elapsed * 0.045) % 1;
            }
            if (this.waterWheelMesh) {
                this.waterWheelMesh.rotation.z = -elapsed * 0.88;
            }
            if (this.koiFish) {
                for (const f of this.koiFish) {
                    const t = elapsed * f.speed + f.phase;
                    const nx = f.centerX + Math.sin(t) * f.radiusX;
                    const nz = 11.7 + Math.cos(t * 0.82) * 0.68;
                    const vx = Math.cos(t) * f.radiusX * f.speed;
                    const vz = -Math.sin(t * 0.82) * 0.68 * f.speed * 0.82;
                    f.group.position.x = nx;
                    f.group.position.z = nz;
                    f.group.rotation.y = Math.atan2(vx, vz) - Math.PI / 2;
                }
            }
            if (this.butterflies) {
                for (const bf of this.butterflies) {
                    const t = elapsed * bf.speed + bf.phase;
                    bf.group.position.x = bf.cx + Math.cos(t) * bf.radius;
                    bf.group.position.z = bf.cz + Math.sin(t * 1.15) * bf.radius;
                    bf.group.position.y = bf.baseY + Math.sin(elapsed * 3.4 + bf.phase) * 0.24;
                    bf.group.rotation.y = -t;
                    const flap = Math.sin(elapsed * 18.0 + bf.phase) * 0.86;
                    bf.wL.rotation.y = flap;
                    bf.wR.rotation.y = -flap;
                }
            }
            if (this.innSignBoard) {
                this.innSignBoard.rotation.z = Math.sin(elapsed * 1.8) * 0.09;
            }
            for (const m of this.arcaneMotes) {
                m.mesh.position.y = m.baseY + Math.sin(elapsed * 1.7 + m.phase) * 0.24;
            }
            for (const sp of this.smokePuffs) {
                const cycle = (elapsed * 0.30 + sp.offset) % 1;
                sp.mesh.position.y = 5.55 + cycle * 2.15;
                sp.mesh.position.x = -15.55 + Math.sin(cycle * 5) * 0.22;
                const s = 0.65 + cycle * 1.15;
                sp.mesh.scale.set(s, s, s);
                sp.mesh.material.opacity = (1 - cycle) * 0.52;
            }
            if (this.yardTigerProp && this.yardTigerProp.visible) {
                const tud = this.yardTigerProp.userData;
                tud.bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.018;
                tud.headPivot.rotation.y = Math.sin(elapsed * 1.05) * 0.14;
                tud.tailPivot.rotation.z = Math.sin(elapsed * 2.8) * 0.25;
            }
        } else if (this.currentSceneName === "cabin") {
            for (const fl of this.fireFlames) {
                const s = 0.82 + Math.sin(elapsed * 14 + fl.phase) * 0.24;
                fl.mesh.scale.set(1, s, 1);
            }
            if (this.fireplaceLight) {
                this.fireplaceLight.intensity = 2.4 + Math.sin(elapsed * 12) * 0.42;
            }
        } else if (this.currentSceneName === "home") {
            for (const fl of this.homeFireFlames) {
                const s = 0.84 + Math.sin(elapsed * 13 + fl.phase) * 0.22;
                fl.mesh.scale.set(1, s, 1);
            }
            if (this.fireplaceLight) {
                this.fireplaceLight.intensity = 2.3 + Math.sin(elapsed * 10) * 0.35;
            }
            if (this.homeFloorRuneRing) {
                this.homeFloorRuneRing.rotation.y = elapsed * 0.28;
            }
            if (this.homeAltarGroup?.userData) {
                const aud = this.homeAltarGroup.userData;
                if (aud.mirrorPivot) aud.mirrorPivot.position.y = 1.72 + Math.sin(elapsed * 2.2) * 0.06;
                if (aud.innerRuneRing) aud.innerRuneRing.rotation.z = elapsed * 0.9;
                if (aud.coreGem) aud.coreGem.rotation.y = elapsed * 1.8;
            }
            if (this.homeChronicleStallGroup?.userData) {
                const mud = this.homeChronicleStallGroup.userData;
                if (mud.npcBody) mud.npcBody.position.y = Math.sin(elapsed * 2.0) * 0.02;
                if (mud.npcHead) {
                    const dx = this.heroPos.x - 4.35;
                    const dz = this.heroPos.z - (-1.65);
                    const angle = Math.atan2(dx, dz) - (-0.38);
                    mud.npcHead.rotation.y = Math.max(-0.52, Math.min(0.52, Math.sin(angle) * 0.52));
                }
            }
            if (this.homeCatGroup?.userData) {
                const cud = this.homeCatGroup.userData;
                if (this._catPetAnimTimer > 0) {
                    this._catPetAnimTimer -= dt;
                    const boost = this._catPetIsRare ? 0.26 : 0.13;
                    cud.catPivot.position.y = 0.14 + Math.abs(Math.sin(elapsed * 16)) * boost;
                    cud.catHead.rotation.z = Math.sin(elapsed * 18) * 0.26;
                    cud.tailPivot.rotation.z = Math.sin(elapsed * 24) * 0.62;
                    if (this._catPetIsRare) {
                        cud.catPivot.rotation.y = Math.sin(elapsed * 10) * 0.35;
                    }
                } else {
                    cud.catPivot.position.y = 0.14 + Math.sin(elapsed * 2.4) * 0.012;
                    cud.catPivot.rotation.y *= 0.88;
                    cud.catHead.rotation.z = Math.sin(elapsed * 1.4) * 0.06;
                    cud.catHead.rotation.y = Math.sin(elapsed * 0.95) * 0.16;
                    cud.tailPivot.rotation.z = Math.sin(elapsed * 3.2) * 0.26;
                }
            }
            for (let i = this.catHeartPuffs.length - 1; i >= 0; i--) {
                const p = this.catHeartPuffs[i];
                p.age += dt;
                if (p.age >= p.maxAge) {
                    p.mesh.parent?.remove(p.mesh);
                    this.catHeartPuffs.splice(i, 1);
                    continue;
                }
                p.mesh.position.x += p.vx * dt;
                p.mesh.position.y += p.vy * dt;
                p.mesh.rotation.y += dt * 4.2;
                p.mesh.material.opacity = Math.max(0, 1 - p.age / p.maxAge);
            }
            if (this._catSpeechHideTimer > 0) {
                this._catSpeechHideTimer -= dt;
                if (this._catSpeechHideTimer <= 0 && this.catSpeechEl) {
                    this.catSpeechEl.classList.add("is-hidden");
                }
            }
        }

        if (this._clickRingAge < 1.0 && this.clickRing) {
            this._clickRingAge += dt * 2.2;
            const sc = 0.6 + this._clickRingAge * 1.65;
            this.clickRing.scale.set(sc, sc, 1);
            this.clickRing.material.opacity = Math.max(0, 0.85 * (1 - this._clickRingAge));
        }
    }

    _updateCamera(dt) {
        const effectiveHeroX = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -2.6 : this.heroPos.x;
        const effectiveHeroZ = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.4 : this.heroPos.z;

        // True Hero-Centered 360° Orbit Focus across the Entire 3x Map & Indoor Halls!
        const focusX = this.currentSceneName === "yard" ? effectiveHeroX : (effectiveHeroX * 0.65);
        const focusY = (this.currentSceneName === "yard" ? 1.22 : 1.12) + this.heroJumpY * 0.35;
        const focusZ = this.currentSceneName === "yard" ? effectiveHeroZ : (effectiveHeroZ * 0.55);

        const aspect = this.camera.aspect || 1.5;
        const portraitBoost = aspect < 1.15 ? (1.15 - aspect) * 6.5 : 0;
        const effDist = this.cameraDist + portraitBoost;

        const sinY = Math.sin(this.cameraYaw);
        const cosY = Math.cos(this.cameraYaw);
        const horizDist = Math.cos(this.cameraPitch) * effDist;
        const camX = focusX + sinY * horizDist;
        const camY = focusY + Math.sin(this.cameraPitch) * effDist;
        const camZ = focusZ + cosY * horizDist;

        this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 12.0));
        this.camera.lookAt(focusX, focusY, focusZ);

        if (this.heroKeyLight) {
            this.heroKeyLight.position.set(
                focusX + sinY * 2.4 + 0.8,
                focusY + 1.45,
                focusZ + cosY * 2.4
            );
        }

        // Keep directional sun shadow frustum centered on hero so shadows remain razor-sharp everywhere across the 3x map!
        if (this.currentSceneName === "yard" && this.sunLight) {
            if (!this.sunLight.target.parent) {
                this.scene.add(this.sunLight.target);
            }
            this.sunLight.position.set(focusX - 18, 30, focusZ + 18);
            this.sunLight.target.position.set(focusX, 0, focusZ);
            this.sunLight.target.updateMatrixWorld();
        }

        // Auto-fade any indoor wall blocking the camera during 360° orbit rotation (fades cleanly to 0.0 with zero ghost overlay!)
        const activeFaders = this.currentSceneName === "cabin"
            ? this.cabinWallFaders
            : (this.currentSceneName === "home" ? this.homeWallFaders : null);
        if (activeFaders) {
            for (const w of activeFaders) {
                const dot = w.nx * sinY + w.nz * cosY;
                const targetOpacity = dot > 0.22 ? 0.0 : 1.0;
                w.mat.opacity += (targetOpacity - w.mat.opacity) * Math.min(1, dt * 14.0);
                w.mat.visible = w.mat.opacity > 0.015;
                w.mat.depthWrite = w.mat.opacity > 0.85;
            }
        }
    }

    _projectFloatingLabels() {
        if (!this.labelsLayer || !this.container) return;
        const W = this.container.clientWidth;
        const H = this.container.clientHeight;
        if (W <= 0 || H <= 0) return;

        const camForward = new THREE.Vector3();
        this.camera.getWorldDirection(camForward);

        const project = (worldVec, el) => {
            const toPt = worldVec.clone().sub(this.camera.position);
            if (toPt.dot(camForward) <= 0.35) {
                el.style.display = "none";
                return;
            }
            const v = worldVec.clone().project(this.camera);
            if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.25 || Math.abs(v.y) > 1.25) {
                el.style.display = "none";
                return;
            }
            const sx = (v.x * 0.5 + 0.5) * W;
            const sy = (-v.y * 0.5 + 0.5) * H;
            el.style.display = "";
            el.style.left = `${sx}px`;
            el.style.top = `${sy}px`;
        };

        if (this.heroCat && this.heroLabelEl) {
            const hx = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -2.65 : this.heroPos.x;
            const hy = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? 1.52 : (-0.12 + this.heroJumpY);
            const hz = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.95 : this.heroPos.z;
            project(new THREE.Vector3(hx, hy, hz), this.heroLabelEl);
        }

        if (this.portalBtnEl) {
            const portalWorld = this.currentSceneName === "yard"
                ? new THREE.Vector3(-14.02, 1.95, -9.55)
                : new THREE.Vector3(0, 0.55, 3.85);
            project(portalWorld, this.portalBtnEl);
        }

        if (this.bridgePortalBtnEl) {
            if (this.currentSceneName === "yard") {
                const span = this.bridgePortalBtnEl.querySelector("span");
                if (span) {
                    span.textContent = this.heroPos.z >= 11.7 ? "过桥回闪金镇" : "过桥到对岸空地";
                }
                project(new THREE.Vector3(2.0, 0.95, 11.7), this.bridgePortalBtnEl);
            } else {
                this.bridgePortalBtnEl.style.display = "none";
            }
        }

        if (this.homeDoorPortalBtnEl) {
            if (this.currentSceneName === "yard") {
                project(new THREE.Vector3(-10.45, 1.75, 24.05), this.homeDoorPortalBtnEl);
            } else {
                this.homeDoorPortalBtnEl.style.display = "none";
            }
        }

        if (this.yardTigerLabelEl && this.yardTigerProp) {
            if (this.currentSceneName === "yard" && this.yardTigerProp.visible) {
                project(new THREE.Vector3(8.2, -0.10, 21.05), this.yardTigerLabelEl);
            } else {
                this.yardTigerLabelEl.style.display = "none";
            }
        }

        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) {
                entry.labelWrap.style.display = "none";
                continue;
            }
            const p = entry.group.position;
            project(new THREE.Vector3(p.x, p.y - 0.14, p.z), entry.labelWrap);
        }

        for (const item of this.homeInteractables.values()) {
            if (this.currentSceneName !== "home") {
                item.labelWrap.style.display = "none";
                continue;
            }
            project(item.labelWorldPos, item.labelWrap);
        }

        if (this.catSpeechEl) {
            if (this.currentSceneName === "home" && !this.catSpeechEl.classList.contains("is-hidden")) {
                project(new THREE.Vector3(1.15, 1.32, 0.22), this.catSpeechEl);
            } else {
                this.catSpeechEl.style.display = "none";
            }
        }
    }
}
