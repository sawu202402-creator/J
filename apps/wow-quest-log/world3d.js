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

    // Warm medieval Goldshire aged cream plaster
    ctx.fillStyle = "#e8dcc4";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(186,166,135,0.18)" : "rgba(255,250,238,0.2)";
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
    }

    // Dark oak medieval half-timber framing beams (vertical, horizontal & diagonal braces)
    ctx.fillStyle = "#4a2e18";
    ctx.strokeStyle = "#4a2e18";
    const beams = [0, 162, 334, 492];
    for (const x of beams) ctx.fillRect(x, 0, 20, 512);
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 246, 512, 22);
    ctx.fillRect(0, 490, 512, 22);

    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(16, 256); ctx.lineTo(168, 16);
    ctx.moveTo(496, 256); ctx.lineTo(344, 16);
    ctx.moveTo(16, 266); ctx.lineTo(168, 496);
    ctx.moveTo(496, 266); ctx.lineTo(344, 496);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeBlueSlateRoofTexture() {
    // Authentic WoW Classic Lion's Pride Inn weathered turquoise-blue shingles!
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3a6e94";
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 22) {
        const offset = (y / 22) % 2 === 0 ? 0 : 15;
        for (let x = -16; x < 256; x += 30) {
            const shade = (x + y) % 3 === 0 ? "#4e86ad" : ((x + y) % 2 === 0 ? "#356487" : "#43789e");
            ctx.fillStyle = shade;
            ctx.fillRect(x + offset + 1, y + 1, 28, 20);
            ctx.strokeStyle = "#1d3d56";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + offset + 1, y + 1, 28, 20);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeRedBrickTexture() {
    // Tall red-terracotta brick chimney on left roof of Lion's Pride Inn
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#7c2d1b";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
        const shift = (y / 16) % 2 === 0 ? 0 : 16;
        for (let x = -16; x < 128; x += 32) {
            ctx.fillStyle = (x + y) % 3 === 0 ? "#b2472d" : "#993822";
            ctx.fillRect(x + shift + 1, y + 1, 30, 14);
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
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#9e7b4f";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(186,152,104,0.34)" : "rgba(116,86,52,0.30)";
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeNightElfVestTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#224a42";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#caa256";
    ctx.lineWidth = 2;
    for (let i = -128; i < 256; i += 18) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128);
        ctx.moveTo(i + 128, 0); ctx.lineTo(i, 128);
        ctx.stroke();
    }
    ctx.fillStyle = "#8a1c1c";
    ctx.fillRect(0, 88, 128, 40);
    ctx.fillStyle = "#c89b4b";
    ctx.fillRect(0, 84, 128, 6);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeDragonscalePantsTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#6e3619";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 14) {
        const shift = (y / 14) % 2 === 0 ? 0 : 9;
        for (let x = -9; x < 128; x += 18) {
            ctx.fillStyle = (x + y) % 2 === 0 ? "#a45c33" : "#894622";
            ctx.beginPath();
            ctx.arc(x + shift + 9, y + 7, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // Iconic green knee & ankle bands from the Night Elf screenshot!
    ctx.fillStyle = "#3f7d26";
    ctx.fillRect(0, 52, 128, 14);
    ctx.fillRect(0, 108, 128, 14);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeStormwindShieldTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(8, 8, 112, 112);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(16, 16, 96, 96);
    // Bold dark heraldic Stormwind Lion silhouette in center
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.arc(64, 58, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(57, 54, 4, 0, Math.PI * 2);
    ctx.arc(71, 54, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#292524";
    ctx.fillRect(54, 72, 20, 18);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeCobblestoneTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5c564e";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 8; y < 256; y += 28) {
        const shift = (y / 28) % 2 === 0 ? 0 : 16;
        for (let x = 6; x < 256; x += 34) {
            ctx.fillStyle = (x * y) % 2 === 0 ? "#8a8277" : "#756e64";
            ctx.beginPath();
            ctx.roundRect((x + shift) % 246, y, 28, 22, 7);
            ctx.fill();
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
    // Elwynn Forest rich sunlit emerald & golden-olive grass
    ctx.fillStyle = "#4d7c32";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.42 ? "rgba(116, 158, 56, 0.36)" : "rgba(54, 98, 34, 0.34)";
        ctx.beginPath();
        ctx.arc(x, y, 2 + Math.random() * 5, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 10);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeDarkOakPlankTexture(base = "#5c3b20", line = "#382210") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = line;
    ctx.lineWidth = 3;
    for (let y = 0; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* ================= 1. Protagonist 3D Model: World of Warcraft Male Elf Hero ================= */

function buildMaleElfHero3D() {
    // 1:1 Faithful WoW Female Night Elf Protagonist (matching ku1ei 3 screenshots + glowing Arcane Mage Staff!)
    const root = new THREE.Group();
    root.name = "HeroWoWNightElfMage";

    const neSkinMat = new THREE.MeshStandardMaterial({ color: 0xc582b3, roughness: 0.60 }); // Violet-pink Night Elf skin!
    const silverHairMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ee, roughness: 0.38, metalness: 0.12 });
    const vestMat = new THREE.MeshStandardMaterial({ map: makeNightElfVestTexture(), roughness: 0.65 });
    const scalePantsMat = new THREE.MeshStandardMaterial({ map: makeDragonscalePantsTexture(), roughness: 0.62 });
    const goldBracerMat = new THREE.MeshStandardMaterial({ color: 0xd4a656, roughness: 0.34, metalness: 0.62 });
    const leatherGloveMat = new THREE.MeshStandardMaterial({ color: 0x7c4318, roughness: 0.72 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x8f5622, roughness: 0.68 });
    const turtleShellMat = new THREE.MeshStandardMaterial({ color: 0x6f836c, roughness: 0.58, metalness: 0.18 });
    const shellRimMat = new THREE.MeshStandardMaterial({ color: 0xb4c0ae, roughness: 0.52 });
    const eluneEyeMat = new THREE.MeshBasicMaterial({ color: 0xe8f8ff }); // Glowing silver-white Night Elf eyes!
    const markingMat = new THREE.MeshBasicMaterial({ color: 0x3b175e }); // Dark purple Night Elf eye markings!
    const staffWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c15, roughness: 0.68 });
    const staffCrystalMat = new THREE.MeshStandardMaterial({
        color: 0xa5f3fc,
        emissive: 0x6366f1,
        emissiveIntensity: 1.15,
        roughness: 0.10,
        metalness: 0.35
    });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Lithe Athletic Female Night Elf Sleeveless Tunic Vest + Crimson Corset Waist
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.175, 0.66, 16), vestMat);
    torso.scale.set(1.08, 1.0, 0.78);
    torso.position.y = 0.96;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Golden-Trimmed V-Collar & Studded Leather Belt
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.21, 0.09, 16), beltMat);
    belt.scale.set(1.08, 1, 0.84);
    belt.position.y = 0.63;
    bodyPivot.add(belt);

    // Iconic Octagonal Grey-Green Turtle-Shell Shield Strapped on Her Back (from 02_截屏!)
    const cloakPivot = new THREE.Group();
    cloakPivot.position.set(0, 1.08, -0.17);
    const shellDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.11, 8), turtleShellMat);
    shellDisc.rotation.x = Math.PI / 2;
    shellDisc.scale.set(0.86, 1.0, 1.18);
    shellDisc.castShadow = true;
    const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 8, 8), shellRimMat);
    shellRim.scale.set(0.86, 1.18, 1.0);
    shellRim.position.z = -0.02;
    cloakPivot.add(shellDisc, shellRim);
    bodyPivot.add(cloakPivot);

    // Night Elf Head + Straight Silver-White Hair + Glowing Silver Eyes + Violet Markings + Long Horizontal Ears!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.50;
    bodyPivot.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.18, 12), neSkinMat);
    neck.position.y = -0.16;
    headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), neSkinMat);
    head.scale.set(0.92, 1.05, 0.95);
    head.castShadow = true;
    headGroup.add(head);

    for (const side of [-1, 1]) {
        // Dark purple Night Elf claw facial tattoo marking around eye
        const tattoo = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), markingMat);
        tattoo.scale.set(1.15, 1.55, 0.35);
        tattoo.position.set(side * 0.082, 0.012, 0.192);
        headGroup.add(tattoo);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), eluneEyeMat);
        eye.scale.set(1.38, 0.75, 0.6);
        eye.position.set(side * 0.082, 0.022, 0.204);
        headGroup.add(eye);

        const brow = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.004, 0.17, 6), silverHairMat);
        brow.rotation.z = side * 1.25;
        brow.position.set(side * 0.115, 0.075, 0.20);
        headGroup.add(brow);

        // Long Horizontal-Swept Pointed Night Elf Ears!
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.19, 0.02, -0.01);
        earGroup.rotation.z = -side * 1.32;
        earGroup.rotation.y = -side * 0.42;
        const earCone = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.42, 12), neSkinMat);
        earCone.scale.set(0.70, 1.0, 0.45);
        earCone.position.y = 0.19;
        earCone.castShadow = true;
        earGroup.add(earCone);
        headGroup.add(earGroup);

        // Straight Shoulder-Length Silver-White Hair Locks Framing Face!
        const frontHair = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.34, 0.11), silverHairMat);
        frontHair.position.set(side * 0.175, -0.07, 0.07);
        frontHair.rotation.z = side * 0.06;
        headGroup.add(frontHair);
    }

    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.236, 22, 18), silverHairMat);
    hairCrown.scale.set(0.98, 1.05, 1.04);
    hairCrown.position.set(0, 0.05, -0.03);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.16), silverHairMat);
    hairBack.position.set(0, -0.09, -0.15);
    headGroup.add(hairCrown, hairBack);

    // Bare Violet-Pink Night Elf Arms + Studded Golden Bracers + Brown Gloves + Arcane Mage Staff!
    const arms = [];
    let heroSword = null;
    let staffCrystal = null;
    let staffHalo = null;

    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.31, 1.18, 0.0);

        const bareShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), neSkinMat);
        const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.21, 8, 12), neSkinMat);
        upperArm.position.y = -0.14;
        upperArm.castShadow = true;

        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.066, 0.17, 12), goldBracerMat);
        bracer.position.y = -0.32;
        bracer.castShadow = true;

        const glove = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 10), leatherGloveMat);
        glove.scale.set(0.9, 1.25, 0.95);
        glove.position.set(0, -0.44, 0.02);

        armPivot.add(bareShoulder, upperArm, bracer, glove);

        // Right arm wields the Enchanted Arcane Crystal Staff!
        if (side === 1) {
            const staff = new THREE.Group();
            staff.position.set(0.05, -0.38, 0.15);
            staff.rotation.x = 0.20;
            staff.rotation.z = -0.05;

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 1.80, 12), staffWoodMat);
            shaft.position.y = 0.24;
            shaft.castShadow = true;

            const cradleHorn = new THREE.Mesh(
                new THREE.TorusGeometry(0.18, 0.034, 10, 24, Math.PI * 1.35),
                goldBracerMat
            );
            cradleHorn.rotation.z = Math.PI * 0.82;
            cradleHorn.position.y = 1.22;
            cradleHorn.castShadow = true;

            staffHalo = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.015, 8, 24), goldBracerMat);
            staffHalo.position.y = 1.24;

            staffCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), staffCrystalMat);
            staffCrystal.scale.set(0.80, 1.45, 0.80);
            staffCrystal.position.y = 1.25;

            staff.add(shaft, cradleHorn, staffHalo, staffCrystal);
            armPivot.add(staff);
            heroSword = staff;
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    // Brown & Green Dragonscale Leggings + Flared Scaled Cuffed Boots (from ku1ei screenshots!)
    const legs = [];
    for (const side of [-1, 1]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.125, 0.60, 0.0);

        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.082, 0.32, 12), scalePantsMat);
        thigh.position.y = -0.15;
        thigh.castShadow = true;

        const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.12, 12), scalePantsMat);
        bootCuff.position.y = -0.34;
        const bootLower = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.22, 12), scalePantsMat);
        bootLower.position.y = -0.47;
        bootLower.castShadow = true;

        legPivot.add(thigh, bootCuff, bootLower);
        root.add(legPivot);
        legs.push(legPivot);
    }

    root.userData = { bodyPivot, headGroup, arms, legs, cloakPivot, heroSword, staffCrystal, staffHalo, walkCycle: 0 };
    return root;
}

