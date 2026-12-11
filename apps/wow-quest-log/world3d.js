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
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1e3a6e";
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 24) {
        const offset = (y / 24) % 2 === 0 ? 0 : 16;
        for (let x = -16; x < 256; x += 32) {
            ctx.fillStyle = (x + y) % 3 === 0 ? "#264987" : "#19325e";
            ctx.fillRect(x + offset + 1, y + 1, 30, 22);
            ctx.strokeStyle = "#0f2040";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + offset + 1, y + 1, 30, 22);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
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
    const root = new THREE.Group();
    root.name = "HeroWoWMaleElf";

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4ccb0, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xf6e3a1, roughness: 0.42, metalness: 0.15 });
    const goldArmorMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.26, metalness: 0.78 });
    const crimsonArmorMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.25 });
    const darkLeatherMat = new THREE.MeshStandardMaterial({ color: 0x2c1d14, roughness: 0.72 });
    const cloakMat = new THREE.MeshStandardMaterial({ color: 0x881313, roughness: 0.78, side: THREE.DoubleSide });
    const felEyeMat = new THREE.MeshBasicMaterial({ color: 0x34f596 }); // Iconic glowing emerald Warcraft Elf eyes!
    const gemMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.85, roughness: 0.15 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2f2ff, emissive: 0x38bdf8, emissiveIntensity: 0.35, roughness: 0.18, metalness: 0.88 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Athletic Male Elf Armored Chest & Waist
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.68, 16), crimsonArmorMat);
    torso.scale.set(1.18, 1.0, 0.82);
    torso.position.y = 0.96;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Ornate Golden Breastplate Trim & Chest Emerald Gem
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.38), goldArmorMat);
    chestPlate.position.set(0, 1.04, 0.03);
    chestPlate.castShadow = true;
    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), gemMat);
    chestGem.position.set(0, 1.05, 0.23);
    bodyPivot.add(chestPlate, chestGem);

    // Royal Belt & Front Tabard Flap
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.11, 16), goldArmorMat);
    belt.scale.set(1.18, 1, 0.86);
    belt.position.y = 0.63;
    const buckleGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), gemMat);
    buckleGem.position.set(0, 0.63, 0.21);
    const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.04), crimsonArmorMat);
    tabard.position.set(0, 0.42, 0.19);
    const tabardTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.045), goldArmorMat);
    tabardTrim.position.set(0, 0.22, 0.19);
    bodyPivot.add(belt, buckleGem, tabard, tabardTrim);

    // Iconic Oversized WoW Winged Golden Pauldrons (Shoulder Armor)
    for (const side of [-1, 1]) {
        const pauldron = new THREE.Group();
        pauldron.position.set(side * 0.42, 1.24, 0.0);
        pauldron.rotation.z = -side * 0.28;

        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), goldArmorMat);
        dome.scale.set(1.18, 1.0, 0.95);
        dome.castShadow = true;

        const wingTip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.32, 10), goldArmorMat);
        wingTip.rotation.z = -side * 0.85;
        wingTip.position.set(side * 0.16, 0.14, -0.02);
        wingTip.castShadow = true;

        const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), crimsonArmorMat);
        innerTrim.position.y = -0.02;

        const pGem = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), gemMat);
        pGem.position.set(side * 0.06, 0.07, 0.17);

        pauldron.add(dome, wingTip, innerTrim, pGem);
        bodyPivot.add(pauldron);
    }

    // Flowing Royal Cloak Behind Shoulders
    const cloakPivot = new THREE.Group();
    cloakPivot.position.set(0, 1.24, -0.18);
    const cloakMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.05, 4, 6), cloakMat);
    cloakMesh.position.set(0, -0.50, -0.06);
    cloakMesh.rotation.x = 0.12;
    cloakMesh.castShadow = true;
    cloakPivot.add(cloakMesh);
    bodyPivot.add(cloakPivot);

    // Chiseled Male Elf Head + Long Pointed Elf Ears + Glowing Emerald Eyes + Flowing Silver-Gold Hair
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.54;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), skinMat);
    head.scale.set(0.94, 1.08, 0.96);
    head.castShadow = true;
    headGroup.add(head);

    // Glowing Warcraft Elf Eyes & Long Swept Eyebrows
    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), felEyeMat);
        eye.scale.set(1.35, 0.78, 0.6);
        eye.position.set(side * 0.085, 0.02, 0.215);
        headGroup.add(eye);

        // Long dramatic Warcraft Elf Eyebrows jutting past temples!
        const brow = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.18, 6), hairMat);
        brow.rotation.z = side * 1.15;
        brow.rotation.y = -side * 0.25;
        brow.position.set(side * 0.13, 0.085, 0.21);
        headGroup.add(brow);

        // Iconic Long Pointed Warcraft Elf Ears (swept up and outward!)
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.21, 0.03, 0.0);
        earGroup.rotation.z = -side * 0.88;
        earGroup.rotation.y = -side * 0.28;
        earGroup.rotation.x = -0.18;
        const earCone = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.38, 12), skinMat);
        earCone.scale.set(0.75, 1.0, 0.48);
        earCone.position.y = 0.16;
        earCone.castShadow = true;
        earGroup.add(earCone);
        headGroup.add(earGroup);

        // Front silver-gold hair locks framing face
        const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.28, 8, 10), hairMat);
        sideLock.position.set(side * 0.18, -0.08, 0.10);
        sideLock.rotation.z = side * 0.12;
        headGroup.add(sideLock);
    }

    // Golden Elven Circlet / Crown Band + Swept-Back Silver-Gold Hair Mane
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.022, 10, 24), goldArmorMat);
    circlet.rotation.x = Math.PI / 2 - 0.12;
    circlet.position.y = 0.12;
    const circletGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), gemMat);
    circletGem.position.set(0, 0.15, 0.23);
    headGroup.add(circlet, circletGem);

    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.255, 22, 18), hairMat);
    hairCrown.scale.set(0.98, 1.06, 1.05);
    hairCrown.position.set(0, 0.06, -0.04);
    headGroup.add(hairCrown);

    const hairMane = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.62, 14), hairMat);
    hairMane.rotation.x = Math.PI + 0.24;
    hairMane.scale.set(1.1, 1.0, 0.55);
    hairMane.position.set(0, -0.18, -0.20);
    headGroup.add(hairMane);

    // Articulated Arms + Gauntlets + Enchanted Elven Runeblade in Right Hand!
    const arms = [];
    let heroSword = null;
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.39, 1.14, 0.0);

        const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 8, 12), crimsonArmorMat);
        upperArm.position.y = -0.15;
        upperArm.castShadow = true;

        const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.24, 12), goldArmorMat);
        gauntlet.position.y = -0.34;
        gauntlet.castShadow = true;

        armPivot.add(upperArm, gauntlet);

        // Right arm (side === 1) wields the Enchanted Quel'Thalas Runeblade!
        if (side === 1) {
            const sword = new THREE.Group();
            sword.position.set(0.02, -0.45, 0.14);
            sword.rotation.x = Math.PI * 0.36;

            const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.24, 8), darkLeatherMat);
            const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), gemMat);
            pommel.position.y = -0.14;

            const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.08), goldArmorMat);
            guard.position.y = 0.12;

            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.88, 0.026), bladeMat);
            blade.position.y = 0.58;
            blade.castShadow = true;

            const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.20, 4), bladeMat);
            bladeTip.rotation.y = Math.PI / 4;
            bladeTip.position.y = 1.12;

            sword.add(hilt, pommel, guard, blade, bladeTip);
            armPivot.add(sword);
            heroSword = sword;
        }

        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    // Articulated Armored Legs & Golden Greaves
    const legs = [];
    for (const side of [-1, 1]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.14, 0.58, 0.0);

        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 8, 12), darkLeatherMat);
        thigh.position.y = -0.16;
        thigh.castShadow = true;

        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.105, 0.30, 12), goldArmorMat);
        boot.position.y = -0.42;
        boot.castShadow = true;

        legPivot.add(thigh, boot);
        root.add(legPivot);
        legs.push(legPivot);
    }

    root.userData = { bodyPivot, headGroup, arms, legs, cloakPivot, heroSword, walkCycle: 0 };
    return root;
}

