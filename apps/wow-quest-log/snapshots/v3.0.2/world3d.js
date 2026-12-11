/**
 * world3d.js - 《森友晴空小屋 · 森活委托录》全实时 Three.js 3D 动森微缩世界与 3D 角色建模引擎
 *
 * 100% 真实 WebGL 3D 建模（零 2D 纸片头像立牌、零 SVG）：
 * - 主角：3D 银渐层英短猫咪（圆润白腮、银灰渐变毛色纹理、翠绿宝石大眼、粉鼻胡须、针织绿围巾与斜挎小皮包、四肢行走摆动与毛绒尾巴摇摆）
 * - 屋外 3D 花溪小院 (yard)：3D 红顶温馨木屋（带炊烟与可推开木门）、3D 潺潺波光小溪与游动锦鲤、木拱桥、巨型橡树与树上木屋、立体花丛与飞舞 3D 蝴蝶
 * - 屋内 3D 温馨书房 (cabin)：橡木地板与编织地毯、跳动火光壁炉、3D 书桌台灯、满墙立体书架与绿植
 * - 三位全 3D 建模关节动画 NPC + 头顶悬浮旋转 3D 立体问号/感叹号/礼盒标识：
 *   1. 屋内主线/工作 NPC：3D 猫头鹰管家·博达（格纹马甲、领结、圆框金丝眼镜、羽翼持手账）
 *   2. 小院运动/日常 NPC：3D 柴犬伙伴·麦麦（草编遮阳帽、运动领巾、卷尾摇摆、挥爪互动）
 *   3. 大树树屋礼物 NPC：3D 小松鼠礼官·果果（站在大树高处树屋露台、蓬松大卷尾、红围巾、双手捧 3D 丝带礼盒）
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";

/* ================= Procedural 3D Surface Textures (Canvas -> THREE.CanvasTexture, Zero SVG) ================= */

function makeSilverShadedFurTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Silver Shaded British Shorthair gradient: snowy white chin/belly -> soft silver-grey crown/back
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#8f96a0");
    grad.addColorStop(0.36, "#c5cbd3");
    grad.addColorStop(0.62, "#eef1f5");
    grad.addColorStop(1.0, "#ffffff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle soft fur speckles
    for (let i = 0; i < 2400; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 340;
        const alpha = (1 - y / 360) * 0.14;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(95,103,115,${alpha})` : `rgba(255,255,255,${alpha * 1.3})`;
        ctx.fillRect(x, y, 2, 5);
    }

    // Gentle silver tabby forehead stripes
    ctx.strokeStyle = "rgba(88, 95, 108, 0.36)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    for (const dx of [-36, -12, 12, 36]) {
        ctx.beginPath();
        ctx.moveTo(256 + dx, 55);
        ctx.quadraticCurveTo(256 + dx * 1.25, 105, 256 + dx * 0.9, 148);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeTailRingTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#d5dae0";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#7d848f";
    for (let y = 18; y < 220; y += 44) {
        ctx.fillRect(0, y, 256, 18);
    }
    ctx.fillStyle = "#5f6672";
    ctx.fillRect(0, 222, 256, 34);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeKnitTexture(baseHex = "#5d8244", stripeHex = "#476632") {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = stripeHex;
    ctx.lineWidth = 4;
    for (let y = 8; y < 128; y += 16) {
        for (let x = 0; x < 128; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 7, y + 7);
            ctx.lineTo(x + 14, y);
            ctx.stroke();
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makePlaidVestTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#8c5832";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(56, 118, 78, 0.42)";
    for (let i = 0; i < 256; i += 32) {
        ctx.fillRect(i, 0, 12, 256);
        ctx.fillRect(0, i, 256, 12);
    }
    ctx.strokeStyle = "rgba(250, 215, 130, 0.45)";
    ctx.lineWidth = 2;
    for (let i = 16; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeGrassMeadowTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#88c459";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3600; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.45 ? "rgba(156, 214, 96, 0.35)" : "rgba(104, 168, 62, 0.32)";
        ctx.beginPath();
        ctx.arc(x, y, 2 + Math.random() * 5, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeWoodPlankTexture(base = "#c7955d", line = "#9c6d3b") {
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
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* ================= 3D Character Builders ================= */

function buildSilverShadedCat3D() {
    const root = new THREE.Group();
    root.name = "HeroSilverShadedCat";

    const furTex = makeSilverShadedFurTexture();
    const tailTex = makeTailRingTexture();
    const scarfTex = makeKnitTexture("#5c8a47", "#416830");

    const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.78, metalness: 0.02 });
    const whitePlushMat = new THREE.MeshStandardMaterial({ color: 0xf9fafc, roughness: 0.8, metalness: 0.02 });
    const silverEarMat = new THREE.MeshStandardMaterial({ color: 0x9fa7b3, roughness: 0.78 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf497a9, roughness: 0.55 });
    const emeraldIrisMat = new THREE.MeshStandardMaterial({ color: 0x22a86d, roughness: 0.18, metalness: 0.1 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x101619, roughness: 0.1 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const scarfMat = new THREE.MeshStandardMaterial({ map: scarfTex, roughness: 0.85 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x8b5329, roughness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.65 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Chubby cat torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), furMat);
    torso.scale.set(1.0, 1.08, 0.92);
    torso.position.y = 0.62;
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyPivot.add(torso);

    // Snowy white tummy patch
    const tummy = new THREE.Mesh(new THREE.SphereGeometry(0.33, 22, 18), whitePlushMat);
    tummy.scale.set(0.88, 0.95, 0.55);
    tummy.position.set(0, 0.59, 0.21);
    bodyPivot.add(tummy);

    // Cozy knitted green scarf + dangling scarf tail
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.105, 16, 28), scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 0.93;
    scarfRing.castShadow = true;
    bodyPivot.add(scarfRing);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.08), scarfMat);
    scarfTail.position.set(0.16, 0.76, 0.33);
    scarfTail.rotation.z = -0.15;
    scarfTail.castShadow = true;
    bodyPivot.add(scarfTail);

    // Brown leather crossbody strap & miniature satchel bag
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.026, 10, 28), leatherMat);
    strap.rotation.y = 0.35;
    strap.rotation.x = 0.65;
    strap.position.set(0, 0.64, 0.02);
    bodyPivot.add(strap);

    const bagGroup = new THREE.Group();
    bagGroup.position.set(-0.37, 0.49, 0.16);
    bagGroup.rotation.y = -0.35;
    const bagBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.19, 0.12), leatherMat);
    bagBox.castShadow = true;
    const bagBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), brassMat);
    bagBuckle.position.set(0, 0.0, 0.065);
    bagGroup.add(bagBox, bagBuckle);
    bodyPivot.add(bagGroup);

    // Round British Shorthair Silver Shaded Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.34;
    bodyPivot.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.49, 32, 28), furMat);
    headMesh.scale.set(1.14, 0.97, 1.02);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);

    // Plump white British Shorthair cheeks / whisker pads
    for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 18), whitePlushMat);
        cheek.scale.set(1.15, 0.85, 0.85);
        cheek.position.set(side * 0.22, -0.10, 0.30);
        headGroup.add(cheek);

        const muzzlePad = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), whitePlushMat);
        muzzlePad.scale.set(1.1, 0.82, 0.78);
        muzzlePad.position.set(side * 0.085, -0.09, 0.46);
        headGroup.add(muzzlePad);

        // Delicate 3D whiskers
        for (const wy of [-0.03, 0.02]) {
            const whisker = new THREE.Mesh(
                new THREE.CylinderGeometry(0.007, 0.004, 0.24, 6),
                whitePlushMat
            );
            whisker.rotation.z = side * (Math.PI / 2 + wy * 2.2);
            whisker.rotation.y = -side * 0.28;
            whisker.position.set(side * 0.42, -0.08 + wy, 0.38);
            headGroup.add(whisker);
        }
    }

    // Pink cute cat nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), pinkMat);
    nose.scale.set(1.25, 0.88, 0.8);
    nose.position.set(0, -0.035, 0.51);
    headGroup.add(nose);

    // Big sparkling emerald-green 3D eyes
    for (const side of [-1, 1]) {
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(side * 0.205, 0.055, 0.435);
        eyeGroup.rotation.y = side * 0.22;

        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 18), emeraldIrisMat);
        iris.scale.set(1.0, 1.06, 0.55);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 16), pupilMat);
        pupil.scale.set(0.95, 1.04, 0.5);
        pupil.position.z = 0.032;

        const highlightBig = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), catchlightMat);
        highlightBig.position.set(-0.032, 0.036, 0.068);
        const highlightSm = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), catchlightMat);
        highlightSm.position.set(0.032, -0.028, 0.068);

        eyeGroup.add(iris, pupil, highlightBig, highlightSm);
        headGroup.add(eyeGroup);
    }

    // 3D Rounded Cat Ears with pink inner ear
    const ears = [];
    for (const side of [-1, 1]) {
        const earPivot = new THREE.Group();
        earPivot.position.set(side * 0.34, 0.34, 0.04);
        earPivot.rotation.z = -side * 0.42;
        earPivot.rotation.x = 0.12;

        const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.32, 18), silverEarMat);
        outerEar.scale.set(1.0, 1.0, 0.68);
        outerEar.position.y = 0.12;
        outerEar.castShadow = true;

        const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.21, 14), pinkMat);
        innerEar.scale.set(1.0, 1.0, 0.45);
        innerEar.position.set(0, 0.11, 0.055);

        earPivot.add(outerEar, innerEar);
        headGroup.add(earPivot);
        ears.push(earPivot);
    }

    // Articulated Arms with pink paw pads
    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.38, 0.78, 0.06);
        const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.22, 10, 14), whitePlushMat);
        armMesh.position.y = -0.14;
        armMesh.rotation.z = -side * 0.26;
        armMesh.castShadow = true;

        const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), pinkMat);
        pawPad.position.set(side * 0.04, -0.24, 0.07);
        armPivot.add(armMesh, pawPad);
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    // Articulated Chubby Legs
    const legs = [];
    for (const side of [-1, 1]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.18, 0.28, 0.02);
        const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.16, 10, 14), whitePlushMat);
        legMesh.position.y = -0.12;
        legMesh.castShadow = true;
        legPivot.add(legMesh);
        root.add(legPivot);
        legs.push(legPivot);
    }

    // Plush Silver-Ringed Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.42, -0.34);
    const tailMat = new THREE.MeshStandardMaterial({ map: tailTex, roughness: 0.8 });
    const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0.12, -0.26),
        new THREE.Vector3(0, 0.38, -0.42),
        new THREE.Vector3(0, 0.56, -0.32)
    ]);
    const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.105, 14, false), tailMat);
    tailMesh.castShadow = true;
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), new THREE.MeshStandardMaterial({ color: 0x5f6672, roughness: 0.8 }));
    tailTip.position.set(0, 0.56, -0.32);
    tailPivot.add(tailMesh, tailTip);
    bodyPivot.add(tailPivot);

    root.userData = { bodyPivot, headGroup, ears, arms, legs, tailPivot, walkCycle: 0 };
    return root;
}

function buildOwlButlerNpc3D() {
    const root = new THREE.Group();
    const featherMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.78 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.82 });
    const vestMat = new THREE.MeshStandardMaterial({ map: makePlaidVestTexture(), roughness: 0.8 });
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xc53030, roughness: 0.5 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.75 });
    const darkEyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.15 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Plump Owl Torso in Tweed Plaid Vest
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.48, 26, 22), vestMat);
    torso.scale.set(1.02, 1.12, 0.94);
    torso.position.y = 0.68;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const shirtFront = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), creamMat);
    shirtFront.scale.set(0.75, 0.95, 0.55);
    shirtFront.position.set(0, 0.74, 0.26);
    bodyPivot.add(shirtFront);

    // Crimson Bow-Tie
    for (const side of [-1, 1]) {
        const bowWing = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 12), bowMat);
        bowWing.rotation.z = side * (Math.PI / 2);
        bowWing.position.set(side * 0.08, 1.03, 0.39);
        bodyPivot.add(bowWing);
    }
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), bowMat);
    bowKnot.position.set(0, 1.03, 0.41);
    bodyPivot.add(bowKnot);

    // Owl Head with Facial Disc & Round Brass Spectacles
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.44;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 24), featherMat);
    head.scale.set(1.1, 0.96, 1.0);
    head.castShadow = true;
    headGroup.add(head);

    for (const side of [-1, 1]) {
        // Cream eye disc
        const disc = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), creamMat);
        disc.scale.set(1.05, 1.05, 0.45);
        disc.position.set(side * 0.18, 0.04, 0.36);
        headGroup.add(disc);

        // Glossy eye
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), darkEyeMat);
        eye.position.set(side * 0.18, 0.04, 0.43);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), whiteMat);
        glint.position.set(side * 0.16, 0.07, 0.51);
        headGroup.add(eye, glint);

        // Round golden glasses rim
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 10, 24), goldMat);
        rim.position.set(side * 0.18, 0.04, 0.48);
        headGroup.add(rim);

        // Wise owl brow tuft
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 12), featherMat);
        tuft.rotation.z = -side * 0.55;
        tuft.position.set(side * 0.34, 0.34, 0.12);
        headGroup.add(tuft);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.10, 8), goldMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.05, 0.49);
    headGroup.add(bridge);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 12), beakMat);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, -0.05, 0.49);
    headGroup.add(beak);

    // Feathered Wings (left wing holding a quest notebook!)
    const wings = [];
    for (const side of [-1, 1]) {
        const wPivot = new THREE.Group();
        wPivot.position.set(side * 0.45, 0.86, 0.04);
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), featherMat);
        wing.scale.set(0.45, 1.15, 0.72);
        wing.position.y = -0.18;
        wing.rotation.z = -side * 0.22;
        wing.castShadow = true;
        wPivot.add(wing);

        if (side === 1) {
            const book = new THREE.Mesh(
                new THREE.BoxGeometry(0.22, 0.28, 0.06),
                new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.6 })
            );
            book.position.set(0.04, -0.26, 0.16);
            book.rotation.set(0.3, -0.4, -0.2);
            wPivot.add(book);
        }
        bodyPivot.add(wPivot);
        wings.push(wPivot);
    }

    // Owl Talons
    for (const side of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), beakMat);
        foot.scale.set(1.0, 0.55, 1.35);
        foot.position.set(side * 0.18, 0.10, 0.08);
        foot.castShadow = true;
        root.add(foot);
    }

    root.userData = { bodyPivot, headGroup, wings };
    return root;
}

function buildShibaNpc3D() {
    const root = new THREE.Group();
    const shibaTanMat = new THREE.MeshStandardMaterial({ color: 0xe38c39, roughness: 0.75 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff7e6, roughness: 0.8 });
    const bandanaMat = new THREE.MeshStandardMaterial({ color: 0x2b90d9, roughness: 0.6 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xf3cf7a, roughness: 0.75 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.15 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Sporty Standing Shiba Body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.41, 24, 20), shibaTanMat);
    torso.scale.set(0.96, 1.12, 0.9);
    torso.position.y = 0.66;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), creamMat);
    chest.scale.set(0.85, 0.95, 0.55);
    chest.position.set(0, 0.68, 0.20);
    bodyPivot.add(chest);

    // Sky-Blue Sporty Bandana
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.075, 12, 24), bandanaMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.98;
    bodyPivot.add(scarf);

    // Shiba Head + Cream Urajiro Cheeks + Snout + Straw Sunhat
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.38;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 26, 22), shibaTanMat);
    head.scale.set(1.08, 0.96, 1.02);
    head.castShadow = true;
    headGroup.add(head);

    for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), creamMat);
        cheek.position.set(side * 0.18, -0.10, 0.25);
        headGroup.add(cheek);

        // Cream Shiba eyebrow dots!
        const brow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), creamMat);
        brow.position.set(side * 0.15, 0.17, 0.39);
        headGroup.add(brow);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 14), darkMat);
        eye.position.set(side * 0.17, 0.05, 0.41);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), whiteMat);
        glint.position.set(side * 0.15, 0.075, 0.475);
        headGroup.add(eye, glint);

        // Pointed Shiba Ears
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.30, 14), shibaTanMat);
        ear.position.set(side * 0.29, 0.36, 0.02);
        ear.rotation.z = -side * 0.32;
        ear.castShadow = true;
        headGroup.add(ear);
    }

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), creamMat);
    snout.scale.set(1.05, 0.82, 1.15);
    snout.position.set(0, -0.08, 0.41);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), darkMat);
    nose.position.set(0, -0.03, 0.56);
    headGroup.add(snout, nose);

    // Straw Sunhat perched jauntily on head
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.35, -0.05);
    hatGroup.rotation.x = -0.18;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.045, 26), strawMat);
    brim.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.20, 22), strawMat);
    crown.position.y = 0.11;
    crown.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.05, 22), ribbonMat);
    ribbon.position.y = 0.05;
    hatGroup.add(brim, crown, ribbon);
    headGroup.add(hatGroup);

    // Arms & Legs
    const arms = [];
    for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.38, 0.84, 0.05);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 10, 12), shibaTanMat);
        arm.position.y = -0.14;
        arm.rotation.z = -side * 0.28;
        arm.castShadow = true;
        armPivot.add(arm);
        bodyPivot.add(armPivot);
        arms.push(armPivot);
    }

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.22, 10, 12), creamMat);
        leg.position.set(side * 0.17, 0.18, 0.02);
        leg.castShadow = true;
        root.add(leg);
    }

    // Iconic Curled Donut Shiba Tail!
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.55, -0.34);
    const curledTail = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.075, 12, 20, Math.PI * 1.55), shibaTanMat);
    curledTail.rotation.y = Math.PI / 2;
    curledTail.position.set(0, 0.12, -0.08);
    curledTail.castShadow = true;
    tailPivot.add(curledTail);
    bodyPivot.add(tailPivot);

    root.userData = { bodyPivot, headGroup, arms, tailPivot };
    return root;
}

function buildSquirrelNpc3D() {
    const root = new THREE.Group();
    const squirrelRedMat = new THREE.MeshStandardMaterial({ color: 0xc85428, roughness: 0.76 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff3db, roughness: 0.8 });
    const scarfMat = new THREE.MeshStandardMaterial({ map: makeKnitTexture("#dc2626", "#991b1b"), roughness: 0.85 });
    const giftBoxMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.12 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Petite Chubby Squirrel Body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.35, 22, 18), squirrelRedMat);
    torso.scale.set(0.98, 1.08, 0.92);
    torso.position.y = 0.56;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), creamMat);
    belly.scale.set(0.84, 0.92, 0.55);
    belly.position.set(0, 0.56, 0.18);
    bodyPivot.add(belly);

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 12, 22), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.84;
    bodyPivot.add(scarf);

    // Cute Chubby-Cheeked Squirrel Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.18;
    bodyPivot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.39, 24, 20), squirrelRedMat);
    head.scale.set(1.12, 0.96, 1.0);
    head.castShadow = true;
    headGroup.add(head);

    for (const side of [-1, 1]) {
        const pouchCheek = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), creamMat);
        pouchCheek.position.set(side * 0.21, -0.09, 0.22);
        headGroup.add(pouchCheek);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), darkMat);
        eye.position.set(side * 0.16, 0.04, 0.36);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), whiteMat);
        glint.position.set(side * 0.14, 0.065, 0.425);
        headGroup.add(eye, glint);

        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), squirrelRedMat);
        ear.scale.set(0.75, 1.25, 0.55);
        ear.position.set(side * 0.27, 0.34, 0.02);
        headGroup.add(ear);
    }

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), darkMat);
    nose.position.set(0, -0.03, 0.42);
    headGroup.add(nose);

    // Hands holding a 3D Ribboned Real-Life Gift Box!
    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 0.58, 0.38);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), giftBoxMat);
    box.castShadow = true;
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.25, 0.06), ribbonMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, 0.29), ribbonMat);
    const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), ribbonMat);
    bowL.position.set(-0.05, 0.15, 0);
    bowL.rotation.z = 0.4;
    const bowR = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), ribbonMat);
    bowR.position.set(0.05, 0.15, 0);
    bowR.rotation.z = -0.4;
    giftGroup.add(box, rib1, rib2, bowL, bowR);
    bodyPivot.add(giftGroup);

    for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.20, 8, 10), squirrelRedMat);
        arm.position.set(side * 0.24, 0.64, 0.24);
        arm.rotation.set(0.85, 0, side * 0.35);
        bodyPivot.add(arm);

        const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 8, 10), squirrelRedMat);
        foot.position.set(side * 0.15, 0.14, 0.04);
        root.add(foot);
    }

    // Giant Fluffy Curled 3D Squirrel Tail!
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.38, -0.26);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), squirrelRedMat);
    s1.position.set(0, 0.20, -0.20);
    s1.castShadow = true;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), squirrelRedMat);
    s2.position.set(0, 0.54, -0.28);
    s2.castShadow = true;
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), creamMat);
    s3.position.set(0, 0.84, -0.14);
    s3.castShadow = true;
    tailPivot.add(s1, s2, s3);
    bodyPivot.add(tailPivot);

    root.userData = { bodyPivot, headGroup, tailPivot, giftGroup };
    return root;
}

/* ================= 3D Floating Quest Markers (? / ! / Gift Star) ================= */

function buildQuestMarker3D() {
    const group = new THREE.Group();

    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xb45309,
        emissiveIntensity: 0.32,
        roughness: 0.2,
        metalness: 0.55
    });
    const silverMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        emissive: 0x475569,
        emissiveIntensity: 0.2,
        roughness: 0.3,
        metalness: 0.5
    });
    const giftStarMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.38,
        roughness: 0.18,
        metalness: 0.6
    });

    // 1. 3D Question Mark ("turnin" or "silver")
    const qGroup = new THREE.Group();
    const qArc = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.062, 12, 24, Math.PI * 1.45), goldMat);
    qArc.rotation.z = -Math.PI * 0.32;
    qArc.position.y = 0.26;
    const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.10, 8, 10), goldMat);
    qStem.position.set(0.0, 0.08, 0);
    const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), goldMat);
    qDot.position.set(0, -0.11, 0);
    qGroup.add(qArc, qStem, qDot);

    // 2. 3D Exclamation Mark ("excl")
    const eGroup = new THREE.Group();
    const eBar = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.36, 14), goldMat);
    eBar.rotation.x = Math.PI;
    eBar.position.y = 0.18;
    const eTop = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), goldMat);
    eTop.position.y = 0.36;
    const eDot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), goldMat);
    eDot.position.y = -0.10;
    eGroup.add(eBar, eTop, eDot);

    // 3. 3D Bell Star ("gift")
    const gGroup = new THREE.Group();
    const starOct = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), giftStarMat);
    starOct.position.y = 0.14;
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 10, 24), giftStarMat);
    starRing.position.y = 0.14;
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

/* ================= Main CozyForestWorld3D Controller ================= */

export class CozyForestWorld3D {
    constructor({ container, labelsLayer, portalBtnEl, onSelectNpc, onTriggerPortal }) {
        this.container = container;
        this.labelsLayer = labelsLayer;
        this.portalBtnEl = portalBtnEl || null;
        this.onSelectNpc = onSelectNpc;
        this.onTriggerPortal = onTriggerPortal;

        this.currentSceneName = "yard"; // "yard" | "cabin"
        this.webglReady = false;
        this.clock = new THREE.Clock();

        // Camera orbit state (player can drag left/right to rotate around the 3D world!)
        this.cameraYaw = 0.08;
        this.cameraPitch = 0.62; // ~35 deg Animal Crossing cozy angle
        this.cameraDist = 11.2;

        // 3D Hero movement state
        this.heroPos = new THREE.Vector3(0.8, 0, 1.5);
        this.heroTarget = null;
        this.heroArriveCallback = null;
        this.heroFacingYaw = 0;
        this.keysDown = new Set();

        this.npcEntries = new Map(); // id -> { group, marker, labelEl, subEl, worldAnchor, scene }
        this.portalEntries = {};
        this.koiFish = [];
        this.butterflies3D = [];
        this.smokePuffs = [];
        this.fireFlames = [];
        this.clickRing = null;

        this._initEngine();
    }

    _initEngine() {
        const W = Math.max(320, this.container.clientWidth || 960);
        const H = Math.max(300, this.container.clientHeight || 500);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xdaf1f8);
        this.scene.fog = new THREE.FogExp2(0xe2f4e9, 0.022);

        this.camera = new THREE.PerspectiveCamera(38, W / H, 0.5, 90);

        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
            this.renderer.setSize(W, H);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.08;
            this.renderer.domElement.className = "world3d-webgl-canvas";
            this.container.prepend(this.renderer.domElement);
            this.webglReady = true;
        } catch (err) {
            this.webglReady = false;
            return;
        }

        this._setupLights();
        this._buildYardWorld();
        this._buildCabinWorld();
        this._buildCharacters();
        this._buildClickIndicator();
        this._bindInteractions();

        this.setScene("yard");
        this._animate();
    }

    _setupLights() {
        this.hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x7ab85c, 1.18);
        this.hemiLight.position.set(0, 18, 0);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xfff1cc, 1.75);
        this.sunLight.position.set(-7, 13, 8);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 36;
        const d = 10.5;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.0008;
        this.scene.add(this.sunLight);

        this.fireplaceLight = new THREE.PointLight(0xff8c2b, 0, 8, 1.5);
        this.fireplaceLight.position.set(-3.4, 1.1, -1.2);
        this.scene.add(this.fireplaceLight);
    }

    /* ================= 1. 3D Outdoor Creek Courtyard ("yard") ================= */

    _buildYardWorld() {
        this.yardGroup = new THREE.Group();
        this.scene.add(this.yardGroup);

        const grassMat = new THREE.MeshStandardMaterial({ map: makeGrassMeadowTexture(), roughness: 0.9 });
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.85 });
        const woodWallMat = new THREE.MeshStandardMaterial({ map: makeWoodPlankTexture("#c58b4e", "#94612e"), roughness: 0.78 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0xd64e33, roughness: 0.65 });
        const trimMat = new THREE.MeshStandardMaterial({ color: 0xfff5e1, roughness: 0.7 });
        const warmWindowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.2 });
        const barkMat = new THREE.MeshStandardMaterial({ color: 0x7b502d, roughness: 0.9 });

        // Expansive Seamless Meadow Ground (with recessed creek channel at z = 3.2..5.0)
        const grassTex = makeGrassMeadowTexture();
        grassTex.repeat.set(14, 10);
        const wideGrassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 });

        const northLawn = new THREE.Mesh(new THREE.BoxGeometry(80, 0.8, 36.0), wideGrassMat);
        northLawn.position.set(0, -0.4, -15.0);
        northLawn.receiveShadow = true;
        this.yardGroup.add(northLawn);

        const southBank = new THREE.Mesh(new THREE.BoxGeometry(80, 0.8, 28.0), wideGrassMat);
        southBank.position.set(0, -0.4, 18.8);
        southBank.receiveShadow = true;
        this.yardGroup.add(southBank);

        this.yardWalkFloor = northLawn;

        // Cozy Background Rolling Hills, Distant Trees, Wooden Picket Fence & Fluffy 3D Clouds!
        const hillMat = new THREE.MeshStandardMaterial({ color: 0x6ab04c, roughness: 0.92 });
        for (const [hx, hy, hz, hr] of [[-12, -2.5, -16, 8.5], [0, -3.0, -19, 10.5], [13, -2.2, -15, 8.2]]) {
            const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 22, 16), hillMat);
            hill.scale.set(1.5, 0.65, 1.0);
            hill.position.set(hx, hy, hz);
            this.yardGroup.add(hill);
        }

        // Cozy white-oak picket fence along the back meadow edge
        const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.75 });
        for (let fx = -9.5; fx <= 9.5; fx += 0.85) {
            if (fx > -5.4 && fx < -1.1) continue; // behind cabin
            const picket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.08), fenceMat);
            picket.position.set(fx, 0.39, -4.6);
            picket.castShadow = true;
            this.yardGroup.add(picket);
        }
        const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.10, 0.06), fenceMat);
        fenceRail.position.set(0, 0.52, -4.62);
        this.yardGroup.add(fenceRail);

        // Background 3D Pine & Round Trees
        const pineMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.85 });
        for (const [tx, tz, sc] of [[-7.4, -4.1, 1.0], [-6.2, -5.8, 1.25], [0.4, -5.6, 1.15], [7.2, -3.9, 1.1], [8.5, -1.2, 0.95]]) {
            const bgTree = new THREE.Group();
            bgTree.position.set(tx, 0, tz);
            bgTree.scale.setScalar(sc);
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.2, 10), barkMat);
            trk.position.y = 0.6;
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.8, 12), pineMat);
            c1.position.y = 1.7;
            c1.castShadow = true;
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.5, 12), pineMat);
            c2.position.y = 2.6;
            c2.castShadow = true;
            bgTree.add(trk, c1, c2);
            this.yardGroup.add(bgTree);
        }

        // Creek Bed + Translucent Shimmering Water + River Stones + Swimming 3D Koi Fish!
        const creekBed = new THREE.Mesh(
            new THREE.BoxGeometry(80, 0.4, 2.2),
            new THREE.MeshStandardMaterial({ color: 0x8fb399, roughness: 0.9 })
        );
        creekBed.position.set(0, -0.58, 3.9);
        this.yardGroup.add(creekBed);

        this.waterMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 1.95, 48, 6),
            new THREE.MeshStandardMaterial({
                color: 0x4cc9f0,
                transparent: true,
                opacity: 0.76,
                roughness: 0.12,
                metalness: 0.15
            })
        );
        this.waterMesh.rotation.x = -Math.PI / 2;
        this.waterMesh.position.set(0, -0.14, 3.9);
        this.yardGroup.add(this.waterMesh);

        // Riverbank rounded stones
        for (let x = -7.5; x <= 7.5; x += 0.68) {
            for (const bz of [2.95, 4.85]) {
                if (Math.abs(x - 1.5) < 0.9) continue; // leave gap for wooden bridge
                const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (Math.abs(x * 7) % 3) * 0.04, 10, 8), stoneMat);
                pebble.scale.set(1.3, 0.65, 1.0);
                pebble.position.set(x, -0.04, bz);
                pebble.receiveShadow = true;
                this.yardGroup.add(pebble);
            }
        }

        // 3D Swimming Orange Koi Fish in the Creek!
        const koiMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        for (let i = 0; i < 3; i++) {
            const fish = new THREE.Group();
            const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), koiMat);
            fBody.scale.set(1.9, 0.7, 0.75);
            const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 8), koiMat);
            fTail.rotation.z = Math.PI / 2;
            fTail.position.x = -0.26;
            fish.add(fBody, fTail);
            fish.position.set(-3 + i * 3.1, -0.24, 3.6 + (i % 2) * 0.48);
            this.yardGroup.add(fish);
            this.koiFish.push({ group: fish, tail: fTail, baseZ: fish.position.z, phase: i * 2.1, dir: i % 2 === 0 ? 1 : -1 });
        }

        // 3D Arched Wooden Footbridge over the Creek
        const bridgeGroup = new THREE.Group();
        bridgeGroup.position.set(1.5, 0.02, 3.9);
        for (let i = -4; i <= 4; i++) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.24), woodWallMat);
            const archY = Math.cos((i / 4.5) * (Math.PI / 2)) * 0.24;
            plank.position.set(0, archY, i * 0.26);
            plank.castShadow = true;
            plank.receiveShadow = true;
            bridgeGroup.add(plank);
        }
        for (const side of [-0.74, 0.74]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 2.35), barkMat);
            rail.position.set(side, 0.48, 0);
            bridgeGroup.add(rail);
            for (const pz of [-1.0, 0, 1.0]) {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.46, 8), barkMat);
                post.position.set(side, 0.24, pz);
                bridgeGroup.add(post);
            }
        }
        this.yardGroup.add(bridgeGroup);

        // Stepping Stone Garden Path from Cabin Door to Courtyard & Bridge
        const pathCoords = [
            [-3.2, -0.55], [-2.5, 0.15], [-1.7, 0.75], [-0.8, 1.3], [0.2, 1.85], [1.2, 2.4]
        ];
        for (const [px, pz] of pathCoords) {
            const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.06, 14), stoneMat);
            tile.position.set(px, 0.02, pz);
            tile.receiveShadow = true;
            this.yardGroup.add(tile);
        }

        // 3D Cozy Wooden Cabin (Back-Left: x = -3.3, z = -2.6)
        const cabin = new THREE.Group();
        cabin.position.set(-3.3, 0, -2.6);

        const cabinWalls = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.3, 2.8), woodWallMat);
        cabinWalls.position.y = 1.15;
        cabinWalls.castShadow = true;
        cabinWalls.receiveShadow = true;
        cabin.add(cabinWalls);

        // Pitched 3D Roof + White Eaves + Chimney
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.55, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.12, 1.0, 0.92);
        roof.position.y = 3.02;
        roof.castShadow = true;
        cabin.add(roof);

        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.1, 0.46), stoneMat);
        chimney.position.set(-1.05, 3.25, -0.45);
        chimney.castShadow = true;
        cabin.add(chimney);

        // Interactive 3D Wooden Cabin Front Door + Glowing Windows + Porch Step
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.52, 0.14), trimMat);
        doorFrame.position.set(0.1, 0.82, 1.41);
        const doorPanel = new THREE.Mesh(
            new THREE.BoxGeometry(0.82, 1.38, 0.16),
            new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.65 })
        );
        doorPanel.position.set(0.1, 0.78, 1.43);
        doorPanel.userData = { isPortal: "cabin" };
        const knob = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 10, 10),
            new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 })
        );
        knob.position.set(0.36, 0.76, 1.53);

        const porch = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.85), stoneMat);
        porch.position.set(0.1, 0.07, 1.78);
        porch.receiveShadow = true;
        porch.userData = { isPortal: "cabin" };
        cabin.add(doorFrame, doorPanel, knob, porch);

        // Glowing Cabin Front Window
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.76, 0.12), trimMat);
        winFrame.position.set(-1.02, 1.22, 1.41);
        const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.60, 0.14), warmWindowMat);
        winGlass.position.set(-1.02, 1.22, 1.42);
        cabin.add(winFrame, winGlass);

        this.yardGroup.add(cabin);
        this.yardCabinPortalMeshes = [doorPanel, porch, cabinWalls];

        // Chimney smoke puffs
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, roughness: 1 });
        for (let i = 0; i < 4; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), smokeMat.clone());
            puff.position.set(-4.35, 3.85 + i * 0.45, -3.05);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.25 });
        }

        // 3D Giant Oak Tree & Elevated Wooden Treehouse (Right Side: x = 3.8, z = -2.0)
        const treeGroup = new THREE.Group();
        treeGroup.position.set(3.8, 0, -2.0);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.92, 2.6, 16), barkMat);
        trunk.position.y = 1.3;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);

        // Elevated 3D Wooden Treehouse Balcony Platform & Cute Mini Treehouse Hut!
        const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.32, 0.18, 18), woodWallMat);
        platform.position.set(-0.2, 2.15, 0.25);
        platform.castShadow = true;
        platform.receiveShadow = true;
        platform.userData = { npcId: "quartermaster" };
        treeGroup.add(platform);

        // Treehouse wooden railing posts
        for (let a = -0.9; a <= 1.6; a += 0.5) {
            const rx = -0.2 + Math.cos(a) * 1.28;
            const rz = 0.25 + Math.sin(a) * 1.28;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 8), barkMat);
            post.position.set(rx, 2.42, rz);
            treeGroup.add(post);
        }

        // Cozy Treehouse Cabin Box behind Squirrel果果
        const thBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.05), woodWallMat);
        thBox.position.set(0.25, 2.75, -0.35);
        thBox.castShadow = true;
        thBox.userData = { npcId: "quartermaster" };
        const thRoof = new THREE.Mesh(new THREE.ConeGeometry(0.98, 0.68, 4), roofMat);
        thRoof.rotation.y = Math.PI / 4;
        thRoof.position.set(0.25, 3.58, -0.35);
        treeGroup.add(thBox, thRoof);

        // 3D Wooden Ladder leaning up to the Treehouse!
        const ladderGroup = new THREE.Group();
        ladderGroup.position.set(-1.05, 1.08, 0.85);
        ladderGroup.rotation.x = -0.26;
        ladderGroup.rotation.z = -0.14;
        for (const lx of [-0.22, 0.22]) {
            const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.28, 8), woodWallMat);
            rail.position.x = lx;
            rail.userData = { npcId: "quartermaster" };
            ladderGroup.add(rail);
        }
        for (let ly = -0.85; ly <= 0.85; ly += 0.34) {
            const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.46, 8), woodWallMat);
            rung.rotation.z = Math.PI / 2;
            rung.position.y = ly;
            rung.userData = { npcId: "quartermaster" };
            ladderGroup.add(rung);
        }
        treeGroup.add(ladderGroup);

        // Lush Multi-Sphere 3D Oak Foliage Canopy
        const leafColors = [0x3ca35c, 0x4db868, 0x2f8a4c];
        const canopyOffsets = [
            [0.3, 3.9, -0.4, 1.35],
            [-0.9, 3.6, -0.3, 1.05],
            [1.1, 3.5, 0.2, 1.1],
            [0.1, 4.4, 0.2, 1.15],
            [0.6, 3.4, -1.1, 1.0]
        ];
        canopyOffsets.forEach(([cx, cy, cz, r], idx) => {
            const foliage = new THREE.Mesh(
                new THREE.SphereGeometry(r, 18, 16),
                new THREE.MeshStandardMaterial({ color: leafColors[idx % leafColors.length], roughness: 0.85 })
            );
            foliage.position.set(cx, cy, cz);
            foliage.castShadow = true;
            treeGroup.add(foliage);
        });

        this.yardGroup.add(treeGroup);
        this.treeInteractiveMeshes = [platform, thBox, ladderGroup];

        // 3D Colorful Garden Flowers & Bushes
        const flowerPalette = [0xf472b6, 0xfacc15, 0xfb7185, 0xffffff, 0x60a5fa];
        const flowerSpots = [
            [-4.6, -0.4], [-4.2, 0.6], [-3.8, 1.5], [-2.1, -1.1],
            [1.9, -1.4], [2.4, 0.9], [4.6, 0.8], [-0.9, 2.2]
        ];
        flowerSpots.forEach(([fx, fz], idx) => {
            const stem = new THREE.Mesh(
                new THREE.CylinderGeometry(0.025, 0.03, 0.24, 6),
                new THREE.MeshStandardMaterial({ color: 0x2f855a })
            );
            stem.position.set(fx, 0.12, fz);
            const blossom = new THREE.Mesh(
                new THREE.SphereGeometry(0.13, 10, 10),
                new THREE.MeshStandardMaterial({ color: flowerPalette[idx % flowerPalette.length], roughness: 0.5 })
            );
            blossom.scale.set(1.2, 0.75, 1.2);
            blossom.position.set(fx, 0.25, fz);
            blossom.castShadow = true;
            this.yardGroup.add(stem, blossom);
        });

        // 3D Fluttering Butterflies
        for (let i = 0; i < 4; i++) {
            const bf = new THREE.Group();
            const wingMat = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0xfef08a : 0xf9a8d4,
                side: THREE.DoubleSide
            });
            const wL = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMat);
            wL.position.x = -0.07;
            const wR = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMat);
            wR.position.x = 0.07;
            bf.add(wL, wR);
            bf.position.set(-2 + i * 1.6, 1.1 + (i % 2) * 0.4, 0.4);
            this.yardGroup.add(bf);
            this.butterflies3D.push({ group: bf, wL, wR, phase: i * 1.7, cx: bf.position.x, cz: bf.position.z });
        }
    }

    /* ================= 2. 3D Cozy Cabin Study Interior ("cabin") ================= */

    _buildCabinWorld() {
        this.cabinGroup = new THREE.Group();
        this.cabinGroup.visible = false;
        this.scene.add(this.cabinGroup);

        const floorMat = new THREE.MeshStandardMaterial({ map: makeWoodPlankTexture("#c8935a", "#9c6b39"), roughness: 0.72 });
        const wallMat = new THREE.MeshStandardMaterial({ map: makeWoodPlankTexture("#deb37e", "#b5854f"), roughness: 0.82 });
        const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x784924, roughness: 0.65 });
        const rugMat = new THREE.MeshStandardMaterial({ color: 0xf7eed7, roughness: 0.92 });
        const rugBorderMat = new THREE.MeshStandardMaterial({ color: 0x48a868, roughness: 0.9 });
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88 });

        // Warm Oak Floor
        const floor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.5, 8.6), floorMat);
        floor.position.set(0, -0.25, 0);
        floor.receiveShadow = true;
        this.cabinGroup.add(floor);
        this.cabinWalkFloor = floor;

        // Cozy Circular Woven Rug
        const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.03, 32), rugBorderMat);
        rugOuter.position.set(0, 0.015, 0.4);
        rugOuter.receiveShadow = true;
        const rugInner = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.036, 32), rugMat);
        rugInner.position.set(0, 0.018, 0.4);
        rugInner.receiveShadow = true;
        this.cabinGroup.add(rugOuter, rugInner);

        // Dollhouse Cutaway Back & Left/Right Walls
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.6, 0.35), wallMat);
        backWall.position.set(0, 1.8, -4.15);
        backWall.receiveShadow = true;
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 8.6), wallMat);
        leftWall.position.set(-5.1, 1.8, 0);
        leftWall.receiveShadow = true;
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 8.6), wallMat);
        rightWall.position.set(5.1, 1.8, 0);
        rightWall.receiveShadow = true;
        this.cabinGroup.add(backWall, leftWall, rightWall);

        // Sunny Back Window streaming warm golden light
        const winGlass = new THREE.Mesh(
            new THREE.BoxGeometry(2.1, 1.45, 0.08),
            new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.65 })
        );
        winGlass.position.set(0, 2.1, -3.94);
        this.cabinGroup.add(winGlass);

        // 3D Stone Fireplace with Animated Flickering 3D Flames (Left Wall)
        const fireplace = new THREE.Group();
        fireplace.position.set(-4.35, 0, -1.2);
        const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.9, 1.9), stoneMat);
        hearth.position.y = 0.95;
        hearth.castShadow = true;
        const fireBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 1.05, 1.15),
            new THREE.MeshStandardMaterial({ color: 0x271c19, roughness: 0.95 })
        );
        fireBox.position.set(0.35, 0.58, 0);
        fireplace.add(hearth, fireBox);

        for (let i = 0; i < 3; i++) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.18, 0.55, 10),
                new THREE.MeshBasicMaterial({ color: i === 1 ? 0xfef08a : 0xf97316 })
            );
            flame.position.set(0.45, 0.35, (i - 1) * 0.28);
            fireplace.add(flame);
            this.fireFlames.push({ mesh: flame, phase: i * 1.9 });
        }
        this.cabinGroup.add(fireplace);

        // 3D Oak Study Desk (Behind Owl Butler 博达)
        const desk = new THREE.Group();
        desk.position.set(0, 0, -2.2);
        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.15), darkWoodMat);
        deskTop.position.y = 0.88;
        deskTop.castShadow = true;
        deskTop.receiveShadow = true;
        desk.add(deskTop);
        for (const lx of [-1.05, 1.05]) {
            for (const lz of [-0.45, 0.45]) {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 0.14), darkWoodMat);
                leg.position.set(lx, 0.43, lz);
                leg.castShadow = true;
                desk.add(leg);
            }
        }
        // Brass Desk Lamp & Open Quest Journal on Desk
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7 }));
        lampBase.position.set(0.78, 0.98, -0.2);
        const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0x38a169, emissive: 0x276749, emissiveIntensity: 0.3 }));
        lampShade.position.set(0.72, 1.32, -0.15);
        desk.add(lampBase, lampShade);
        this.cabinGroup.add(desk);

        // 3D Bookshelf with Colorful 3D Books (Right Wall)
        const shelf = new THREE.Group();
        shelf.position.set(4.35, 0, -1.3);
        const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.5, 2.2), darkWoodMat);
        shelfFrame.position.y = 1.25;
        shelfFrame.castShadow = true;
        shelf.add(shelfFrame);
        const bookColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];
        for (let row = 0; row < 3; row++) {
            for (let b = 0; b < 6; b++) {
                const bk = new THREE.Mesh(
                    new THREE.BoxGeometry(0.42, 0.44, 0.18),
                    new THREE.MeshStandardMaterial({ color: bookColors[(row * 6 + b) % bookColors.length], roughness: 0.6 })
                );
                bk.position.set(-0.26, 0.55 + row * 0.72, -0.75 + b * 0.28);
                shelf.add(bk);
            }
        }
        this.cabinGroup.add(shelf);

        // 3D Exit Welcome Mat at Front of Cabin (z = +3.35) to walk back outside to Creek Yard!
        const exitMatMesh = new THREE.Mesh(
            new THREE.BoxGeometry(1.9, 0.06, 0.95),
            new THREE.MeshStandardMaterial({ color: 0x48bb78, roughness: 0.85 })
        );
        exitMatMesh.position.set(0, 0.03, 3.35);
        exitMatMesh.receiveShadow = true;
        exitMatMesh.userData = { isPortal: "yard" };
        this.cabinGroup.add(exitMatMesh);
        this.cabinExitPortalMesh = exitMatMesh;
    }

    /* ================= 3. Instantiate 3D Silver Shaded Cat & 3 Real 3D Modeled NPCs ================= */

    _buildCharacters() {
        // Protagonist: 3D Silver Shaded Cat
        this.heroCat = buildSilverShadedCat3D();
        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.labelsLayer.appendChild(this.heroLabelEl);

        // 3D NPC 1: Owl Butler 博达 (Inside Cozy Cabin)
        const owlGroup = buildOwlButlerNpc3D();
        owlGroup.position.set(0.0, 0, -1.05);
        const owlMarker = buildQuestMarker3D();
        owlMarker.position.set(0, 2.32, 0);
        owlGroup.add(owlMarker);
        this.cabinGroup.add(owlGroup);
        this._registerNpc3D("commander", "cabin", owlGroup, owlMarker, new THREE.Vector3(0.0, 0, 0.15), 2.72);

        // 3D NPC 2: Shiba Inu 麦麦 (In Sunny Flower Courtyard)
        const shibaGroup = buildShibaNpc3D();
        shibaGroup.position.set(-0.95, 0, -0.25);
        shibaGroup.rotation.y = 0.28;
        const shibaMarker = buildQuestMarker3D();
        shibaMarker.position.set(0, 2.38, 0);
        shibaGroup.add(shibaMarker);
        this.yardGroup.add(shibaGroup);
        this._registerNpc3D("loremaster", "yard", shibaGroup, shibaMarker, new THREE.Vector3(-0.95, 0, 0.92), 2.78);

        // 3D NPC 3: Red Squirrel 果果 (Perched UP on the 3D Oak Treehouse Balcony!)
        const squirrelGroup = buildSquirrelNpc3D();
        squirrelGroup.position.set(3.25, 2.24, -1.45);
        squirrelGroup.rotation.y = -0.48;
        const squirrelMarker = buildQuestMarker3D();
        squirrelMarker.position.set(0, 1.98, 0);
        squirrelMarker.userData.setMode("gift");
        squirrelGroup.add(squirrelMarker);
        this.yardGroup.add(squirrelGroup);
        this._registerNpc3D("quartermaster", "yard", squirrelGroup, squirrelMarker, new THREE.Vector3(2.45, 0, -0.65), 2.38);
    }

    _registerNpc3D(id, sceneName, group, marker, approachPos, labelHeightOffset) {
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
            labelHeightOffset,
            labelWrap: wrap,
            nameSpan,
            subSpan
        });
    }

    _buildClickIndicator() {
        const ringGeo = new THREE.RingGeometry(0.18, 0.30, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0 });
        this.clickRing = new THREE.Mesh(ringGeo, ringMat);
        this.clickRing.rotation.x = -Math.PI / 2;
        this.clickRing.position.y = 0.04;
        this.scene.add(this.clickRing);
        this._clickRingAge = 99;
    }

    /* ================= 4. Pointer Raycasting, Orbit Rotation & WASD Movement ================= */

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
                this.cameraYaw = Math.max(-0.85, Math.min(0.85, startYaw - dx * 0.0045));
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
            this.cameraDist = Math.max(7.2, Math.min(14.5, this.cameraDist + ev.deltaY * 0.005));
        }, { passive: false });

        window.addEventListener("resize", () => this.resize());
    }

    _handleCanvasClick(ev) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointerNdc.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this.pointerNdc.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

        this.raycaster.setFromCamera(this.pointerNdc, this.camera);

        // 1. Check 3D NPC hit
        const activeRoot = this.currentSceneName === "yard" ? this.yardGroup : this.cabinGroup;
        const hits = this.raycaster.intersectObjects(activeRoot.children, true);

        for (const h of hits) {
            let obj = h.object;
            while (obj) {
                if (obj.userData?.npcId) {
                    this.walkToAndInteractNpc(obj.userData.npcId);
                    return;
                }
                if (obj.userData?.isPortal) {
                    const targetScene = obj.userData.isPortal;
                    const portalSpot = targetScene === "cabin"
                        ? new THREE.Vector3(-3.2, 0, -0.75)
                        : new THREE.Vector3(0, 0, 3.15);
                    this.walkHeroToPoint(portalSpot, () => {
                        if (typeof this.onTriggerPortal === "function") this.onTriggerPortal(targetScene);
                    });
                    return;
                }
                obj = obj.parent;
            }
        }

        // 2. Check Ground click-to-walk
        const floorMesh = this.currentSceneName === "yard" ? this.yardWalkFloor : this.cabinWalkFloor;
        const floorHits = this.raycaster.intersectObject(floorMesh, false);
        if (floorHits.length > 0) {
            const pt = floorHits[0].point;
            const clamped = this._clampHeroPosition(pt.x, pt.z);
            this.clickRing.position.set(clamped.x, 0.04, clamped.z);
            this._clickRingAge = 0;
            this.walkHeroToPoint(clamped, () => this._checkProximityTriggers());
        }
    }

    _clampHeroPosition(x, z) {
        if (this.currentSceneName === "yard") {
            return new THREE.Vector3(
                Math.max(-5.2, Math.min(4.8, x)),
                0,
                Math.max(-1.6, Math.min(2.65, z))
            );
        }
        return new THREE.Vector3(
            Math.max(-3.6, Math.min(3.4, x)),
            0,
            Math.max(-0.55, Math.min(3.35, z))
        );
    }

    handleKeyStep(dx, dz) {
        this.heroTarget = null;
        this.heroArriveCallback = null;
        const speed = 0.34;
        const next = this._clampHeroPosition(this.heroPos.x + dx * speed, this.heroPos.z + dz * speed);
        if (Math.hypot(next.x - this.heroPos.x, next.z - this.heroPos.z) > 0.001) {
            this.heroFacingYaw = Math.atan2(next.x - this.heroPos.x, next.z - this.heroPos.z);
            this.heroPos.copy(next);
            this._manualWalkPulse = 0.25;
            this._checkProximityTriggers();
        }
    }

    walkHeroToPoint(targetVec3, onArrive = null) {
        this.heroTarget = targetVec3.clone();
        this.heroArriveCallback = onArrive;
    }

    walkToAndInteractNpc(npcId) {
        const entry = this.npcEntries.get(npcId);
        if (!entry) return;
        this.walkHeroToPoint(entry.approachPos, () => {
            // Turn cat to look toward the 3D NPC
            this.heroFacingYaw = Math.atan2(
                entry.group.position.x - this.heroPos.x,
                entry.group.position.z - this.heroPos.z
            );
            if (typeof this.onSelectNpc === "function") {
                this.onSelectNpc(npcId);
            }
        });
    }

    _checkProximityTriggers() {
        // Cabin Door / Exit Mat proximity
        if (this.currentSceneName === "yard") {
            if (this.heroPos.distanceTo(new THREE.Vector3(-3.2, 0, -0.82)) < 0.62) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("cabin");
                return;
            }
        } else {
            if (this.heroPos.distanceTo(new THREE.Vector3(0, 0, 3.28)) < 0.65) {
                if (typeof this.onTriggerPortal === "function") this.onTriggerPortal("yard");
                return;
            }
        }

        // NPC proximity
        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) continue;
            const flatDist = Math.hypot(
                this.heroPos.x - entry.approachPos.x,
                this.heroPos.z - entry.approachPos.z
            );
            if (flatDist < 0.58) {
                if (typeof this.onSelectNpc === "function") this.onSelectNpc(entry.id);
                break;
            }
        }
    }

    /* ================= 5. Scene Switching & State Sync from App ================= */

    setScene(sceneName, { spawnAtDoor = false } = {}) {
        this.currentSceneName = sceneName === "cabin" ? "cabin" : "yard";
        const isYard = this.currentSceneName === "yard";

        if (this.yardGroup) this.yardGroup.visible = isYard;
        if (this.cabinGroup) this.cabinGroup.visible = !isYard;

        if (this.scene) {
            this.scene.background = new THREE.Color(isYard ? 0xd8f1f8 : 0x3b2819);
            this.scene.fog.color.setHex(isYard ? 0xe2f4e9 : 0x432e1e);
        }
        if (this.fireplaceLight) {
            this.fireplaceLight.intensity = isYard ? 0 : 2.2;
        }
        if (this.sunLight) {
            this.sunLight.intensity = isYard ? 1.75 : 1.15;
        }

        this.heroTarget = null;
        this.heroArriveCallback = null;
        this.cameraYaw = isYard ? 0.08 : 0.0;

        if (isYard) {
            this.heroPos.set(spawnAtDoor ? -2.8 : 1.05, 0, spawnAtDoor ? -0.25 : 1.55);
            this.heroFacingYaw = spawnAtDoor ? 0.35 : -0.15;
            this.cameraDist = 11.2;
        } else {
            this.heroPos.set(spawnAtDoor ? 0.0 : -1.1, 0, spawnAtDoor ? 2.35 : 1.35);
            this.heroFacingYaw = Math.PI;
            this.cameraDist = 9.4;
        }

        if (this.heroCat) {
            this.heroCat.position.copy(this.heroPos);
            this.heroCat.rotation.y = this.heroFacingYaw;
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
            entry.marker.userData.setMode(item.markerMode); // "turnin" | "silver" | "excl" | "gift"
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

    /* ================= 6. Real-Time 60fps 3D Animation Loop ================= */

    _animate() {
        if (!this.webglReady) return;
        requestAnimationFrame(() => this._animate());

        const dt = Math.min(0.05, this.clock.getDelta());
        const elapsed = this.clock.elapsedTime;

        this._updateHeroCatAnimation(dt, elapsed);
        this._updateNpcsAnimation(elapsed);
        this._updateEnvironmentAnimation(dt, elapsed);
        this._updateCamera(dt);

        this.renderer.render(this.scene, this.camera);
        this._projectFloatingLabels();
    }

    _updateHeroCatAnimation(dt, elapsed) {
        if (!this.heroCat) return;
        const ud = this.heroCat.userData;
        let isWalking = false;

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
                isWalking = true;
                const step = Math.min(dist, 5.8 * dt);
                diff.normalize();
                this.heroPos.addScaledVector(diff, step);
                this.heroFacingYaw = Math.atan2(diff.x, diff.z);
            }
        } else if (this._manualWalkPulse > 0) {
            isWalking = true;
            this._manualWalkPulse -= dt;
        }

        this.heroCat.position.x = this.heroPos.x;
        this.heroCat.position.z = this.heroPos.z;

        // Smooth angular turn
        let angleDiff = this.heroFacingYaw - this.heroCat.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.heroCat.rotation.y += angleDiff * Math.min(1, dt * 14);

        if (isWalking) {
            ud.walkCycle += dt * 13;
            const swing = Math.sin(ud.walkCycle) * 0.55;
            ud.legs[0].rotation.x = swing;
            ud.legs[1].rotation.x = -swing;
            ud.arms[0].rotation.x = -swing * 0.7;
            ud.arms[1].rotation.x = swing * 0.7;
            ud.bodyPivot.position.y = Math.abs(Math.sin(ud.walkCycle)) * 0.09;
            ud.bodyPivot.rotation.z = Math.sin(ud.walkCycle) * 0.06;
            ud.tailPivot.rotation.y = Math.sin(ud.walkCycle * 0.8) * 0.35;
        } else {
            // Cozy idle breathing, ear twitch & tail sway
            ud.legs[0].rotation.x *= 0.82;
            ud.legs[1].rotation.x *= 0.82;
            ud.arms[0].rotation.x = Math.sin(elapsed * 2.2) * 0.06;
            ud.arms[1].rotation.x = -Math.sin(elapsed * 2.2) * 0.06;
            ud.bodyPivot.position.y = Math.sin(elapsed * 2.6) * 0.022;
            ud.bodyPivot.rotation.z = 0;
            ud.headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.04;
            ud.tailPivot.rotation.y = Math.sin(elapsed * 2.4) * 0.28;
            // Occasional cute cat ear twitch
            const twitch = Math.sin(elapsed * 7.5) > 0.94 ? 0.14 : 0;
            ud.ears[0].rotation.z = 0.42 + twitch;
        }
    }

    _updateNpcsAnimation(elapsed) {
        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) continue;

            // Rotate & bob floating 3D Quest Marker
            entry.marker.rotation.y = elapsed * 1.9;
            entry.marker.position.y = (entry.id === "quartermaster" ? 1.98 : 2.34) + Math.sin(elapsed * 3.2) * 0.09;

            const ud = entry.group.userData;
            if (ud.bodyPivot) {
                ud.bodyPivot.position.y = Math.sin(elapsed * 2.3 + (entry.id.length)) * 0.028;
            }

            // Gently turn 3D NPC head toward the Silver Shaded Cat when nearby!
            if (ud.headGroup) {
                const dx = this.heroPos.x - entry.group.position.x;
                const dz = this.heroPos.z - entry.group.position.z;
                const dist = Math.hypot(dx, dz);
                if (dist < 4.5) {
                    const worldAngle = Math.atan2(dx, dz) - entry.group.rotation.y;
                    const clampedHead = Math.max(-0.55, Math.min(0.55, Math.sin(worldAngle) * 0.55));
                    ud.headGroup.rotation.y += (clampedHead - ud.headGroup.rotation.y) * 0.08;
                } else {
                    ud.headGroup.rotation.y *= 0.94;
                }
            }

            // Shiba tail wag & cheerful wave
            if (entry.id === "loremaster" && ud.tailPivot) {
                ud.tailPivot.rotation.z = Math.sin(elapsed * 7.5) * 0.26;
                if (ud.arms?.[1]) {
                    ud.arms[1].rotation.z = -0.35 - Math.abs(Math.sin(elapsed * 3.5)) * 0.45;
                }
            }

            // Squirrel fluffy tail & gift bounce up in the treehouse
            if (entry.id === "quartermaster" && ud.tailPivot) {
                ud.tailPivot.rotation.x = Math.sin(elapsed * 2.8) * 0.08;
                if (ud.giftGroup) {
                    ud.giftGroup.position.y = 0.58 + Math.abs(Math.sin(elapsed * 3.0)) * 0.04;
                }
            }

            // Owl butler subtle wing gesture
            if (entry.id === "commander" && ud.wings) {
                ud.wings[0].rotation.z = 0.1 + Math.sin(elapsed * 2.1) * 0.07;
            }
        }
    }

    _updateEnvironmentAnimation(dt, elapsed) {
        if (this.currentSceneName === "yard") {
            // Creek water shimmer
            if (this.waterMesh) {
                this.waterMesh.position.y = -0.14 + Math.sin(elapsed * 2.2) * 0.015;
            }

            // Swimming 3D Koi Fish
            for (const f of this.koiFish) {
                f.group.position.x += f.dir * dt * 0.72;
                if (f.group.position.x > 5.2) f.dir = -1;
                if (f.group.position.x < -5.2) f.dir = 1;
                f.group.rotation.y = f.dir > 0 ? 0 : Math.PI;
                f.group.position.z = f.baseZ + Math.sin(elapsed * 2.0 + f.phase) * 0.14;
                f.tail.rotation.y = Math.sin(elapsed * 11 + f.phase) * 0.42;
            }

            // 3D Butterflies
            for (const bf of this.butterflies3D) {
                const t = elapsed * 0.9 + bf.phase;
                bf.group.position.x = bf.cx + Math.sin(t) * 1.1;
                bf.group.position.z = bf.cz + Math.cos(t * 1.3) * 0.85;
                bf.group.position.y = 1.05 + Math.sin(t * 2.4) * 0.25;
                const flap = Math.sin(elapsed * 18 + bf.phase) * 0.75;
                bf.wL.rotation.y = flap;
                bf.wR.rotation.y = -flap;
            }

            // Cabin Chimney Smoke
            for (const sp of this.smokePuffs) {
                const cycle = (elapsed * 0.35 + sp.offset) % 1;
                sp.mesh.position.y = 3.75 + cycle * 1.65;
                sp.mesh.position.x = -4.35 + Math.sin(cycle * 5) * 0.16;
                const s = 0.65 + cycle * 0.95;
                sp.mesh.scale.set(s, s, s);
                sp.mesh.material.opacity = (1 - cycle) * 0.55;
            }
        } else {
            // Cabin Fireplace Flickering 3D Flames
            for (const fl of this.fireFlames) {
                const s = 0.85 + Math.sin(elapsed * 13 + fl.phase) * 0.22;
                fl.mesh.scale.set(1, s, 1);
            }
            if (this.fireplaceLight) {
                this.fireplaceLight.intensity = 2.0 + Math.sin(elapsed * 11) * 0.35;
            }
        }

        // Ground Click Ripple Ring
        if (this._clickRingAge < 1.0 && this.clickRing) {
            this._clickRingAge += dt * 2.2;
            const sc = 0.6 + this._clickRingAge * 1.6;
            this.clickRing.scale.set(sc, sc, 1);
            this.clickRing.material.opacity = Math.max(0, 0.85 * (1 - this._clickRingAge));
        }
    }

    _updateCamera(dt) {
        const focusX = this.heroPos.x * 0.42;
        const focusY = this.currentSceneName === "yard" ? 0.95 : 1.05;
        const focusZ = this.currentSceneName === "yard" ? (this.heroPos.z * 0.35 + 0.3) : (this.heroPos.z * 0.28 + 0.1);

        // Widen camera distance smoothly on portrait iPhone screens so Cabin, Cat, Shiba & Treehouse all fit cleanly
        const aspect = this.camera.aspect || 1.5;
        const portraitBoost = aspect < 1.15 ? (1.15 - aspect) * 5.6 : 0;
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

        // Hero Cat Name Tag (projected right below cat's paws so the 3D cat body is 100% unobstructed!)
        if (this.heroCat && this.heroLabelEl) {
            project(new THREE.Vector3(this.heroPos.x, -0.12, this.heroPos.z + 0.35), this.heroLabelEl);
        }

        // Project 3D Cabin Door / Exit Mat portal button so it orbits accurately with the 3D camera!
        if (this.portalBtnEl) {
            const portalWorld = this.currentSceneName === "yard"
                ? new THREE.Vector3(-3.2, 1.55, -1.15)
                : new THREE.Vector3(0, 0.55, 2.75);
            project(portalWorld, this.portalBtnEl);
        }

        // NPC Name Tags
        for (const entry of this.npcEntries.values()) {
            if (entry.scene !== this.currentSceneName) {
                entry.labelWrap.style.display = "none";
                continue;
            }
            const p = entry.group.position;
            project(new THREE.Vector3(p.x, p.y - 0.14, p.z + 0.38), entry.labelWrap);
        }
    }
}