/* ================= 2. Three 3D Modeled WoW NPCs (1:1 Matched to Uploaded Screenshots!) ================= */

function buildMarshalCommanderNpc3D() {
    // 1:1 Marshal Dughan (pbq2g): Bare-headed brown-haired Human Commander, Silver-White & Blue Plate Pauldrons, Stormwind Lion Tabard, Steel Flanged Mace!
    const root = new THREE.Group();
    const brightSteelMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.26, metalness: 0.82 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.30, metalness: 0.76 });
    const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x172e6e, roughness: 0.62 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b18c, roughness: 0.66 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x52361e, roughness: 0.80 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.72, 16), brightSteelMat);
    torso.scale.set(1.22, 1, 0.9);
    torso.position.y = 0.94;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Stormwind Navy-Blue Tabard with Golden Lion Crest & Front/Back Gold-Edged Flaps
    const tabardChest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.50), royalBlueMat);
    tabardChest.position.set(0, 0.90, 0.01);
    const goldCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), goldMat);
    goldCrest.rotation.x = Math.PI / 2;
    goldCrest.position.set(0, 1.0, 0.27);

    for (const fz of [0.22, -0.22]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.04), royalBlueMat);
        flap.position.set(0, 0.40, fz);
        for (const gx of [-0.13, 0.13]) {
            const gEdge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 0.045), goldMat);
            gEdge.position.set(gx, 0.40, fz);
            bodyPivot.add(gEdge);
        }
        bodyPivot.add(flap);
    }
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.30, 0.10, 16), brightSteelMat);
    belt.scale.set(1.18, 1, 0.88);
    belt.position.y = 0.60;
    bodyPivot.add(tabardChest, goldCrest, belt);

    // Polished Silver-White Plate Pauldrons with Royal-Blue Rim (from pbq2g!)
    for (const side of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), brightSteelMat);
        p.scale.set(1.18, 0.92, 1.02);
        p.position.set(side * 0.48, 1.24, 0);
        p.rotation.z = -side * 0.22;
        p.castShadow = true;
        const blueRim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.032, 8, 18), royalBlueMat);
        blueRim.rotation.x = Math.PI / 2;
        blueRim.rotation.y = -side * 0.22;
        blueRim.position.set(side * 0.48, 1.18, 0);
        bodyPivot.add(p, blueRim);
    }

    // Bare-Headed Marshal Dughan: Short Swept-Back Brown Hair + Mustache/Goatee!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.54;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), skinMat);
    head.castShadow = true;
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.44), hairMat);
    hairTop.position.set(0, 0.17, -0.02);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.26, 0.16), hairMat);
    hairBack.position.set(0, 0.04, -0.18);
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.08), hairMat);
    mustache.position.set(0, -0.06, 0.22);
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 8), hairMat);
    goatee.rotation.x = Math.PI;
    goatee.position.set(0, -0.15, 0.20);
    headGroup.add(head, hairTop, hairBack, mustache, goatee);

    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        eye.position.set(side * 0.082, 0.03, 0.222);
        headGroup.add(eye);
    }

    // Silver-White Plate Gauntlets + Heavy Steel Spiked/Flanged War-Mace!
    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.48, 1.08, 0);
        const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.20, 8, 12), darkSteelMat);
        upper.position.y = -0.14;
        const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.092, 0.24, 12), brightSteelMat);
        gauntlet.position.y = -0.32;
        gauntlet.castShadow = true;
        armPivot.add(upper, gauntlet);

        if (side === 1) {
            const mace = new THREE.Group();
            mace.position.set(0, -0.40, 0.14);
            mace.rotation.x = Math.PI * 0.36;
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.82, 8), hairMat);
            shaft.position.y = 0.22;
            const maceCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 8), darkSteelMat);
            maceCore.position.y = 0.64;
            for (let f = 0; f < 4; f++) {
                const flange = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.035), brightSteelMat);
                flange.position.y = 0.64;
                flange.rotation.y = (f * Math.PI) / 4;
                mace.add(flange);
            }
            mace.add(shaft, maceCore);
            armPivot.add(mace);
        }
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.56, 12), brightSteelMat);
        leg.position.set(side * 0.16, 0.28, 0);
        leg.castShadow = true;
        const bootRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 8, 16), royalBlueMat);
        bootRim.rotation.x = Math.PI / 2;
        bootRim.position.set(side * 0.16, 0.36, 0);
        root.add(leg, bootRim);
    }

    root.userData = { bodyPivot, headGroup, arms };
    return root;
}

function buildElvenRangerNpc3D() {
    // 1:1 Stormwind City Guard (暴风城卫兵 from r27b3): Silver T-Visor Knight Helmet + Tall Royal-Blue Plume + Sword + Golden Lion Heater Shield!
    const root = new THREE.Group();
    const brightSteelMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.25, metalness: 0.84 });
    const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
    const darkNavyMat = new THREE.MeshStandardMaterial({ color: 0x172e6e, roughness: 0.62 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.78 });
    const shieldFaceMat = new THREE.MeshStandardMaterial({ map: makeStormwindShieldTexture(), roughness: 0.36, metalness: 0.45 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.24, 0.70, 16), brightSteelMat);
    torso.scale.set(1.18, 1, 0.88);
    torso.position.y = 0.94;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Stormwind Navy Tabard with Gold Lion Crest & Front/Back Gold-Trimmed Flaps
    const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.46), darkNavyMat);
    tabard.position.set(0, 0.90, 0.01);
    const lionCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), goldMat);
    lionCrest.rotation.x = Math.PI / 2;
    lionCrest.position.set(0, 1.0, 0.25);
    for (const fz of [0.20, -0.20]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.04), darkNavyMat);
        flap.position.set(0, 0.40, fz);
        for (const gx of [-0.11, 0.11]) {
            const gLine = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.044), goldMat);
            gLine.position.set(gx, 0.40, fz);
            bodyPivot.add(gLine);
        }
        bodyPivot.add(flap);
    }
    bodyPivot.add(tabard, lionCrest);

    // Silver-White Pauldrons with Royal-Blue Trim
    for (const side of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), brightSteelMat);
        sh.scale.set(1.15, 0.88, 0.98);
        sh.position.set(side * 0.44, 1.22, 0);
        sh.rotation.z = -side * 0.22;
        sh.castShadow = true;
        const trim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 8, 18), royalBlueMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.set(side * 0.44, 1.17, 0);
        bodyPivot.add(sh, trim);
    }

    // Full Silver-Steel Visored Knight Helmet + T-Shaped Blue Visor + Tall Curving Royal-Blue Plume!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.52;
    bodyPivot.add(headGroup);

    const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 18), brightSteelMat);
    helmDome.position.y = 0.04;
    helmDome.castShadow = true;
    const helmSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.245, 0.26, 18), brightSteelMat);
    helmSkirt.position.y = -0.08;
    // T-shaped blue-trimmed visor slit
    const visorHoriz = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), royalBlueMat);
    visorHoriz.position.set(0, 0.02, 0.22);
    const visorVert = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.06), royalBlueMat);
    visorVert.position.set(0, -0.07, 0.22);
    // Golden Plume Socket + Sweeping Tall Blue Feather Plume!
    const plumeSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.08, 10), goldMat);
    plumeSocket.position.set(0, 0.28, -0.02);
    const plumeTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), royalBlueMat);
    plumeTop.scale.set(0.65, 1.45, 1.15);
    plumeTop.position.set(0, 0.43, -0.06);
    const plumeTail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.42, 10), royalBlueMat);
    plumeTail.rotation.x = Math.PI * 0.85;
    plumeTail.position.set(0, 0.28, -0.22);
    headGroup.add(helmDome, helmSkirt, visorHoriz, visorVert, plumeSocket, plumeTop, plumeTail);

    // Right Arm: Steel Sword | Left Arm: Large Golden-Yellow Stormwind Lion Heater Shield!
    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.43, 1.10, 0);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.38, 12), brightSteelMat);
        arm.position.y = -0.20;
        arm.castShadow = true;
        armPivot.add(arm);

        if (side === 1) {
            // Right Hand: Stormwind Broadsword
            const sword = new THREE.Group();
            sword.position.set(0.02, -0.38, 0.14);
            sword.rotation.x = Math.PI * 0.38;
            const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.07), brightSteelMat);
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.025), brightSteelMat);
            blade.position.y = 0.40;
            blade.castShadow = true;
            sword.add(guard, blade);
            armPivot.add(sword);
        } else {
            // Left Arm: Iconic Golden-Yellow Stormwind Lion Heater Shield!
            const shield = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.58), shieldFaceMat);
            shield.position.set(-0.08, -0.26, 0.14);
            shield.rotation.y = 0.25;
            shield.castShadow = true;
            armPivot.add(shield);
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.56, 12), brightSteelMat);
        leg.position.set(side * 0.15, 0.28, 0);
        leg.castShadow = true;
        const bootRim = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.02, 8, 14), royalBlueMat);
        bootRim.rotation.x = Math.PI / 2;
        bootRim.position.set(side * 0.15, 0.35, 0);
        root.add(leg, bootRim);
    }

    root.userData = { bodyPivot, headGroup, arms };
    return root;
}