/* ================= 2. Three 3D Modeled WoW NPCs ================= */

function buildMarshalCommanderNpc3D() {
    // Marshal Dughan / Stormwind Alliance Commander inside Lion's Pride Inn
    const root = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.78 });
    const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xeab896, roughness: 0.68 });
    const beardMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.82 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Broad Stormwind Plate Armor Torso + Royal Blue Lion Tabard
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.72, 16), steelMat);
    torso.scale.set(1.22, 1, 0.9);
    torso.position.y = 0.94;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.52), royalBlueMat);
    tabard.position.set(0, 0.88, 0.03);
    const goldCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), goldMat);
    goldCrest.rotation.x = Math.PI / 2;
    goldCrest.position.set(0, 1.0, 0.29);
    bodyPivot.add(tabard, goldCrest);

    // Heavy Stormwind Golden-Trimmed Pauldrons
    for (const side of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), steelMat);
        p.scale.set(1.15, 0.88, 1.0);
        p.position.set(side * 0.48, 1.22, 0);
        p.castShadow = true;
        const trim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 8, 18), goldMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.set(side * 0.48, 1.18, 0);
        bodyPivot.add(p, trim);
    }

    // Royal Blue Cape
    const cape = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.96, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 })
    );
    cape.position.set(0, 0.78, -0.28);
    cape.rotation.x = 0.08;
    bodyPivot.add(cape);

    // Noble Bearded Commander Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.54;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 22, 18), skinMat);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), beardMat);
    hair.position.y = 0.03;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.30, 12), beardMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.18, 0.12);
    headGroup.add(head, hair, beard);

    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        eye.position.set(side * 0.085, 0.03, 0.225);
        headGroup.add(eye);
    }

    // Arms + Golden Paladin Warhammer
    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.48, 1.08, 0);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 8, 12), steelMat);
        arm.position.y = -0.22;
        arm.castShadow = true;
        armPivot.add(arm);

        if (side === 1) {
            const hammer = new THREE.Group();
            hammer.position.set(0, -0.38, 0.16);
            hammer.rotation.x = Math.PI * 0.38;
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), beardMat);
            shaft.position.y = 0.25;
            const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.18), goldMat);
            headBox.position.y = 0.68;
            headBox.castShadow = true;
            hammer.add(shaft, headBox);
            armPivot.add(hammer);
        }
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.56, 12), steelMat);
        leg.position.set(side * 0.16, 0.28, 0);
        leg.castShadow = true;
        root.add(leg);
    }

    root.userData = { bodyPivot, headGroup, arms };
    return root;
}