function buildDwarfQuartermasterNpc3D() {
    // Royal Dwarven Quartermaster Bronzebeard perched up on the Ancient Tree Watchtower
    const root = new THREE.Group();
    const goldPlateMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.78 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 });
    const redBeardMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.8 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1bfa0, roughness: 0.65 });
    const chestWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Stocky Broad Dwarven Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), ironMat);
    torso.scale.set(1.15, 0.95, 0.95);
    torso.position.y = 0.66;
    torso.castShadow = true;
    bodyPivot.add(torso);

    for (const side of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), goldPlateMat);
        pauldron.position.set(side * 0.45, 0.88, 0);
        pauldron.castShadow = true;
        bodyPivot.add(pauldron);
    }

    // Dwarven Head + Winged Golden Helm + Magnificent Braided Fiery Red Beard!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.18;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skinMat);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), goldPlateMat);
    helm.castShadow = true;
    headGroup.add(head, helm);

    for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 10), goldPlateMat);
        horn.position.set(side * 0.29, 0.16, 0);
        horn.rotation.z = -side * 0.68;
        headGroup.add(horn);

        const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 8, 10), redBeardMat);
        braid.position.set(side * 0.11, -0.28, 0.18);
        braid.rotation.z = side * 0.12;
        headGroup.add(braid);
    }
    const centerBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 12), redBeardMat);
    centerBeard.rotation.x = Math.PI;
    centerBeard.position.set(0, -0.24, 0.19);
    headGroup.add(centerBeard);

    // Hands Holding a Glowing Golden Alliance Treasure Chest!
    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 0.62, 0.42);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.28), chestWoodMat);
    box.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.38, 12, 1, false, 0, Math.PI), goldPlateMat);
    lid.rotation.z = Math.PI / 2;
    lid.position.y = 0.13;
    const lockGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
    );
    lockGem.position.set(0, 0.08, 0.15);
    giftGroup.add(box, lid, lockGem);
    bodyPivot.add(giftGroup);

    for (const side of [-1, 1]) {
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.32, 10), goldPlateMat);
        boot.position.set(side * 0.18, 0.16, 0);
        boot.castShadow = true;
        root.add(boot);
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

    // 4 Large Spoked Wooden Wagon Wheels with Iron Rims!
    for (const wx of [-0.76, 0.76]) {
        for (const wz of [-0.76, 0.76]) {
            const wheel = new THREE.Group();
            wheel.position.set(wx, 0.46, wz);
            const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 14), wheelRimMat);
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.07, 12), wheelWoodMat);
            disc.rotation.x = Math.PI / 2;
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), wheelRimMat);
            hub.rotation.x = Math.PI / 2;
            wheel.add(tire, disc, hub);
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
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 1.86, 8), poleWoodMat);
        pole.position.set(px, 0.93, 1.50);
        pole.castShadow = true;
        wagonGroup.add(pole);
    }

    // 3. Bearded Green-Shirt Human Chronicle Merchant NPC (1:1 matching 01_截屏2026-12-11_11.34.40.png!)
    const npc = new THREE.Group();
    npc.position.set(0.32, 0, 0.72);
    root.add(npc);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca782, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.80 });
    const greenSleeveMat = new THREE.MeshStandardMaterial({ color: 0x216e1b, roughness: 0.68 });
    const oliveVestMat = new THREE.MeshStandardMaterial({ color: 0x5c5536, roughness: 0.72 });
    const olivePantsMat = new THREE.MeshStandardMaterial({ color: 0x566b24, roughness: 0.74 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x633b18, roughness: 0.65 });
    const cuffBootMat = new THREE.MeshStandardMaterial({ color: 0x9e9886, roughness: 0.72 });
    const darkShoeMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.75 });

    const npcBody = new THREE.Group();
    npc.add(npcBody);

    const vestTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.68, 16), oliveVestMat);
    vestTorso.scale.set(1.16, 1.0, 0.86);
    vestTorso.position.y = 0.96;
    vestTorso.castShadow = true;
    const collarGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 12), greenSleeveMat);
    collarGreen.position.set(0, 1.28, 0.04);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.255, 0.11, 16), beltMat);
    belt.scale.set(1.16, 1.0, 0.88);
    belt.position.y = 0.62;
    npcBody.add(vestTorso, collarGreen, belt);

    const npcHead = new THREE.Group();
    npcHead.position.y = 1.50;
    npcBody.add(npcHead);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), skinMat);
    head.castShadow = true;
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.40), hairMat);
    hairTop.position.set(0, 0.16, -0.02);
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.08), hairMat);
    mustache.position.set(0, -0.05, 0.20);
    const goatee = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.09), hairMat);
    goatee.position.set(0, -0.13, 0.19);
    npcHead.add(head, hairTop, mustache, goatee);
    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        eye.position.set(side * 0.075, 0.03, 0.205);
        npcHead.add(eye);
    }

    for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(side * 0.38, 1.18, 0);
        const upperSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.22, 8, 10), greenSleeveMat);
        upperSleeve.position.y = -0.14;
        upperSleeve.castShadow = true;
        const puffedCuff = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), greenSleeveMat);
        puffedCuff.scale.set(1.0, 1.15, 1.0);
        puffedCuff.position.y = -0.32;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
        hand.position.y = -0.45;
        arm.add(upperSleeve, puffedCuff, hand);
        npcBody.add(arm);

        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.34, 12), olivePantsMat);
        thigh.position.set(side * 0.14, 0.44, 0);
        thigh.castShadow = true;
        const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.092, 0.22, 12), cuffBootMat);
        bootCuff.position.set(side * 0.14, 0.20, 0);
        bootCuff.castShadow = true;
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.24), darkShoeMat);
        shoe.position.set(side * 0.14, 0.05, 0.04);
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
    constructor({ container, labelsLayer, portalBtnEl, bridgePortalBtnEl, homeDoorPortalBtnEl, onSelectNpc, onTriggerPortal, onHomeAction, onToggleTigerMount }) {
        this.container = container;
        this.labelsLayer = labelsLayer;
        this.portalBtnEl = portalBtnEl || null;
        this.bridgePortalBtnEl = bridgePortalBtnEl || null;
        this.homeDoorPortalBtnEl = homeDoorPortalBtnEl || null;
        this.onSelectNpc = onSelectNpc;
        this.onTriggerPortal = onTriggerPortal;
        this.onHomeAction = onHomeAction || null;
        this.onToggleTigerMount = onToggleTigerMount || null;

        this.currentSceneName = "yard"; // "yard" (闪金镇 + 过桥对岸家园房子与空地) | "cabin" (狮王之傲旅馆大厅) | "home" (我的家室内)
        this.webglReady = false;
        this.clock = new THREE.Clock();

        this.cameraYaw = 0.10;
        this.cameraPitch = 0.56;
        this.cameraDist = 12.2;

        this.heroPos = new THREE.Vector3(1.05, 0, 1.65);
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.heroFacingYaw = -0.15;

        // 1000-Gold Armored Saber-Tooth Tiger Virtual Mount states
        this.ownsTigerMount = false;
        this.isHeroMountedOnTiger = false;
        this.yardTigerProp = null;
        this.yardTigerLabelEl = null;
        this.riderTigerMount = null;
        this.bridgeWalkMeshes = [];
        this.southWalkFloor = null;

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
        this.scene.background = new THREE.Color(0x87b5e5);
        this.scene.fog = new THREE.FogExp2(0x9ec0df, 0.018);

        this.camera = new THREE.PerspectiveCamera(38, W / H, 0.5, 95);

        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
            this.renderer.setSize(W, H);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.12;
            this.renderer.domElement.className = "world3d-webgl-canvas";
            this.container.prepend(this.renderer.domElement);
            this.webglReady = true;
        } catch (err) {
            this.webglReady = false;
            return;
        }

        this._setupLights();
        this._buildGoldshireExterior();
        this._buildLionsPrideInnInterior();
        this._buildElfHeroHomeInterior();
        this._buildCharacters();
        this._buildClickIndicator();
        this._bindInteractions();

        this.setScene("yard");
        this._animate();
    }

    _setupLights() {
        this.hemiLight = new THREE.HemisphereLight(0xffe9b8, 0x3b5e2b, 1.08);
        this.hemiLight.position.set(0, 20, 0);
        this.scene.add(this.hemiLight);

        // Warm golden Elwynn afternoon sun
        this.sunLight = new THREE.DirectionalLight(0xffe09e, 1.85);
        this.sunLight.position.set(-8, 14, 9);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 42;
        const d = 11.5;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.0008;
        this.scene.add(this.sunLight);

        // Warm Goldshire Tavern Porch Lantern Light
        this.lanternLight = new THREE.PointLight(0xff9f2e, 1.8, 7.5, 1.6);
        this.lanternLight.position.set(-2.2, 1.8, -0.5);
        this.scene.add(this.lanternLight);

        // Indoor Tavern Roaring Hearth Light
        this.fireplaceLight = new THREE.PointLight(0xff7b1c, 0, 10, 1.4);
        this.fireplaceLight.position.set(-3.5, 1.3, -1.2);
        this.scene.add(this.fireplaceLight);
    }

    /* ================= 1. 3D Goldshire Exterior & Lion's Pride Inn ("yard") ================= */

    _buildGoldshireExterior() {
        this.yardGroup = new THREE.Group();
        this.scene.add(this.yardGroup);

        const grassMat = new THREE.MeshStandardMaterial({ map: makeElwynnGrassTexture(), roughness: 0.92 });
        const cobbleMat = new THREE.MeshStandardMaterial({ map: makeCobblestoneTexture(), roughness: 0.86 });
        const halfTimberMat = new THREE.MeshStandardMaterial({ map: makeHalfTimberPlasterTexture(), roughness: 0.8 });
        const blueRoofMat = new THREE.MeshStandardMaterial({ map: makeBlueSlateRoofTexture(), roughness: 0.62 });
        const darkBeamMat = new THREE.MeshStandardMaterial({ color: 0x3f2613, roughness: 0.82 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.3, metalness: 0.78 });
        const glowingWindowMat = new THREE.MeshStandardMaterial({ color: 0xffdf7a, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.2 });

        // Elwynn Forest Terrain + Crystalbrook River Channel
        const northLawn = new THREE.Mesh(new THREE.BoxGeometry(84, 0.8, 36.0), grassMat);
        northLawn.position.set(0, -0.4, -15.0);
        northLawn.receiveShadow = true;
        this.yardGroup.add(northLawn);
        this.yardWalkFloor = northLawn;

        const southBank = new THREE.Mesh(new THREE.BoxGeometry(84, 0.8, 28.0), grassMat);
        southBank.position.set(0, -0.4, 18.8);
        southBank.receiveShadow = true;
        this.yardGroup.add(southBank);
        this.southWalkFloor = southBank;

        // Distant Elwynn Rolling Hills
        const hillMat = new THREE.MeshStandardMaterial({ color: 0x3b6928, roughness: 0.95 });
        for (const [hx, hy, hz, hr] of [[-13, -2.5, -17, 9.0], [0, -2.8, -20, 11.0], [14, -2.2, -16, 8.6]]) {
            const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 22, 16), hillMat);
            hill.scale.set(1.5, 0.65, 1.0);
            hill.position.set(hx, hy, hz);
            this.yardGroup.add(hill);
        }

        // Crystalbrook River + Shimmering Water + Stone & Timber Alliance Footbridge
        const creekBed = new THREE.Mesh(
            new THREE.BoxGeometry(84, 0.4, 2.2),
            new THREE.MeshStandardMaterial({ color: 0x334e4b, roughness: 0.9 })
        );
        creekBed.position.set(0, -0.58, 3.9);
        this.yardGroup.add(creekBed);

        this.waterMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(84, 1.95, 48, 6),
            new THREE.MeshStandardMaterial({ color: 0x2a85b5, transparent: true, opacity: 0.8, roughness: 0.14, metalness: 0.2 })
        );
        this.waterMesh.rotation.x = -Math.PI / 2;
        this.waterMesh.position.set(0, -0.14, 3.9);
        this.yardGroup.add(this.waterMesh);

        for (let x = -8.0; x <= 8.0; x += 0.72) {
            for (const bz of [2.95, 4.85]) {
                if (Math.abs(x - 1.35) < 1.0) continue;
                const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24), cobbleMat);
                boulder.scale.set(1.25, 0.68, 1.0);
                boulder.position.set(x, -0.02, bz);
                boulder.receiveShadow = true;
                this.yardGroup.add(boulder);
            }
        }

        // Alliance Stone-Pillar & Oak Bridge over the Brook (Walkable Bridge to South-Bank Open Ground & Hero's House!)
        this.bridgeWalkMeshes = [];
        const bridge = new THREE.Group();
        bridge.position.set(1.35, 0.02, 3.9);
        for (let i = -4; i <= 4; i++) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.10, 0.26), darkBeamMat);
            plank.position.set(0, Math.cos((i / 4.5) * (Math.PI / 2)) * 0.24, i * 0.26);
            plank.castShadow = true;
            plank.receiveShadow = true;
            bridge.add(plank);
            this.bridgeWalkMeshes.push(plank);
        }
        for (const side of [-0.86, 0.86]) {
            for (const pz of [-1.05, 1.05]) {
                const stonePost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), cobbleMat);
                stonePost.position.set(side, 0.30, pz);
                stonePost.castShadow = true;
                bridge.add(stonePost);
            }
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 2.3), darkBeamMat);
            rail.position.set(side, 0.52, 0);
            bridge.add(rail);
        }
        this.yardGroup.add(bridge);

        // South-Bank Open Lawn Winding Flagstone Path & Homestead House Exterior Across the Bridge!
        for (const [sx, sz, rad] of [
            [1.35, 2.82, 0.62],
            [1.35, 5.18, 0.72],
            [0.95, 5.95, 0.74],
            [0.35, 6.72, 0.76],
            [-0.38, 7.45, 0.76],
            [-1.18, 8.05, 0.82],
            [1.95, 6.35, 0.72]
        ]) {
            const stepSlab = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.05, 0.045, 14), cobbleMat);
            stepSlab.position.set(sx, 0.02, sz);
            stepSlab.receiveShadow = true;
            this.yardGroup.add(stepSlab);
        }
        const homeSignPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.35, 8), darkBeamMat);
        homeSignPost.position.set(2.45, 0.68, 5.15);
        const homeLantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        homeLantern.position.set(2.45, 1.38, 5.15);
        this.yardGroup.add(homeSignPost, homeLantern);

        this._buildSouthBankHomestead({ cobbleMat, halfTimberMat, blueRoofMat, darkBeamMat, goldMat, glowingWindowMat });

        // Warm Sandy-Ochre Goldshire Dirt Roads (from Lion's Pride Inn & Blacksmith to the Bridge!)
        const dirtMat = new THREE.MeshStandardMaterial({ map: makeGoldshireDirtTexture(), roughness: 0.94 });
        const redBrickMat = new THREE.MeshStandardMaterial({ map: makeRedBrickTexture(), roughness: 0.85 });
        const roadPatches = [
            [-2.85, -0.45, 1.25], [-2.15, 0.15, 1.35], [-1.35, 0.72, 1.45],
            [-0.45, 1.25, 1.55], [0.45, 1.78, 1.50], [1.22, 2.38, 1.35],
            [1.65, 1.25, 1.25], [2.75, 0.92, 1.20], [3.75, 0.72, 1.12]
        ];
        for (const [rx, rz, rad] of roadPatches) {
            const patch = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.05, 0.035, 14), dirtMat);
            patch.position.set(rx, 0.015, rz);
            patch.receiveShadow = true;
            this.yardGroup.add(patch);
        }

        /* ====== 1:1 AUTHENTIC WOW CLASSIC LION'S PRIDE INN (闪金镇·狮王之傲旅店) ====== */
        const inn = new THREE.Group();
        inn.position.set(-3.15, 0, -2.85);

        // A. Left Long Horizontal Tavern Wing (with Tall Red-Brick Chimney & Roof Dormers!)
        const leftFound = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 2.95), cobbleMat);
        leftFound.position.set(-1.35, 0.22, -0.15);
        leftFound.receiveShadow = true;
        const leftWall1 = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.58, 2.75), halfTimberMat);
        leftWall1.position.set(-1.35, 1.20, -0.15);
        leftWall1.castShadow = true;
        const leftWall2 = new THREE.Mesh(new THREE.BoxGeometry(3.42, 1.32, 2.95), halfTimberMat);
        leftWall2.position.set(-1.35, 2.62, -0.15);
        leftWall2.castShadow = true;
        const leftBeam = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.18, 3.06), darkBeamMat);
        leftBeam.position.set(-1.35, 1.96, -0.15);
        inn.add(leftFound, leftWall1, leftWall2, leftBeam);

        // Weathered Turquoise-Blue Pitched Roof over Left Wing
        const leftRoof = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 3.65, 3), blueRoofMat);
        leftRoof.rotation.z = Math.PI / 2;
        leftRoof.rotation.x = Math.PI / 6;
        leftRoof.scale.set(1.0, 1.0, 1.12);
        leftRoof.position.set(-1.35, 3.85, -0.15);
        leftRoof.castShadow = true;
        inn.add(leftRoof);

        // Iconic Massive Tall Red-Brick Chimney on Front-Left of Lion's Pride Inn (from 远看的闪金镇 & 正面看的闪金镇!)
        const brickChimneyBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.65, 0.88), redBrickMat);
        brickChimneyBase.position.set(-2.05, 1.82, 1.25);
        brickChimneyBase.castShadow = true;
        const brickChimneyTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.95, 0.74), redBrickMat);
        brickChimneyTop.position.set(-2.05, 4.55, 1.10);
        brickChimneyTop.castShadow = true;
        const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.84), cobbleMat);
        chimneyCap.position.set(-2.05, 5.56, 1.10);
        inn.add(brickChimneyBase, brickChimneyTop, chimneyCap);

        // Arched Roof Dormer Windows along the Blue Shingle Roof (from 右侧看的狮王之傲旅店!)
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

        // B. Right Projecting Front Gable Wing (with Large Arched 2nd-Floor Window, Projecting Apex Beam & Stone Corner Buttresses!)
        const rightWingX = 1.05;
        const rightFound = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.46, 3.45), cobbleMat);
        rightFound.position.set(rightWingX, 0.23, 0.18);
        rightFound.receiveShadow = true;
        const rightWall1 = new THREE.Mesh(new THREE.BoxGeometry(2.78, 1.64, 3.25), halfTimberMat);
        rightWall1.position.set(rightWingX, 1.25, 0.18);
        rightWall1.castShadow = true;
        const rightWall2 = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.48, 3.42), halfTimberMat);
        rightWall2.position.set(rightWingX, 2.78, 0.18);
        rightWall2.castShadow = true;
        const rightMidBeam = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.22, 3.55), darkBeamMat);
        rightMidBeam.position.set(rightWingX, 2.04, 0.18);
        inn.add(rightFound, rightWall1, rightWall2, rightMidBeam);

        // Tapered Stone-Inlaid Corner Buttress Pillars (from 正面看的闪金镇!)
        const tanTimberMat = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.78 });
        for (const bx of [-2.88, -0.18, 2.42]) {
            const buttress = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.35, 6), tanTimberMat);
            buttress.position.set(bx, 1.68, 1.75);
            buttress.castShadow = true;
            inn.add(buttress);
        }

        // Front-Facing Steep Turquoise-Blue Gable Roof + Thick Projecting Ridge Timber Beam!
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

        // Large Glowing Arched 2nd-Floor Window + Small Square Attic Window + Wide Ground Lattice Window!
        const archFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 0.16), darkBeamMat);
        archFrame.position.set(rightWingX, 2.76, 1.88);
        const archTopFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 16), darkBeamMat);
        archTopFrame.rotation.x = Math.PI / 2;
        archTopFrame.position.set(rightWingX, 3.22, 1.88);
        const archGlass = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.86, 0.18), glowingWindowMat);
        archGlass.position.set(rightWingX, 2.76, 1.89);
        const archTopGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.18, 16), glowingWindowMat);
        archTopGlass.rotation.x = Math.PI / 2;
        archTopGlass.position.set(rightWingX, 3.20, 1.89);

        const atticFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.16), darkBeamMat);
        atticFrame.position.set(rightWingX, 4.02, 1.86);
        const atticGlass = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.30, 0.18), glowingWindowMat);
        atticGlass.position.set(rightWingX, 4.02, 1.87);

        const groundLatticeFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.86, 0.18), darkBeamMat);
        groundLatticeFrame.position.set(rightWingX, 1.10, 1.82);
        const groundLatticeGlass = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.66, 0.20), glowingWindowMat);
        groundLatticeGlass.position.set(rightWingX, 1.10, 1.83);
        inn.add(archFrame, archTopFrame, archGlass, archTopGlass, atticFrame, atticGlass, groundLatticeFrame, groundLatticeGlass);

        // Wooden Hitching Rail & Tethered 3D Chestnut Horse in Front of Right Gable Window (from 正面看的闪金镇!)
        const hitchRail = new THREE.Group();
        hitchRail.position.set(rightWingX + 0.25, 0, 2.35);
        for (const hx of [-0.68, 0.68]) {
            const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 8), tanTimberMat);
            hp.position.set(hx, 0.39, 0);
            hitchRail.add(hp);
        }
        const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.48, 8), tanTimberMat);
        hBar.rotation.z = Math.PI / 2;
        hBar.position.y = 0.68;
        hitchRail.add(hBar);

        const horseMat = new THREE.MeshStandardMaterial({ color: 0x7c4722, roughness: 0.72 });
        const maneMat = new THREE.MeshStandardMaterial({ color: 0xf5deb3, roughness: 0.8 });
        const horse = new THREE.Group();
        horse.position.set(rightWingX + 0.65, 0, 2.68);
        horse.rotation.y = -0.35;
        const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 12), horseMat);
        hBody.rotation.x = Math.PI / 2;
        hBody.position.y = 0.78;
        hBody.castShadow = true;
        const hNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.44, 10), horseMat);
        hNeck.position.set(0, 1.06, -0.34);
        hNeck.rotation.x = -0.45;
        const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.36), horseMat);
        hHead.position.set(0, 1.20, -0.52);
        hHead.rotation.x = 0.32;
        const hTail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.46, 8), maneMat);
        hTail.position.set(0, 0.70, 0.46);
        hTail.rotation.x = -0.25;
        horse.add(hBody, hNeck, hHead, hTail);
        for (const lx of [-0.14, 0.14]) {
            for (const lz of [-0.24, 0.24]) {
                const hLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.68, 8), horseMat);
                hLeg.position.set(lx, 0.34, lz);
                horse.add(hLeg);
            }
        }
        inn.add(hitchRail, horse);

        // C. Covered Turquoise-Shingle Gable Entrance Porch at the Inner Junction (x = -0.55 -> world x ~ -3.7 / -2.85)
        const porchX = -0.52;
        const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.20, 1.25), cobbleMat);
        porchStep.position.set(porchX, 0.10, 1.85);
        porchStep.receiveShadow = true;
        porchStep.userData = { isPortal: "cabin" };

        const porchRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 1.32), blueRoofMat);
        porchRoofL.position.set(porchX - 0.44, 1.98, 1.92);
        porchRoofL.rotation.z = 0.48;
        porchRoofL.castShadow = true;
        const porchRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 1.32), blueRoofMat);
        porchRoofR.position.set(porchX + 0.44, 1.98, 1.92);
        porchRoofR.rotation.z = -0.48;
        porchRoofR.castShadow = true;

        for (const px of [porchX - 0.72, porchX + 0.72]) {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.72, 0.16), tanTimberMat);
            pillar.position.set(px, 0.96, 2.38);
            pillar.castShadow = true;
            inn.add(pillar);
        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.58, 0.16), darkBeamMat);
        doorFrame.position.set(porchX, 1.12, 1.32);
        const doorWood = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 1.44, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.70 })
        );
        doorWood.position.set(porchX, 1.08, 1.34);
        doorWood.userData = { isPortal: "cabin" };

        const signArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), darkBeamMat);
        signArm.position.set(porchX + 0.78, 1.92, 2.22);
        this.innSignBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.40, 0.52), goldMat);
        this.innSignBoard.position.set(porchX + 0.78, 1.64, 2.36);

        // Wooden Ale Barrels Beside Porch (from 正面看的闪金镇!)
        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.75 });
        for (const [bx, by, bz] of [[porchX + 0.85, 0.34, 1.88], [porchX + 1.18, 0.34, 1.96]]) {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.48, 12), barrelMat);
            barrel.position.set(bx, by, bz);
            barrel.castShadow = true;
            inn.add(barrel);
        }

        const lanternOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffcf56 })
        );
        lanternOrb.position.set(porchX - 0.72, 1.56, 2.48);
        inn.add(porchStep, porchRoofL, porchRoofR, doorFrame, doorWood, signArm, this.innSignBoard, lanternOrb);
        this.yardGroup.add(inn);

        // Red-Brick Chimney Smoke Puffs
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55, roughness: 1 });
        for (let i = 0; i < 4; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 10), smokeMat.clone());
            puff.position.set(-5.2, 5.6 + i * 0.48, -1.75);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.25 });
        }

        /* ====== 2. GOLDSHIRE BLACKSMITH FORGE ON THE RIGHT (右侧闪金镇铁匠铺 from 远看的闪金镇!) ====== */
        const smithy = new THREE.Group();
        smithy.position.set(5.35, 0, 0.55);
        smithy.rotation.y = -0.22;

        const smBase = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.38, 2.45), cobbleMat);
        smBase.position.y = 0.19;
        const smBody = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.85, 2.25), cobbleMat);
        smBody.position.y = 1.28;
        smBody.castShadow = true;
        const smRoof = new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.38, 4), blueRoofMat);
        smRoof.rotation.y = Math.PI / 4;
        smRoof.position.y = 2.86;
        smRoof.castShadow = true;

        // Tapered Stone Forge Chimney Hood & Glowing Orange Furnace Opening with 4 Bars!
        const forgeHood = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.62, 1.85, 4), cobbleMat);
        forgeHood.rotation.y = Math.PI / 4;
        forgeHood.position.set(0.15, 2.25, 1.15);
        const furnaceFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.52, 0.22), darkBeamMat);
        furnaceFrame.position.set(0.15, 0.92, 1.12);
        const furnaceGlow = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 0.36, 0.24),
            new THREE.MeshBasicMaterial({ color: 0xff8c1a })
        );
        furnaceGlow.position.set(0.15, 0.92, 1.13);
        smithy.add(smBase, smBody, smRoof, forgeHood, furnaceFrame, furnaceGlow);
        for (const barX of [-0.24, 0.0, 0.24]) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.26), cobbleMat);
            bar.position.set(0.15 + barX, 0.92, 1.14);
            smithy.add(bar);
        }
        this.yardGroup.add(smithy);

        /* ====== 3. GOLDSHIRE SPLIT-RAIL WOODEN FENCES & WOODEN T-POST HANGING LANTERNS (from 远看的闪金镇!) ====== */
        const buildFenceSegment = (fx, fz, rotY) => {
            const fg = new THREE.Group();
            fg.position.set(fx, 0, fz);
            fg.rotation.y = rotY;
            for (const px of [-0.68, 0.68]) {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.74, 8), tanTimberMat);
                post.position.set(px, 0.37, 0);
                post.castShadow = true;
                fg.add(post);
            }
            for (const ry of [0.28, 0.56]) {
                const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.44, 8), tanTimberMat);
                rail.rotation.z = Math.PI / 2;
                rail.position.y = ry;
                fg.add(rail);
            }
            this.yardGroup.add(fg);
        };
        buildFenceSegment(-3.85, 1.65, 0.25);
        buildFenceSegment(3.15, 1.85, -0.18);

        const buildWoodenLanternPost = (lx, lz) => {
            const lg = new THREE.Group();
            lg.position.set(lx, 0, lz);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.92, 8), tanTimberMat);
            post.position.y = 0.96;
            post.castShadow = true;
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.08), tanTimberMat);
            arm.position.set(0.18, 1.78, 0);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), glowingWindowMat);
            lamp.position.set(0.38, 1.56, 0);
            lg.add(post, arm, lamp);
            this.yardGroup.add(lg);
        };
        buildWoodenLanternPost(-2.75, 1.35);
        buildWoodenLanternPost(2.45, 1.45);

        /* ====== 4. 3D ELWYNN GREAT-TREE ALLIANCE WATCHTOWER (大树皇家军需哨塔) ====== */
        const treeBastion = new THREE.Group();
        treeBastion.position.set(3.85, 0, -2.05);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.98, 2.7, 16), darkBeamMat);
        trunk.position.y = 1.35;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeBastion.add(trunk);

        const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.36, 0.22, 18), darkBeamMat);
        deck.position.set(-0.2, 2.22, 0.25);
        deck.castShadow = true;
        deck.receiveShadow = true;
        deck.userData = { npcId: "quartermaster" };
        treeBastion.add(deck);

        const towerHut = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.15, 1.12), halfTimberMat);
        towerHut.position.set(0.28, 2.86, -0.36);
        towerHut.castShadow = true;
        towerHut.userData = { npcId: "quartermaster" };
        const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.85, 4), blueRoofMat);
        towerRoof.rotation.y = Math.PI / 4;
        towerRoof.position.set(0.28, 3.82, -0.36);
        treeBastion.add(towerHut, towerRoof);

        for (let a = -0.8; a <= 1.5; a += 0.58) {
            const rx = -0.2 + Math.cos(a) * 1.34;
            const rz = 0.25 + Math.sin(a) * 1.34;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.46, 0.10), darkBeamMat);
            post.position.set(rx, 2.48, rz);
            const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.05, 6), goldMat);
            shield.rotation.x = Math.PI / 2;
            shield.rotation.z = -a;
            shield.position.set(rx * 1.04, 2.46, rz * 1.04);
            treeBastion.add(post, shield);
        }

        const ladderGroup = new THREE.Group();
        ladderGroup.position.set(-1.08, 1.12, 0.88);
        ladderGroup.rotation.x = -0.26;
        ladderGroup.rotation.z = -0.14;
        for (const lx of [-0.24, 0.24]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.34, 0.08), darkBeamMat);
            rail.position.x = lx;
            rail.userData = { npcId: "quartermaster" };
            ladderGroup.add(rail);
        }
        for (let ly = -0.88; ly <= 0.88; ly += 0.34) {
            const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.50, 8), darkBeamMat);
            rung.rotation.z = Math.PI / 2;
            rung.position.y = ly;
            rung.userData = { npcId: "quartermaster" };
            ladderGroup.add(rung);
        }
        treeBastion.add(ladderGroup);

        const elwynnLeaves = [0x2d6a31, 0x3f8238, 0x7c8c2b, 0x357536, 0x9c7224];
        const canopyOffsets = [
            [0.3, 4.1, -0.4, 1.4],
            [-0.95, 3.8, -0.3, 1.08],
            [1.15, 3.7, 0.2, 1.12],
            [0.1, 4.65, 0.2, 1.18],
            [0.65, 3.6, -1.1, 1.05]
        ];
        canopyOffsets.forEach(([cx, cy, cz, r], idx) => {
            const foliage = new THREE.Mesh(
                new THREE.SphereGeometry(r, 18, 16),
                new THREE.MeshStandardMaterial({ color: elwynnLeaves[idx % elwynnLeaves.length], roughness: 0.86 })
            );
            foliage.position.set(cx, cy, cz);
            foliage.castShadow = true;
            treeBastion.add(foliage);
        });
        this.yardGroup.add(treeBastion);

        // Towering Giant Elwynn Forest Broadleaf Oak Trees (matching the massive trunks & leafy canopy in the WoW screenshots!)
        const oakLeafMat1 = new THREE.MeshStandardMaterial({ color: 0x2c612a, roughness: 0.88 });
        const oakLeafMat2 = new THREE.MeshStandardMaterial({ color: 0x45752d, roughness: 0.88 });
        for (const [tx, tz, sc] of [[-7.2, -3.6, 1.35], [-5.8, -6.2, 1.5], [-0.4, -5.8, 1.45], [6.8, -4.4, 1.35], [8.2, -1.5, 1.25]]) {
            const oak = new THREE.Group();
            oak.position.set(tx, 0, tz);
            oak.scale.setScalar(sc);
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 2.8, 10), tanTimberMat);
            trk.position.y = 1.4;
            trk.castShadow = true;
            const cr1 = new THREE.Mesh(new THREE.SphereGeometry(1.35, 14, 12), oakLeafMat1);
            cr1.position.set(0, 3.1, 0);
            cr1.castShadow = true;
            const cr2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), oakLeafMat2);
            cr2.position.set(0.65, 2.75, 0.35);
            oak.add(trk, cr1, cr2);
            this.yardGroup.add(oak);
        }

        // Floating Golden Elwynn Forest Sunbeam Motes
        const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        for (let i = 0; i < 12; i++) {
            const mote = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), moteMat);
            mote.position.set(-3.5 + Math.random() * 8.0, 0.6 + Math.random() * 1.8, -1.5 + Math.random() * 3.8);
            this.yardGroup.add(mote);
            this.arcaneMotes.push({ mesh: mote, baseY: mote.position.y, phase: i * 1.1 });
        }
    }

    _buildSouthBankHomestead({ cobbleMat, halfTimberMat, blueRoofMat, darkBeamMat, goldMat, glowingWindowMat }) {
        // 3D Hero's Homestead Cottage Across the Bridge + Surrounded by Walkable South-Bank Open Meadow!
        const house = new THREE.Group();
        house.position.set(-2.65, 0, 6.55);
        house.rotation.y = 0.55; // Faces southeast toward camera & South-Bank Open Lawn!

        const redBrickMat = new THREE.MeshStandardMaterial({ map: makeRedBrickTexture(), roughness: 0.84 });
        const tanTimberMat = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.78 });

        const found = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.36, 2.35), cobbleMat);
        found.position.y = 0.18;
        found.receiveShadow = true;

        const wall1 = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.56, 2.18), halfTimberMat);
        wall1.position.y = 1.14;
        wall1.castShadow = true;

        const midBeam = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.16, 2.34), darkBeamMat);
        midBeam.position.y = 1.94;

        const atticGable = new THREE.Mesh(new THREE.ConeGeometry(1.88, 1.38, 4), halfTimberMat);
        atticGable.rotation.y = Math.PI / 4;
        atticGable.scale.set(1.06, 1.0, 0.88);
        atticGable.position.y = 2.68;

        const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.15, 2.68), blueRoofMat);
        roofL.position.set(-0.74, 2.68, 0);
        roofL.rotation.z = 0.62;
        roofL.castShadow = true;

        const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.15, 2.68), blueRoofMat);
        roofR.position.set(0.74, 2.68, 0);
        roofR.rotation.z = -0.62;
        roofR.castShadow = true;

        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 2.92), tanTimberMat);
        ridge.position.set(0, 3.22, 0.05);

        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.95, 0.58), redBrickMat);
        chimney.position.set(-1.05, 1.95, -0.35);
        chimney.castShadow = true;

        house.add(found, wall1, midBeam, atticGable, roofL, roofR, ridge, chimney);

        // Glowing Cozy Home Windows (Front & East Lawn-Facing Side)
        for (const wx of [-0.82, 0.82]) {
            const wf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.14), darkBeamMat);
            wf.position.set(wx, 1.22, 1.10);
            const wg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.16), glowingWindowMat);
            wg.position.set(wx, 1.22, 1.11);
            house.add(wf, wg);
        }
        const atticWinF = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.14), darkBeamMat);
        atticWinF.position.set(0, 2.46, 1.06);
        const atticWinG = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.30, 0.16), glowingWindowMat);
        atticWinG.position.set(0, 2.46, 1.07);
        const sideWinF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.78), darkBeamMat);
        sideWinF.position.set(1.35, 1.22, 0.0);
        const sideWinG = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.62), glowingWindowMat);
        sideWinG.position.set(1.36, 1.22, 0.0);
        house.add(atticWinF, atticWinG, sideWinF, sideWinG);

        // Covered Front Porch & Interactive Wooden Front Door (Enters "home" Interior!)
        const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.92), cobbleMat);
        porchStep.position.set(0, 0.09, 1.48);
        porchStep.receiveShadow = true;
        porchStep.userData = { isPortal: "home" };

        const porchRoof = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.56, 4), blueRoofMat);
        porchRoof.rotation.y = Math.PI / 4;
        porchRoof.scale.set(1.05, 1.0, 0.76);
        porchRoof.position.set(0, 2.02, 1.52);
        porchRoof.castShadow = true;

        for (const px of [-0.54, 0.54]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.62, 0.12), tanTimberMat);
            post.position.set(px, 0.92, 1.84);
            post.castShadow = true;
            house.add(post);
        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.38, 0.14), darkBeamMat);
        doorFrame.position.set(0, 1.02, 1.10);
        const doorWood = new THREE.Mesh(
            new THREE.BoxGeometry(0.76, 1.26, 0.16),
            new THREE.MeshStandardMaterial({ color: 0x6b3b19, roughness: 0.68 })
        );
        doorWood.position.set(0, 0.98, 1.12);
        doorWood.userData = { isPortal: "home" };
        const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 16), goldMat);
        doorRing.position.set(0.22, 0.96, 1.21);
        doorRing.userData = { isPortal: "home" };

        const porchLantern = new THREE.Mesh(
            new THREE.SphereGeometry(0.10, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xffdf7a })
        );
        porchLantern.position.set(0.56, 1.54, 1.92);

        house.add(porchStep, porchRoof, doorFrame, doorWood, doorRing, porchLantern);
        this.yardGroup.add(house);

        // South-Bank Open Meadow Perimeter Wooden Fences, Trees & Flower Garden around the Open Walkable Ground!
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b7a33, roughness: 0.86 });
        const flowerColors = [0xf472b6, 0xfacc15, 0x60a5fa];
        for (let f = 0; f < 6; f++) {
            const bush = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), leafMat);
            bush.scale.set(1.2, 0.75, 1.0);
            bush.position.set(-0.95 + (f % 3) * 0.46, 0.14, 5.45 + Math.floor(f / 3) * 0.42);
            const bloom = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 8, 8),
                new THREE.MeshBasicMaterial({ color: flowerColors[f % flowerColors.length] })
            );
            bloom.position.set(bush.position.x, 0.30, bush.position.z + 0.05);
            this.yardGroup.add(bush, bloom);
        }

        for (const [fx, fz, rotY] of [[3.85, 5.35, -0.15], [4.95, 7.25, 1.42], [-4.65, 8.65, 1.38]]) {
            const fg = new THREE.Group();
            fg.position.set(fx, 0, fz);
            fg.rotation.y = rotY;
            for (const px of [-0.68, 0.68]) {
                const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 8), tanTimberMat);
                p.position.set(px, 0.36, 0);
                fg.add(p);
            }
            for (const ry of [0.26, 0.54]) {
                const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.44, 8), tanTimberMat);
                r.rotation.z = Math.PI / 2;
                r.position.y = ry;
                fg.add(r);
            }
            this.yardGroup.add(fg);
        }

        for (const [tx, tz, sc] of [[5.6, 6.2, 1.15], [5.4, 9.8, 1.25], [-5.4, 9.6, 1.2]]) {
            const tree = new THREE.Group();
            tree.position.set(tx, 0, tz);
            tree.scale.setScalar(sc);
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 2.3, 10), tanTimberMat);
            trk.position.y = 1.15;
            trk.castShadow = true;
            const cr = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), leafMat);
            cr.position.y = 2.6;
            cr.castShadow = true;
            tree.add(trk, cr);
            this.yardGroup.add(tree);
        }
    }

    /* ================= 2. 3D Lion's Pride Inn Tavern Hall Interior ("cabin") ================= */

    _buildLionsPrideInnInterior() {
        this.cabinGroup = new THREE.Group();
        this.cabinGroup.visible = false;
        this.scene.add(this.cabinGroup);

        const floorMat = new THREE.MeshStandardMaterial({ map: makeDarkOakPlankTexture("#5c3a1e", "#36200f"), roughness: 0.74 });
        const wallMat = new THREE.MeshStandardMaterial({ map: makeHalfTimberPlasterTexture(), roughness: 0.82 });
        const stoneMat = new THREE.MeshStandardMaterial({ map: makeCobblestoneTexture(), roughness: 0.88 });
        const darkOakMat = new THREE.MeshStandardMaterial({ color: 0x432711, roughness: 0.68 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.28, metalness: 0.78 });
        const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 });
        const crimsonRugMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.9 });

        // Dark Oak Tavern Floor (Expanded Full-Screen Walkable Hall!)
        const floor = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.5, 11.4), floorMat);
        floor.position.set(0, -0.25, 0.4);
        floor.receiveShadow = true;
        this.cabinGroup.add(floor);
        this.cabinWalkFloor = floor;

        // Royal Stormwind Alliance Crest Rug in Center of Inn
        const rugGoldBorder = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.03, 32), goldMat);
        rugGoldBorder.position.set(0, 0.015, 0.4);
        const rugBlue = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 0.036, 32), royalBlueMat);
        rugBlue.position.set(0, 0.018, 0.4);
        const rugCrimsonInner = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 32), crimsonRugMat);
        rugCrimsonInner.position.set(0, 0.021, 0.4);
        this.cabinGroup.add(rugGoldBorder, rugBlue, rugCrimsonInner);

        // Half-Timbered Medieval Tavern Walls
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.2, 3.8, 0.36), wallMat);
        backWall.position.set(0, 1.9, -4.22);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), wallMat);
        leftWall.position.set(-8.42, 1.9, 0.4);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), wallMat);
        rightWall.position.set(8.42, 1.9, 0.4);
        this.cabinGroup.add(backWall, leftWall, rightWall);

        // Alliance Blue & Gold Banners Hanging on Back Tavern Wall
        for (const bx of [-2.4, 2.4]) {
            const banner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.06), royalBlueMat);
            banner.position.set(bx, 2.25, -3.98);
            const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 8), goldMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(bx, 2.35, -3.96);
            this.cabinGroup.add(banner, crest);
        }

        // Massive Roaring 3D Stone Tavern Hearth Fireplace (Left Wall)
        const hearthGroup = new THREE.Group();
        hearthGroup.position.set(-4.5, 0, -1.2);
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
                new THREE.ConeGeometry(0.22, 0.68, 10),
                new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b00 : 0xfef08a })
            );
            flame.position.set(0.48, 0.38, -0.42 + i * 0.28);
            hearthGroup.add(flame);
            this.fireFlames.push({ mesh: flame, phase: i * 1.7 });
        }
        this.cabinGroup.add(hearthGroup);

        // Commander's Oak War-Table Behind Marshal Dughan
        const warTable = new THREE.Group();
        warTable.position.set(0, 0, -2.35);
        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.25), darkOakMat);
        tableTop.position.y = 0.90;
        tableTop.castShadow = true;
        warTable.add(tableTop);
        for (const lx of [-1.2, 1.2]) {
            for (const lz of [-0.48, 0.48]) {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 0.16), darkOakMat);
                leg.position.set(lx, 0.44, lz);
                warTable.add(leg);
            }
        }
        // Parchment Strategy Map & Glowing Tavern Candle on Table
        const mapScroll = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.72), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
        mapScroll.position.set(-0.2, 1.0, 0.05);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0xfffbeb }));
        candle.position.set(0.95, 1.10, -0.2);
        const candleFlame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        candleFlame.position.set(0.95, 1.26, -0.2);
        warTable.add(mapScroll, candle, candleFlame);
        this.cabinGroup.add(warTable);

        // Lion's Pride Inn Oak Bar Counter & Stacked Dwarven Ale Kegs (Right Wall)
        const barCounter = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.12, 3.4), darkOakMat);
        barCounter.position.set(3.85, 0.56, -0.9);
        barCounter.castShadow = true;
        this.cabinGroup.add(barCounter);

        const kegMat = new THREE.MeshStandardMaterial({ color: 0x78441c, roughness: 0.72 });
        for (let r = 0; r < 2; r++) {
            for (let k = 0; k < 3; k++) {
                const keg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.64, 14), kegMat);
                keg.rotation.z = Math.PI / 2;
                keg.position.set(4.65, 0.42 + r * 0.58, -2.0 + k * 0.85);
                keg.castShadow = true;
                this.cabinGroup.add(keg);
            }
        }

        // Glowing Royal Blue & Gold Tavern Exit Threshold Mat (z = +3.35)
        const exitThreshold = new THREE.Mesh(
            new THREE.BoxGeometry(2.1, 0.06, 0.95),
            new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e40af, emissiveIntensity: 0.25, roughness: 0.75 })
        );
        exitThreshold.position.set(0, 0.03, 3.35);
        exitThreshold.userData = { isPortal: "yard" };
        this.cabinGroup.add(exitThreshold);
    }

    /* ================= 2B. 3D Elf Hero's Cozy Manor Home Across the Bridge ("home") ================= */

    _buildElfHeroHomeInterior() {
        this.homeGroup = new THREE.Group();
        this.homeGroup.visible = false;
        this.scene.add(this.homeGroup);

        const floorMat = new THREE.MeshStandardMaterial({ map: makeDarkOakPlankTexture("#6b3f21", "#3e2210"), roughness: 0.68 });
        const wallMat = new THREE.MeshStandardMaterial({ map: makeHalfTimberPlasterTexture(), roughness: 0.8 });
        const stoneMat = new THREE.MeshStandardMaterial({ map: makeCobblestoneTexture(), roughness: 0.86 });
        const oakMat = new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.66 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.82 });
        const crimsonRugMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.88 });
        const innerGoldRugMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
        const windowGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.72, roughness: 0.2 });

        // Warm Polished Elven Cherry-Oak Floor (Expanded Full-Screen Walkable Manor Hall!)
        const floor = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.5, 11.4), floorMat);
        floor.position.set(0, -0.25, 0.4);
        floor.receiveShadow = true;
        this.homeGroup.add(floor);
        this.homeWalkFloor = floor;

        // Cozy Quel'Thalas Crimson & Sunwell Gold Woven Living-Room Rug
        const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.03, 36), goldMat);
        rugOuter.position.set(-0.4, 0.015, 0.35);
        const rugMid = new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.036, 36), crimsonRugMat);
        rugMid.position.set(-0.4, 0.018, 0.35);
        const rugCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.041, 36), innerGoldRugMat);
        rugCenter.position.set(-0.4, 0.021, 0.35);
        this.homeGroup.add(rugOuter, rugMid, rugCenter);

        // Cozy Manor Half-Timbered Walls + Sunlit Windows Overlooking Crystalbrook
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.2, 3.8, 0.36), wallMat);
        backWall.position.set(0, 1.9, -4.12);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), wallMat);
        leftWall.position.set(-8.42, 1.9, 0.4);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 11.4), wallMat);
        rightWall.position.set(8.42, 1.9, 0.4);
        this.homeGroup.add(backWall, leftWall, rightWall);

        for (const wx of [-3.25, 1.65]) {
            const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.32, 0.12), oakMat);
            wFrame.position.set(wx, 2.25, -3.92);
            const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.10, 0.14), windowGlowMat);
            wPane.position.set(wx, 2.25, -3.91);
            this.homeGroup.add(wFrame, wPane);
        }

        // Home Warm Stone Fireplace on Left Wall (Beside the Reclining Lounge Chair!)
        const homeHearth = new THREE.Group();
        homeHearth.position.set(-5.65, 0, -1.05);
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
                new THREE.ConeGeometry(0.20, 0.62, 10),
                new THREE.MeshBasicMaterial({ color: i === 1 ? 0xfef08a : 0xff7b00 })
            );
            fl.position.set(0.45, 0.36, -0.32 + i * 0.32);
            homeHearth.add(fl);
            this.homeFireFlames.push({ mesh: fl, phase: i * 1.9 });
        }
        this.homeGroup.add(homeHearth);

        // Elven Bookshelf along Back Wall
        const shelf = new THREE.Group();
        shelf.position.set(-1.85, 0, -3.45);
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
                    new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length], roughness: 0.6 })
                );
                bk.position.set(-0.32, 0.62 + row * 0.64, -0.68 + b * 0.32);
                shelf.add(bk);
            }
        }
        this.homeGroup.add(shelf);

        // 1. Interactive 3D Arcane Attribute Mirror Stand
        this.homeAltarGroup = buildHomeAttributeAltar3D();
        this.homeAltarGroup.position.set(-0.25, 0, -2.18);
        this.homeGroup.add(this.homeAltarGroup);
        this._registerHomeProp(
            "attributes",
            this.homeAltarGroup,
            new THREE.Vector3(-0.25, 0, -0.92),
            new THREE.Vector3(-0.25, -0.10, -1.68),
            "奥术属性星盘台",
            ""
        );

        // 2. Interactive 3D Reclining Lounge Chair
        this.homeChairGroup = buildHomeLoungeChair3D();
        this.homeChairGroup.position.set(-2.65, 0, -0.55);
        this.homeChairGroup.rotation.y = 0.28;
        this.homeGroup.add(this.homeChairGroup);
        this._registerHomeProp(
            "chair",
            this.homeChairGroup,
            new THREE.Vector3(-1.68, 0, -0.35),
            new THREE.Vector3(-2.65, -0.06, 0.42),
            "壁炉软垫躺椅",
            ""
        );

        // 3. Interactive 3D Pettable Silver-Shaded Housecat Mimi
        this.homeCatGroup = buildHomePetCat3D();
        this.homeCatGroup.position.set(1.15, 0, 0.18);
        this.homeCatGroup.rotation.y = -0.32;
        this.homeGroup.add(this.homeCatGroup);
        this._registerHomeProp(
            "cat",
            this.homeCatGroup,
            new THREE.Vector3(0.45, 0, 0.62),
            new THREE.Vector3(1.15, -0.08, 0.85),
            "家养灵猫·咪咪",
            ""
        );

        // 4. Interactive 3D Covered Wooden Wagon Stall + Bearded Green-Shirt Daily Chronicle Merchant NPC (o8qw0 & snn93!)
        this.homeChronicleStallGroup = buildHomeChronicleStallAndNpc3D();
        this.homeChronicleStallGroup.position.set(3.85, 0, -1.35);
        this.homeChronicleStallGroup.rotation.y = -0.38;
        this.homeGroup.add(this.homeChronicleStallGroup);
        this._registerHomeProp(
            "calendar",
            this.homeChronicleStallGroup,
            new THREE.Vector3(2.85, 0, 0.22),
            new THREE.Vector3(3.75, -0.08, -0.35),
            "博丁 <每日记事>",
            "点击打开日历"
        );

        // Floating Cat Meow Speech Bubble Element
        this.catSpeechEl = document.createElement("div");
        this.catSpeechEl.className = "cat3d-speech-bubble is-hidden";
        this.labelsLayer.appendChild(this.catSpeechEl);

        // Glowing Golden-Crimson Home Front Door Threshold Mat (Return across Bridge to Goldshire!)
        const homeExitMat = new THREE.Mesh(
            new THREE.BoxGeometry(2.15, 0.06, 0.95),
            new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0xd97706, emissiveIntensity: 0.28, roughness: 0.72 })
        );
        homeExitMat.position.set(0, 0.03, 3.28);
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

    /* ================= 3. Instantiate 3D Male Elf Protagonist & 3 WoW 3D NPCs ================= */

    _buildCharacters() {
        // Protagonist: 3D WoW Night Elf Mage Hero (+ Mounted Armored Saber-Tooth Tiger child!)
        this.heroCat = buildMaleElfHero3D();
        this.riderTigerMount = buildArmoredFrostsaber3D();
        this.riderTigerMount.visible = false;
        this.heroCat.add(this.riderTigerMount);

        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.labelsLayer.appendChild(this.heroLabelEl);

        // 1000-Gold Virtual Mount Parked in South-Bank Homestead Open Lawn (when owned & dismounted!)
        this.yardTigerProp = buildArmoredFrostsaber3D();
        this.yardTigerProp.position.set(2.15, 0, 6.85);
        this.yardTigerProp.rotation.y = -0.42;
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
        marshalGroup.position.set(0.0, 0, -1.05);
        const marshalMarker = buildQuestMarker3D();
        marshalMarker.position.set(0, 2.22, 0);
        marshalGroup.add(marshalMarker);
        this.cabinGroup.add(marshalGroup);
        this._registerNpc3D("commander", "cabin", marshalGroup, marshalMarker, new THREE.Vector3(0.0, 0, 0.25));

        // 3D NPC 2: Elven Ranger Trainer Serin (Outside in Goldshire Courtyard)
        const rangerGroup = buildElvenRangerNpc3D();
        rangerGroup.position.set(-0.85, 0, -0.25);
        rangerGroup.rotation.y = 0.28;
        const rangerMarker = buildQuestMarker3D();
        rangerMarker.position.set(0, 2.18, 0);
        rangerGroup.add(rangerMarker);
        this.yardGroup.add(rangerGroup);
        this._registerNpc3D("loremaster", "yard", rangerGroup, rangerMarker, new THREE.Vector3(-0.85, 0, 0.98));

        // 3D NPC 3: Dwarven Royal Quartermaster Bronzebeard (Up on the 3D Great-Tree Watchtower!)
        const dwarfGroup = buildDwarfQuartermasterNpc3D();
        dwarfGroup.position.set(3.25, 2.33, -1.45);
        dwarfGroup.rotation.y = -0.48;
        const dwarfMarker = buildQuestMarker3D();
        dwarfMarker.position.set(0, 1.92, 0);
        dwarfMarker.userData.setMode("gift");
        dwarfGroup.add(dwarfMarker);
        this.yardGroup.add(dwarfGroup);
        this._registerNpc3D("quartermaster", "yard", dwarfGroup, dwarfMarker, new THREE.Vector3(2.42, 0, -0.62));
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

    /* ================= 4. Raycasting, Orbit Rotation & WASD Movement ================= */

    _bindInteractions() {
        this.raycaster = new THREE.Raycaster();
        this.pointerNdc = new THREE.Vector2();

        let isDragging = false;
        let downX = 0;
        let downY = 0;
        let startYaw = 0;

        const dom = this.renderer.domElement;

        dom.addEventListener("pointerdown", (ev) => {
            isDragging = true;
            downX = ev.clientX;
            downY = ev.clientY;
            startYaw = this.cameraYaw;
        });

        window.addEventListener("pointermove", (ev) => {
            if (!isDragging) return;
            const dx = ev.clientX - downX;
            if (Math.abs(dx) > 6) {
                this.cameraYaw = Math.max(-0.88, Math.min(0.88, startYaw - dx * 0.0045));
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
            this.cameraDist = Math.max(7.6, Math.min(15.2, this.cameraDist + ev.deltaY * 0.005));
        }, { passive: false });

        window.addEventListener("resize", () => this.resize());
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
                        ? new THREE.Vector3(-2.85, 0, -0.55)
                        : new THREE.Vector3(0, 0, 3.12);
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
        if (this.heroPos.z < 3.9) {
            // Cross southward over the Crystalbrook Bridge onto the walkable South-Bank Open Ground!
            this.walkHeroToPoint(new THREE.Vector3(0.95, 0, 6.25));
        } else {
            // Cross northward over the bridge back to Goldshire Village!
            this.walkHeroToPoint(new THREE.Vector3(1.15, 0, 1.85));
        }
    }

    walkToSouthBankHomeDoorAndEnter() {
        if (this.currentSceneName !== "yard") {
            if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
            return;
        }
        // Walk across the bridge (if on North Bank), across the South-Bank yard path to the House front porch, then enter Home!
        this.walkHeroToPoint(new THREE.Vector3(-1.45, 0, 8.28), () => {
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
        this.walkHeroToPoint(new THREE.Vector3(1.52, 0, 6.85), () => {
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
            // 1. Bridge corridor over Crystalbrook River (2.72 < z < 5.02)
            if (z > 2.72 && z < 5.02) {
                if (fromClick || Math.abs(x - 1.35) <= 1.25 || (this.heroPos.z > 2.68 && this.heroPos.z < 5.06)) {
                    return new THREE.Vector3(
                        Math.max(0.82, Math.min(1.88, x)),
                        0,
                        Math.max(2.72, Math.min(5.02, z))
                    );
                }
                const bankZ = this.heroPos.z >= 3.9 ? 5.04 : 2.70;
                return new THREE.Vector3(
                    Math.max(-16.5, Math.min(16.5, x)),
                    0,
                    bankZ
                );
            }

            // 2. Full-Screen South-Bank Open Walkable Ground Around Hero's Homestead House (z >= 5.02)
            if (z >= 5.02) {
                let sx = Math.max(-16.5, Math.min(16.5, x));
                let sz = Math.max(5.02, Math.min(17.5, z));
                // Slide cleanly outside the solid walls of the South-Bank Homestead Cottage (centered at -2.65, 6.55)
                if (sx > -4.25 && sx < -1.15 && sz > 5.15 && sz < 7.92) {
                    if (sz >= 7.15 || this.heroPos.z >= 7.85) {
                        sz = 7.95;
                    } else if (sx <= -2.65) {
                        sx = -4.28;
                    } else {
                        sx = -1.12;
                    }
                }
                return new THREE.Vector3(sx, 0, sz);
            }

            // 3. Full-Screen North-Bank Goldshire Terrain (z <= 2.72 across entire screen!)
            let nx = Math.max(-16.5, Math.min(16.5, x));
            let nz = Math.max(-11.5, Math.min(2.72, z));
            // Slide around solid walls of Lion's Pride Inn (-6.3..-0.45, -4.6..-1.15)
            if (nx > -6.35 && nx < -0.45 && nz > -4.65 && nz < -1.15) {
                if (this.heroPos.z >= -1.25) nz = -1.12;
                else if (nx < -3.4) nx = -6.38;
                else nx = -0.42;
            }
            // Slide around solid walls of Blacksmith Forge (3.75..6.95, -0.75..1.82)
            if (nx > 3.75 && nx < 6.95 && nz > -0.75 && nz < 1.82) {
                if (this.heroPos.x <= 3.85) nx = 3.72;
                else nz = 1.85;
            }
            return new THREE.Vector3(nx, 0, nz);
        }

        // Full-Screen Indoor Walkable Hall ("cabin" & "home")
        let ix = Math.max(-7.3, Math.min(7.3, x));
        let iz = Math.max(-3.05, Math.min(4.55, z));
        if (this.currentSceneName === "home" && ix > 2.45 && ix < 5.25 && iz < -0.25) {
            // Keep clear of the solid wooden wagon chassis inside Home while allowing walking right up to the merchant
            iz = -0.22;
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
        const speed = this.isHeroMountedOnTiger ? 0.54 : 0.36;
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

        // Auto-route across the arched Crystalbrook Bridge whenever crossing between North Bank & South Bank!
        if (this.currentSceneName === "yard") {
            const heroNorth = this.heroPos.z <= 2.82;
            const heroSouth = this.heroPos.z >= 4.95;
            const destNorth = finalTarget.z <= 2.82;
            const destSouth = finalTarget.z >= 4.95;

            if (heroNorth && destSouth) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(1.35, 0, 2.76),
                    new THREE.Vector3(1.35, 0, 5.08),
                    finalTarget
                );
            } else if (heroSouth && destNorth) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(1.35, 0, 5.08),
                    new THREE.Vector3(1.35, 0, 2.76),
                    finalTarget
                );
            } else if (!heroNorth && !heroSouth && (destNorth || destSouth)) {
                this.heroWaypointQueue.push(
                    new THREE.Vector3(1.35, 0, destSouth ? 5.08 : 2.76),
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
        this.walkHeroToPoint(entry.approachPos, () => {
            this.heroFacingYaw = Math.atan2(
                entry.group.position.x - this.heroPos.x,
                entry.group.position.z - this.heroPos.z
            );
            if (typeof this.onSelectNpc === "function") {
                this.onSelectNpc(npcId);
            }
        });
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

        // If already standing right beside the cat/altar/chair, interact immediately so repeated cat petting has zero walk lag!
        if (dist <= 0.46) {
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
        } else if (this.heroCat) {
            this.heroCat.rotation.x = 0;
            this.heroCat.rotation.z = 0;
            this.heroCat.position.y = 0;
            const ud = this.heroCat.userData;
            if (ud?.headGroup) ud.headGroup.rotation.set(0, 0, 0);
            if (ud?.heroSword) ud.heroSword.visible = true;
            this.heroPos.set(-1.38, 0, -0.35);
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

        // Spawn cute 3D floating golden/rose heart orbs above Mimi!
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
        if (this.currentSceneName === "yard") {
            if (this.heroPos.distanceTo(new THREE.Vector3(-2.85, 0, -0.62)) < 0.66) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("cabin");
                return;
            }
            // Entering the front porch door of Hero's South-Bank Homestead House enters Home Interior!
            if (this.heroPos.distanceTo(new THREE.Vector3(-1.68, 0, 8.05)) < 0.72) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
                return;
            }
        } else if (this.currentSceneName === "cabin") {
            if (this.heroPos.distanceTo(new THREE.Vector3(0, 0, 3.28)) < 0.66) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("yard");
                return;
            }
        } else if (this.currentSceneName === "home") {
            if (this.heroPos.distanceTo(new THREE.Vector3(0, 0, 3.22)) < 0.66) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("yard_from_bridge");
                return;
            }
        }

        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) continue;
            const flatDist = Math.hypot(
                this.heroPos.x - entry.approachPos.x,
                this.heroPos.z - entry.approachPos.z
            );
            if (flatDist < 0.60) {
                if (typeof this.onSelectNpc === "function") this.onSelectNpc(entry.id);
                break;
            }
        }
    }

    setScene(sceneName, { spawnAtDoor = false, spawnFromBridge = false } = {}) {
        this.standUpFromChair();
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
            this.scene.background = new THREE.Color(isYard ? 0x7daee0 : (isHome ? 0x1f140d : 0x1a120b));
            this.scene.fog.color.setHex(isYard ? 0x99bddb : (isHome ? 0x261810 : 0x22170e));
        }
        if (this.fireplaceLight) {
            this.fireplaceLight.intensity = isYard ? 0 : 2.6;
        }
        if (this.lanternLight) {
            this.lanternLight.intensity = isYard ? 1.8 : 0;
        }
        if (this.sunLight) {
            this.sunLight.intensity = isYard ? 1.85 : (isHome ? 1.22 : 1.05);
        }

        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.cameraYaw = isYard ? 0.10 : 0.0;

        if (isYard) {
            if (spawnFromBridge) {
                // Stepping out of your South-Bank House spawns right on your South-Bank Open Lawn outside the front porch!
                this.heroPos.set(-1.35, 0, 8.35);
                this.heroFacingYaw = 0.72;
            } else if (spawnAtDoor) {
                this.heroPos.set(-2.65, 0, -0.05);
                this.heroFacingYaw = 0.35;
            } else {
                this.heroPos.set(1.05, 0, 1.65);
                this.heroFacingYaw = -0.18;
            }
            this.cameraDist = 12.2;
        } else if (isHome) {
            this.heroPos.set(0.0, 0, 2.15);
            this.heroFacingYaw = Math.PI;
            this.cameraDist = 9.6;
        } else {
            this.heroPos.set(spawnAtDoor ? 0.0 : -1.1, 0, spawnAtDoor ? 2.35 : 1.35);
            this.heroFacingYaw = Math.PI;
            this.cameraDist = 9.8;
        }

        // Dismount automatically when entering indoor scenes; update parked South-Bank Tiger visibility
        this.setTigerMountState({
            owned: this.ownsTigerMount,
            mounted: isYard ? this.isHeroMountedOnTiger : false
        });

        if (this.heroCat) {
            this.heroCat.position.copy(this.heroPos);
            this.heroCat.rotation.set(0, this.heroFacingYaw, 0);
        }
    }

    syncState({ heroTitleText, npcStatusList, ownsTigerMount = false }) {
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
        requestAnimationFrame(() => this._animate());

        const dt = Math.min(0.12, this.clock.getDelta());
        const elapsed = this.clock.elapsedTime;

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

        // Special Pose: Lying down relaxing on the 3D Lounge Chair inside Home!
        if (this.isHeroLyingOnChair && this.currentSceneName === "home") {
            const breath = Math.sin(elapsed * 1.85) * 0.016;
            this.heroCat.position.set(-2.62, 0.74 + breath, -0.42);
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

        let isRunning = false;

        if (this.heroTarget) {
            const diff = new THREE.Vector3().subVectors(this.heroTarget, this.heroPos);
            diff.y = 0;
            const dist = diff.length();
            if (dist < 0.09) {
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
                const moveSpeed = this.isHeroMountedOnTiger ? 8.8 : 5.8;
                const step = Math.min(dist, moveSpeed * dt);
                diff.normalize();
                this.heroPos.addScaledVector(diff, step);
                this.heroFacingYaw = Math.atan2(diff.x, diff.z);
            }
        } else if (this._manualWalkPulse > 0) {
            isRunning = true;
            this._manualWalkPulse -= dt;
        }

        // Smooth bridge arch elevation when walking across Crystalbrook Bridge in Goldshire!
        let bridgeY = 0;
        if (this.currentSceneName === "yard" && this.heroPos.z > 2.75 && this.heroPos.z < 5.05 && Math.abs(this.heroPos.x - 1.35) <= 1.2) {
            const norm = Math.max(-1, Math.min(1, (this.heroPos.z - 3.9) / 1.18));
            bridgeY = Math.max(0, Math.cos(norm * (Math.PI / 2)) * 0.28);
        }

        this.heroCat.position.x = this.heroPos.x;
        this.heroCat.position.y = bridgeY;
        this.heroCat.position.z = this.heroPos.z;

        let angleDiff = this.heroFacingYaw - this.heroCat.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.heroCat.rotation.y += angleDiff * Math.min(1, dt * 14);

        // Animate levitating Arcane Crystal & Golden Rune Halo on the Archmage's Staff!
        if (ud.staffCrystal) {
            ud.staffCrystal.rotation.y = elapsed * 2.4;
            ud.staffCrystal.position.y = 1.27 + Math.sin(elapsed * 3.6) * 0.025;
        }
        if (ud.staffHalo) {
            ud.staffHalo.rotation.x = Math.sin(elapsed * 1.9) * 0.45;
            ud.staffHalo.rotation.y = elapsed * 1.8;
        }

        // Mounted on 1000-Gold Armored Saber-Tooth Tiger Pose & Gallop Animation!
        if (this.isHeroMountedOnTiger && this.riderTigerMount && this.currentSceneName === "yard") {
            const tud = this.riderTigerMount.userData;
            if (isRunning) {
                tud.walkCycle += dt * 16.5;
                const gallop = Math.sin(tud.walkCycle) * 0.62;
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
            // Astride Rider Pose on the Emerald-Green Saddle
            ud.legs[0].position.y = 1.00;
            ud.legs[1].position.y = 1.00;
            ud.legs[0].rotation.z = -0.36;
            ud.legs[1].rotation.z = 0.36;
            ud.legs[0].rotation.x = -0.44;
            ud.legs[1].rotation.x = -0.44;
            ud.arms[0].rotation.x = -0.52;
            ud.arms[1].rotation.x = -0.26;
            ud.cloakPivot.rotation.x = isRunning ? 0.52 : 0.16;
            return;
        }

        ud.legs[0].position.y = 0.60;
        ud.legs[1].position.y = 0.60;
        ud.legs[0].rotation.z = 0;
        ud.legs[1].rotation.z = 0;

        if (isRunning) {
            ud.walkCycle += dt * 12.5;
            const stride = Math.sin(ud.walkCycle) * 0.56;
            ud.legs[0].rotation.x = stride;
            ud.legs[1].rotation.x = -stride;
            ud.arms[0].rotation.x = -stride * 0.62;
            ud.arms[1].rotation.x = -0.18 + stride * 0.26;
            ud.bodyPivot.position.y = Math.abs(Math.sin(ud.walkCycle)) * 0.07;
            ud.cloakPivot.rotation.x = 0.42 + Math.abs(Math.sin(ud.walkCycle)) * 0.22;
        } else {
            ud.legs[0].rotation.x *= 0.82;
            ud.legs[1].rotation.x *= 0.82;
            if (this._heroPetArmTimer > 0) {
                this._heroPetArmTimer -= dt;
                // Gentle petting hand gesture with left arm!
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
                if (Math.hypot(dx, dz) < 4.8) {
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
                this.waterMesh.position.y = -0.14 + Math.sin(elapsed * 2.1) * 0.016;
            }
            if (this.innSignBoard) {
                this.innSignBoard.rotation.z = Math.sin(elapsed * 1.8) * 0.09;
            }
            for (const m of this.arcaneMotes) {
                m.mesh.position.y = m.baseY + Math.sin(elapsed * 1.7 + m.phase) * 0.22;
            }
            for (const sp of this.smokePuffs) {
                const cycle = (elapsed * 0.32 + sp.offset) % 1;
                sp.mesh.position.y = 5.05 + cycle * 1.85;
                sp.mesh.position.x = -5.2 + Math.sin(cycle * 5) * 0.18;
                const s = 0.65 + cycle * 1.05;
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
            // Animate 3D Arcane Attribute Mirror Stand
            if (this.homeAltarGroup?.userData) {
                const aud = this.homeAltarGroup.userData;
                if (aud.mirrorPivot) aud.mirrorPivot.position.y = 1.72 + Math.sin(elapsed * 2.2) * 0.06;
                if (aud.innerRuneRing) aud.innerRuneRing.rotation.z = elapsed * 0.9;
                if (aud.coreGem) aud.coreGem.rotation.y = elapsed * 1.8;
            }
            // Animate 3D Covered Wagon Daily Chronicle Merchant NPC inside Home!
            if (this.homeChronicleStallGroup?.userData) {
                const mud = this.homeChronicleStallGroup.userData;
                if (mud.npcBody) mud.npcBody.position.y = Math.sin(elapsed * 2.0) * 0.02;
                if (mud.npcHead) {
                    const dx = this.heroPos.x - 3.85;
                    const dz = this.heroPos.z - (-1.35);
                    const angle = Math.atan2(dx, dz) - (-0.38);
                    mud.npcHead.rotation.y = Math.max(-0.52, Math.min(0.52, Math.sin(angle) * 0.52));
                }
            }
            // Animate 3D Pet Cat Mimi (idle tail sway, head look, and happy bounce when petted!)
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
            // Update floating 3D heart/star particles above Mimi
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
        const effectiveHeroX = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -2.2 : this.heroPos.x;
        const effectiveHeroZ = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.4 : this.heroPos.z;
        const focusX = this.currentSceneName === "yard" ? (effectiveHeroX * 0.72) : (effectiveHeroX * 0.56);
        const focusY = this.currentSceneName === "yard" ? 1.15 : 1.08;
        let focusZ;
        if (this.currentSceneName === "yard") {
            if (effectiveHeroZ < -2.0) {
                focusZ = -0.55 + (effectiveHeroZ + 2.0) * 0.72;
            } else if (effectiveHeroZ <= 2.2) {
                focusZ = effectiveHeroZ * 0.35 + 0.15;
            } else {
                focusZ = 0.92 + (effectiveHeroZ - 2.2) * 0.86;
            }
        } else {
            focusZ = effectiveHeroZ * 0.38 + 0.12;
        }

        const aspect = this.camera.aspect || 1.5;
        const portraitBoost = aspect < 1.15 ? (1.15 - aspect) * 6.0 : 0;
        const effDist = this.cameraDist + portraitBoost;

        const horizDist = Math.cos(this.cameraPitch) * effDist;
        const camX = focusX + Math.sin(this.cameraYaw) * horizDist;
        const camY = focusY + Math.sin(this.cameraPitch) * effDist;
        const camZ = focusZ + Math.cos(this.cameraYaw) * horizDist;

        this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 7.5));
        this.camera.lookAt(focusX, focusY, focusZ - 0.35);
    }

    _projectFloatingLabels() {
        if (!this.labelsLayer || !this.container) return;
        const W = this.container.clientWidth;
        const H = this.container.clientHeight;
        if (W <= 0 || H <= 0) return;

        const project = (worldVec, el) => {
            const v = worldVec.clone().project(this.camera);
            if (v.z > 1) {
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
            const hx = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -2.32 : this.heroPos.x;
            const hy = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? 1.52 : -0.12;
            const hz = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.95 : (this.heroPos.z + 0.42);
            project(new THREE.Vector3(hx, hy, hz), this.heroLabelEl);
        }

        if (this.portalBtnEl) {
            const portalWorld = this.currentSceneName === "yard"
                ? new THREE.Vector3(-2.9, 1.85, -0.85)
                : new THREE.Vector3(0, 0.55, 2.75);
            project(portalWorld, this.portalBtnEl);
        }

        if (this.bridgePortalBtnEl) {
            if (this.currentSceneName === "yard") {
                const span = this.bridgePortalBtnEl.querySelector("span");
                if (span) {
                    span.textContent = this.heroPos.z >= 3.9 ? "过桥回闪金镇" : "过桥到对岸空地";
                }
                project(new THREE.Vector3(1.35, 0.78, 3.85), this.bridgePortalBtnEl);
            } else {
                this.bridgePortalBtnEl.style.display = "none";
            }
        }

        if (this.homeDoorPortalBtnEl) {
            if (this.currentSceneName === "yard") {
                project(new THREE.Vector3(-1.84, 1.65, 7.87), this.homeDoorPortalBtnEl);
            } else {
                this.homeDoorPortalBtnEl.style.display = "none";
            }
        }

        if (this.yardTigerLabelEl && this.yardTigerProp) {
            if (this.currentSceneName === "yard" && this.yardTigerProp.visible) {
                project(new THREE.Vector3(2.15, -0.10, 7.45), this.yardTigerLabelEl);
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
            project(new THREE.Vector3(p.x, p.y - 0.14, p.z + 0.38), entry.labelWrap);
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
                project(new THREE.Vector3(1.15, 1.32, 0.18), this.catSpeechEl);
            } else {
                this.catSpeechEl.style.display = "none";
            }
        }
    }
}