function buildElvenRangerNpc3D() {
    // Elven Farstrider Ranger Trainer in Goldshire Courtyard
    const root = new THREE.Group();
    const emeraldLeatherMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.65 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.68 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4ccb0, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const woodBowMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.55 });
    const felEyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.70, 16), emeraldLeatherMat);
    torso.scale.set(1.14, 1, 0.84);
    torso.position.y = 0.95;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Bronze Ranger Chest Harness & Shoulder Guards
    for (const side of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), bronzeMat);
        sh.scale.set(1.15, 0.75, 0.95);
        sh.position.set(side * 0.39, 1.22, 0);
        sh.castShadow = true;
        bodyPivot.add(sh);
    }

    // Elven Recurve Bow & Quiver Slung Across Back!
    const bowArc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.032, 8, 24, Math.PI * 1.15), woodBowMat);
    bowArc.position.set(-0.08, 1.02, -0.24);
    bowArc.rotation.z = 0.65;
    bowArc.castShadow = true;
    bodyPivot.add(bowArc);

    const headGroup = new THREE.Group();
    headGroup.position.y = 1.52;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 22, 18), skinMat);
    head.castShadow = true;
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.64), emeraldLeatherMat);
    hood.rotation.x = -0.22;
    headGroup.add(head, hood);

    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), felEyeMat);
        eye.position.set(side * 0.082, 0.02, 0.21);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.35, 10), skinMat);
        ear.position.set(side * 0.28, 0.08, 0);
        ear.rotation.z = -side * 0.92;
        headGroup.add(eye, ear);
    }

    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.38, 1.12, 0);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 8, 10), emeraldLeatherMat);
        arm.position.y = -0.20;
        arm.castShadow = true;
        armPivot.add(arm);
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.58, 10), bronzeMat);
        leg.position.set(side * 0.14, 0.29, 0);
        leg.castShadow = true;
        root.add(leg);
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

/* ================= Main WoW Goldshire Lion's Pride Inn & Hero Home 3D World Controller ================= */

export class CozyForestWorld3D {
    constructor({ container, labelsLayer, portalBtnEl, bridgePortalBtnEl, onSelectNpc, onTriggerPortal, onHomeAction }) {
        this.container = container;
        this.labelsLayer = labelsLayer;
        this.portalBtnEl = portalBtnEl || null;
        this.bridgePortalBtnEl = bridgePortalBtnEl || null;
        this.onSelectNpc = onSelectNpc;
        this.onTriggerPortal = onTriggerPortal;
        this.onHomeAction = onHomeAction || null;

        this.currentSceneName = "yard"; // "yard" (闪金镇旅馆外) | "cabin" (狮王之傲旅馆大厅) | "home" (过桥·精灵领主我的家)
        this.webglReady = false;
        this.clock = new THREE.Clock();

        this.cameraYaw = 0.10;
        this.cameraPitch = 0.56;
        this.cameraDist = 12.2;

        this.heroPos = new THREE.Vector3(1.05, 0, 1.65);
        this.heroTarget = null;
        this.heroArriveCallback = null;
        this.heroFacingYaw = -0.15;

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

        // Alliance Stone-Pillar & Oak Bridge over the Brook (Crossable Portal to Hero's Home!)
        const bridge = new THREE.Group();
        bridge.position.set(1.35, 0.02, 3.9);
        for (let i = -4; i <= 4; i++) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.10, 0.25), darkBeamMat);
            plank.position.set(0, Math.cos((i / 4.5) * (Math.PI / 2)) * 0.24, i * 0.26);
            plank.castShadow = true;
            plank.receiveShadow = true;
            plank.userData = { isPortal: "home" };
            bridge.add(plank);
        }
        for (const side of [-0.86, 0.86]) {
            for (const pz of [-1.05, 1.05]) {
                const stonePost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), cobbleMat);
                stonePost.position.set(side, 0.30, pz);
                stonePost.castShadow = true;
                stonePost.userData = { isPortal: "home" };
                bridge.add(stonePost);
            }
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 2.3), darkBeamMat);
            rail.position.set(side, 0.52, 0);
            rail.userData = { isPortal: "home" };
            bridge.add(rail);
        }
        this.yardGroup.add(bridge);

        // South-bank Homeward Cobblestone Path & Glowing Lantern Post across the Bridge
        for (const [sx, sz] of [[1.35, 2.82], [1.35, 5.05], [1.45, 5.65]]) {
            const stepSlab = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.05, 12), cobbleMat);
            stepSlab.position.set(sx, 0.02, sz);
            stepSlab.receiveShadow = true;
            stepSlab.userData = { isPortal: "home" };
            this.yardGroup.add(stepSlab);
        }
        const homeSignPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.25, 8), darkBeamMat);
        homeSignPost.position.set(2.35, 0.62, 4.95);
        homeSignPost.userData = { isPortal: "home" };
        const homeLantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        homeLantern.position.set(2.35, 1.28, 4.95);
        homeLantern.userData = { isPortal: "home" };
        this.yardGroup.add(homeSignPost, homeLantern);

        // Goldshire Cobblestone Road leading from Lion's Pride Inn Door to the Bridge
        const roadCoords = [
            [-2.9, -0.55], [-2.2, 0.05], [-1.4, 0.65], [-0.5, 1.25], [0.4, 1.85], [1.2, 2.45]
        ];
        for (const [rx, rz] of roadCoords) {
            const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.60, 0.05, 10), cobbleMat);
            slab.position.set(rx, 0.02, rz);
            slab.receiveShadow = true;
            this.yardGroup.add(slab);
        }

        /* ====== ICONIC 3D GOLDSHIRE LION'S PRIDE INN (闪金镇·狮王之傲旅馆) ====== */
        const inn = new THREE.Group();
        inn.position.set(-3.25, 0, -2.75);

        // 1. Cobblestone Foundation Base
        const foundation = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.48, 3.3), cobbleMat);
        foundation.position.y = 0.24;
        foundation.castShadow = true;
        foundation.receiveShadow = true;
        inn.add(foundation);

        // 2. Ground Floor Half-Timbered Plaster Hall
        const firstFloor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.65, 3.1), halfTimberMat);
        firstFloor.position.y = 1.28;
        firstFloor.castShadow = true;
        firstFloor.receiveShadow = true;
        inn.add(firstFloor);

        // 3. Jettying Overhanging Second Floor (Classic Warcraft Alliance Tavern Architecture!)
        const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(4.52, 1.42, 3.36), halfTimberMat);
        secondFloor.position.y = 2.78;
        secondFloor.castShadow = true;
        secondFloor.receiveShadow = true;
        inn.add(secondFloor);

        // Heavy Dark Oak Divider Beam between 1st & 2nd floor
        const midBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 3.45), darkBeamMat);
        midBeam.position.y = 2.08;
        inn.add(midBeam);

        // 4. Steep Stormwind Royal-Blue Slate Pitched Main Roof + Side Tavern Wing
        const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(3.45, 2.05, 4), blueRoofMat);
        mainRoof.rotation.y = Math.PI / 4;
        mainRoof.scale.set(1.12, 1.0, 0.88);
        mainRoof.position.y = 4.48;
        mainRoof.castShadow = true;
        inn.add(mainRoof);

        // Projecting Front Gable Dormer over the Entrance + Upper Leaded Window
        const dormerBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.15, 0.95), halfTimberMat);
        dormerBox.position.set(0.35, 3.65, 1.38);
        dormerBox.castShadow = true;
        const dormerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.28, 0.92, 4), blueRoofMat);
        dormerRoof.rotation.y = Math.PI / 4;
        dormerRoof.position.set(0.35, 4.62, 1.38);
        dormerRoof.castShadow = true;
        const dormerWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.08), glowingWindowMat);
        dormerWin.position.set(0.35, 3.65, 1.87);
        inn.add(dormerBox, dormerRoof, dormerWin);

        // Tall Stone Tavern Chimney on Left Wing
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.64, 2.45, 0.64), cobbleMat);
        chimney.position.set(-1.95, 3.85, -0.45);
        chimney.castShadow = true;
        inn.add(chimney);

        // 5. Covered Timber Entrance Porch + Arched Tavern Oak Door + Hanging Golden Lion Signboard!
        const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.22, 1.15), cobbleMat);
        porchStep.position.set(0.35, 0.11, 1.92);
        porchStep.receiveShadow = true;
        porchStep.userData = { isPortal: "cabin" };

        const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.16, 1.15), blueRoofMat);
        porchRoof.position.set(0.35, 2.02, 1.98);
        porchRoof.rotation.x = 0.22;
        porchRoof.castShadow = true;

        for (const px of [-0.48, 1.18]) {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.78, 0.16), darkBeamMat);
            pillar.position.set(px, 1.05, 2.38);
            pillar.castShadow = true;
            inn.add(pillar);
        }

        // Heavy Iron-Strapped Tavern Oak Door
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.62, 0.16), darkBeamMat);
        doorFrame.position.set(0.35, 1.18, 1.56);
        const doorWood = new THREE.Mesh(
            new THREE.BoxGeometry(0.96, 1.48, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x6b3e1b, roughness: 0.68 })
        );
        doorWood.position.set(0.35, 1.14, 1.58);
        doorWood.userData = { isPortal: "cabin" };
        const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16), goldMat);
        doorRing.position.set(0.58, 1.12, 1.69);

        // Hanging Golden Lion's Pride Inn Signboard!
        const signArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), darkBeamMat);
        signArm.position.set(1.22, 2.15, 2.25);
        this.innSignBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.56), goldMat);
        this.innSignBoard.position.set(1.22, 1.84, 2.42);
        this.innSignBoard.castShadow = true;

        // Glowing Tavern Leaded Windows (1st & 2nd floor)
        for (const [wx, wy] of [[-1.15, 1.32], [-1.25, 2.78], [1.48, 2.78]]) {
            const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.76, 0.12), darkBeamMat);
            wFrame.position.set(wx, wy, 1.66);
            const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.60, 0.14), glowingWindowMat);
            wGlass.position.set(wx, wy, 1.67);
            inn.add(wFrame, wGlass);
        }

        // Stacked Dwarven Oak Ale Barrels &Glowing Porch Lantern
        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.75 });
        for (const [bx, by, bz] of [[-0.85, 0.36, 2.05], [-1.32, 0.36, 1.98], [-1.08, 0.84, 2.0]]) {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.52, 14), barrelMat);
            barrel.rotation.z = Math.PI / 2;
            barrel.position.set(bx, by, bz);
            barrel.castShadow = true;
            inn.add(barrel);
        }

        const lanternOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffcf56 })
        );
        lanternOrb.position.set(-0.48, 1.68, 2.52);
        inn.add(porchStep, porchRoof, doorFrame, doorWood, doorRing, signArm, this.innSignBoard, lanternOrb);

        this.yardGroup.add(inn);

        // Goldshire Tavern Chimney Smoke Puffs
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55, roughness: 1 });
        for (let i = 0; i < 4; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 10), smokeMat.clone());
            puff.position.set(-5.2, 5.1 + i * 0.48, -3.2);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.25 });
        }

        /* ====== 3D ELWYNN GREAT-TREE ALLIANCE WATCHTOWER (大树皇家军需哨塔) ====== */
        const treeBastion = new THREE.Group();
        treeBastion.position.set(3.85, 0, -2.05);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.98, 2.7, 16), darkBeamMat);
        trunk.position.y = 1.35;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeBastion.add(trunk);

        // Elevated Alliance Timber & Gold-Shield Watchtower Deck in the Tree!
        const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.36, 0.22, 18), darkBeamMat);
        deck.position.set(-0.2, 2.22, 0.25);
        deck.castShadow = true;
        deck.receiveShadow = true;
        deck.userData = { npcId: "quartermaster" };
        treeBastion.add(deck);

        // Alliance Blue-Roofed Watchtower Canopy Hut behind Dwarf Quartermaster
        const towerHut = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.15, 1.12), halfTimberMat);
        towerHut.position.set(0.28, 2.86, -0.36);
        towerHut.castShadow = true;
        towerHut.userData = { npcId: "quartermaster" };
        const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.85, 4), blueRoofMat);
        towerRoof.rotation.y = Math.PI / 4;
        towerRoof.position.set(0.28, 3.82, -0.36);
        treeBastion.add(towerHut, towerRoof);

        // Golden Alliance Shield Emblems mounted on Tree Watchtower Railing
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

        // Sturdy Wooden Siege Ladder leading up the Great Tree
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

        // Elwynn Forest Emerald & Golden-Autumn Tree Canopy!
        const elwynnLeaves = [0x2d6a31, 0x3f8238, 0xd97706, 0x357536, 0xb45309];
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

        // Background Elwynn Forest Pine & Autumn Oak Trees + Goldshire Iron Brazier
        const pineMat = new THREE.MeshStandardMaterial({ color: 0x24582a, roughness: 0.88 });
        for (const [tx, tz, sc] of [[-7.8, -4.4, 1.15], [-6.5, -6.2, 1.35], [0.5, -5.9, 1.25], [7.4, -4.2, 1.2], [8.6, -1.0, 1.05]]) {
            const bgTree = new THREE.Group();
            bgTree.position.set(tx, 0, tz);
            bgTree.scale.setScalar(sc);
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.3, 10), darkBeamMat);
            trk.position.y = 0.65;
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.12, 1.9, 12), pineMat);
            c1.position.y = 1.8;
            c1.castShadow = true;
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.6, 12), pineMat);
            c2.position.y = 2.8;
            bgTree.add(trk, c1, c2);
            this.yardGroup.add(bgTree);
        }

        // Goldshire Glowing Iron Brazier beside the Cobblestone Road
        const brazier = new THREE.Group();
        brazier.position.set(0.35, 0, -1.25);
        const bStand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.72, 10), cobbleMat);
        bStand.position.y = 0.36;
        const bBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.18, 0.22, 12), darkBeamMat);
        bBowl.position.y = 0.78;
        const bFire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 10), new THREE.MeshBasicMaterial({ color: 0xff9f1c }));
        bFire.position.y = 1.04;
        brazier.add(bStand, bBowl, bFire);
        this.yardGroup.add(brazier);

        // Floating Golden Arcane / Elwynn Sunbeam Fireflies
        const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        for (let i = 0; i < 12; i++) {
            const mote = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), moteMat);
            mote.position.set(-3.5 + Math.random() * 8.0, 0.6 + Math.random() * 1.8, -1.5 + Math.random() * 3.8);
            this.yardGroup.add(mote);
            this.arcaneMotes.push({ mesh: mote, baseY: mote.position.y, phase: i * 1.1 });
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

        // Dark Oak Tavern Floor
        const floor = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.5, 8.8), floorMat);
        floor.position.set(0, -0.25, 0);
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
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.0, 3.8, 0.36), wallMat);
        backWall.position.set(0, 1.9, -4.22);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 8.8), wallMat);
        leftWall.position.set(-5.32, 1.9, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 8.8), wallMat);
        rightWall.position.set(5.32, 1.9, 0);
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

        // Warm Polished Elven Cherry-Oak Floor
        const floor = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.5, 8.6), floorMat);
        floor.position.set(0, -0.25, 0);
        floor.receiveShadow = true;
        this.homeGroup.add(floor);
        this.homeWalkFloor = floor;

        // Cozy Quel'Thalas Crimson & Sunwell Gold Woven Living-Room Rug
        const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.03, 36), goldMat);
        rugOuter.position.set(0, 0.015, 0.35);
        const rugMid = new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.036, 36), crimsonRugMat);
        rugMid.position.set(0, 0.018, 0.35);
        const rugCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.041, 36), innerGoldRugMat);
        rugCenter.position.set(0, 0.021, 0.35);
        this.homeGroup.add(rugOuter, rugMid, rugCenter);

        // Cozy Manor Half-Timbered Walls + Sunlit Windows Overlooking Crystalbrook
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.8, 0.36), wallMat);
        backWall.position.set(0, 1.9, -4.12);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 8.6), wallMat);
        leftWall.position.set(-5.22, 1.9, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.8, 8.6), wallMat);
        rightWall.position.set(5.22, 1.9, 0);
        this.homeGroup.add(backWall, leftWall, rightWall);

        for (const wx of [-2.45, 2.45]) {
            const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.32, 0.12), oakMat);
            wFrame.position.set(wx, 2.25, -3.92);
            const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.10, 0.14), windowGlowMat);
            wPane.position.set(wx, 2.25, -3.91);
            this.homeGroup.add(wFrame, wPane);
        }

        // Home Warm Stone Fireplace on Left Wall (Beside the Reclining Lounge Chair!)
        const homeHearth = new THREE.Group();
        homeHearth.position.set(-4.45, 0, -1.05);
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

        // Elven Bookshelf & Tea Side-Table on Right Wall Behind Pet Cat
        const shelf = new THREE.Group();
        shelf.position.set(4.35, 0, -1.65);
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

        // 1. Interactive 3D Arcane Attribute Mirror Stand (家里可以看自己的属性)
        this.homeAltarGroup = buildHomeAttributeAltar3D();
        this.homeAltarGroup.position.set(0.0, 0, -2.18);
        this.homeGroup.add(this.homeAltarGroup);
        this._registerHomeProp(
            "attributes",
            this.homeAltarGroup,
            new THREE.Vector3(0.0, 0, -0.92),
            new THREE.Vector3(0.0, -0.10, -1.68),
            "奥术属性星盘台",
            "点击查看我的属性"
        );

        // 2. Interactive 3D Reclining Lounge Chair (家里有椅子可以躺下)
        this.homeChairGroup = buildHomeLoungeChair3D();
        this.homeChairGroup.position.set(-2.35, 0, -0.55);
        this.homeChairGroup.rotation.y = 0.28;
        this.homeGroup.add(this.homeChairGroup);
        this._registerHomeProp(
            "chair",
            this.homeChairGroup,
            new THREE.Vector3(-1.38, 0, -0.35),
            new THREE.Vector3(-2.35, -0.06, 0.42),
            "壁炉软垫躺椅",
            "点击走过去躺下休息"
        );

        // 3. Interactive 3D Pettable Silver-Shaded Housecat Mimi (有猫咪可以摸，3种叫声含5%稀有)
        this.homeCatGroup = buildHomePetCat3D();
        this.homeCatGroup.position.set(2.12, 0, -0.42);
        this.homeCatGroup.rotation.y = -0.38;
        this.homeGroup.add(this.homeCatGroup);
        this._registerHomeProp(
            "cat",
            this.homeCatGroup,
            new THREE.Vector3(1.22, 0, 0.08),
            new THREE.Vector3(2.12, -0.08, 0.25),
            "家养灵猫·咪咪",
            "点击摸摸猫咪 (3种叫声·5%稀有)"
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
        // Protagonist: 3D WoW Male Elf Hero
        this.heroCat = buildMaleElfHero3D();
        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.labelsLayer.appendChild(this.heroLabelEl);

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

    _getActiveWalkFloor() {
        if (this.currentSceneName === "cabin") return this.cabinWalkFloor;
        if (this.currentSceneName === "home") return this.homeWalkFloor;
        return this.yardWalkFloor;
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
                        this.walkAcrossBridgeToHome();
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

        const floorMesh = this._getActiveWalkFloor();
        const floorHits = this.raycaster.intersectObject(floorMesh, false);
        if (floorHits.length > 0) {
            if (this.isHeroLyingOnChair) {
                this.standUpFromChair();
            }
            const pt = floorHits[0].point;
            const clamped = this._clampHeroPosition(pt.x, pt.z);
            this.clickRing.position.set(clamped.x, 0.04, clamped.z);
            this._clickRingAge = 0;
            this.walkHeroToPoint(clamped, () => this._checkProximityTriggers());
        }
    }

    walkAcrossBridgeToHome() {
        if (this.currentSceneName !== "yard") {
            if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
            return;
        }
        const crossToSouthEnd = () => {
            this.walkHeroToPoint(new THREE.Vector3(1.35, 0, 4.35), () => {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("home");
            });
        };
        if (this.heroPos.z < 2.65 || Math.abs(this.heroPos.x - 1.35) > 0.75) {
            this.walkHeroToPoint(new THREE.Vector3(1.35, 0, 2.75), crossToSouthEnd);
        } else {
            crossToSouthEnd();
        }
    }

    _clampHeroPosition(x, z) {
        if (this.currentSceneName === "yard") {
            // Allow walking directly onto and across the Crystalbrook Bridge corridor (x ~ 1.35, z up to 4.55)!
            if (z > 2.65 && Math.abs(x - 1.35) <= 1.85) {
                return new THREE.Vector3(
                    Math.max(0.82, Math.min(1.88, x)),
                    0,
                    Math.max(-1.2, Math.min(4.55, z))
                );
            }
            return new THREE.Vector3(
                Math.max(-5.2, Math.min(4.8, x)),
                0,
                Math.max(-1.2, Math.min(2.65, z))
            );
        }
        return new THREE.Vector3(
            Math.max(-3.5, Math.min(3.3, x)),
            0,
            Math.max(this.currentSceneName === "home" ? -1.15 : -0.65, Math.min(3.32, z))
        );
    }

    handleKeyStep(dx, dz) {
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        this.heroTarget = null;
        this.heroArriveCallback = null;
        const speed = 0.36;
        const next = this._clampHeroPosition(this.heroPos.x + dx * speed, this.heroPos.z + dz * speed);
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
        this.heroTarget = targetVec3.clone();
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
            chairEntry.subSpan.textContent = this.isHeroLyingOnChair
                ? "惬意躺平休憩中 · 点击起身"
                : "点击走过去躺下休息";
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
            // Crossing past the center-south of Crystalbrook Bridge enters Hero's Home!
            if (this.heroPos.z >= 3.95 && Math.abs(this.heroPos.x - 1.35) <= 1.05) {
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
        this.heroArriveCallback = null;
        this.cameraYaw = isYard ? 0.10 : 0.0;

        if (isYard) {
            if (spawnFromBridge) {
                this.heroPos.set(1.35, 0, 2.52);
                this.heroFacingYaw = Math.PI;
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

        if (this.heroCat) {
            this.heroCat.position.copy(this.heroPos);
            this.heroCat.rotation.set(0, this.heroFacingYaw, 0);
        }
    }

    syncState({ heroTitleText, npcStatusList }) {
        if (this.heroLabelEl) {
            this.heroLabelEl.textContent = heroTitleText;
        }
        for (const item of npcStatusList) {
            const entry = this.npcEntries.get(item.id);
            if (!entry) continue;
            entry.nameSpan.textContent = item.name;
            entry.subSpan.textContent = item.subStatus;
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

        const dt = Math.min(0.05, this.clock.getDelta());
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
            this.heroCat.position.set(-2.32, 0.74 + breath, -0.42);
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
            if (dist < 0.08) {
                this.heroPos.copy(this.heroTarget);
                this.heroTarget = null;
                const cb = this.heroArriveCallback;
                this.heroArriveCallback = null;
                if (typeof cb === "function") cb();
            } else {
                isRunning = true;
                const step = Math.min(dist, 5.8 * dt);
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
        if (this.currentSceneName === "yard" && this.heroPos.z > 2.75 && Math.abs(this.heroPos.x - 1.35) <= 1.2) {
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

        if (isRunning) {
            ud.walkCycle += dt * 12.5;
            const stride = Math.sin(ud.walkCycle) * 0.62;
            ud.legs[0].rotation.x = stride;
            ud.legs[1].rotation.x = -stride;
            ud.arms[0].rotation.x = -stride * 0.65;
            ud.arms[1].rotation.x = stride * 0.55;
            ud.bodyPivot.position.y = Math.abs(Math.sin(ud.walkCycle)) * 0.08;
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
            ud.arms[1].rotation.x = -0.12 + Math.sin(elapsed * 1.9) * 0.05;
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
        const effectiveHeroX = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -1.8 : this.heroPos.x;
        const effectiveHeroZ = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.4 : this.heroPos.z;
        const focusX = effectiveHeroX * 0.42;
        const focusY = this.currentSceneName === "yard" ? 1.15 : 1.08;
        const focusZ = this.currentSceneName === "yard"
            ? (effectiveHeroZ * 0.35 + 0.15)
            : (effectiveHeroZ * 0.28 + 0.1);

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
            const hz = (this.isHeroLyingOnChair && this.currentSceneName === "home") ? -0.95 : (this.heroPos.z + 0.35);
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
                project(new THREE.Vector3(1.35, 0.78, 3.85), this.bridgePortalBtnEl);
            } else {
                this.bridgePortalBtnEl.style.display = "none";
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
                project(new THREE.Vector3(2.12, 1.32, -0.42), this.catSpeechEl);
            } else {
                this.catSpeechEl.style.display = "none";
            }
        }
    }
}
