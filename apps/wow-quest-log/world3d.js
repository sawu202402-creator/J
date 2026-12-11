/**
 * world3d.js - 《云端开悟》魔兽世界（World of Warcraft）原版 3D 建筑/人物/艾尔文起伏地形无缝大世界引擎 (v5.5.0)
 *
 * 核心升级：
 * 1. 100% 魔兽世界原版 CASC 3D 模型与高清贴图 (.wmesh + .webp)：
 *    - 建筑：原版闪金镇【狮王之傲旅店 (goldshireinn.wmo + 168 件原版酒馆家具陈设)】、过桥对岸原版双层庄园【我的家 (humantwostory.wmo)】、
 *      【闪金镇铁匠铺 (goldshire-blacksmith)】、【暴风城石砌哨塔 (guardtower_intact.wmo)】、【艾尔文宽石拱桥 (elwynnwidebridge.wmo)】
 *    - 自然地理：原版艾尔文森林参天橡树 (elwynntreecanopy01/02.m2)、冷杉 (elwynnfirtree01.m2)、灌木、峭壁岩石、闪金镇指路牌、铁艺路灯与木栅栏
 *    - 角色与坐骑：原版超清精灵大法师主角 (kalecgos2.m2)、云端导师大法师卡德加 (khadgar2.m2)、治安官杜汉 (humanguard_m.m2)、
 *      暴风城卫兵 (hum_garrison_a_guard.m2)、矮人军需官铜须 (dwarfrifleman_m.m2)、记事商人博丁 (humlmerchant.m2)、
 *      迅捷暗夜装甲战虎 (nightsaber2mount.m2) 与银渐层灵猫咪咪 (cat2.m2)
 * 2. 无缝开放世界直入式大建筑（零独立黑底房间切换）：
 *    - 狮王之傲旅店与我的家均为大比例原版建筑直接坐落在大世界中，玩家直接推门/穿门走入室内，屋顶与外立面自动智能剖切，360° 旋转无遮挡
 * 3. 真实 3D 起伏地形 (getElwynnTerrainHeight)：
 *    - 184m x 184m 高精度连绵山丘、哨塔高地、铁匠坡地、溪谷河床与建筑平整台地，所有道路、植被、角色与坐骑实时贴合起伏地面行走
 * 4. 空间区域音乐无缝切换：
 *    - 走进狮王之傲旅店自动切换魔兽原版安静木笛鲁特琴酒馆配乐；走出户外自动切换艾尔文森林竖琴原声与林间鸟鸣微风
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";
import {
    WowBinaryModelRegistry,
    getElwynnTerrainHeight,
    getCrystalbrookCenterZ,
    buildRollingElwynnTerrainMesh,
    animateWowHumanoidDeform,
    animateWowQuadrupedDeform,
    attachGlowingMageBackStaff
} from "/apps/wow-quest-log/wow_models.js";

const WOW_TEX_BASE = "/apps/wow-quest-log/assets/textures";
const _texLoader = new THREE.TextureLoader();

function loadWowTex(filename, repeatX = 1, repeatY = 1) {
    const tex = _texLoader.load(`${WOW_TEX_BASE}/${filename}`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.needsUpdate = true;
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

function makeElwynnSkyDomeTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#2f6ec4");
    grad.addColorStop(0.36, "#5da0e8");
    grad.addColorStop(0.66, "#9fd0f5");
    grad.addColorStop(0.84, "#dceefb");
    grad.addColorStop(1.0, "#eef6e8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Soft sunlit cumulus clouds
    ctx.fillStyle = "rgba(255, 253, 245, 0.42)";
    for (let i = 0; i < 18; i++) {
        const cx = (i * 97) % 490 + 12;
        const cy = 72 + (i % 5) * 18;
        const rx = 28 + (i % 4) * 14;
        const ry = 9 + (i % 3) * 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeWaterShimmerTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1e7ea8";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 120; i++) {
        const x = (i * 53) % 256;
        const y = (i * 37) % 256;
        ctx.fillStyle = i % 2 === 0 ? "rgba(186, 238, 255, 0.35)" : "rgba(18, 92, 132, 0.35)";
        ctx.fillRect(x, y, 26, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeAlpineMountainTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, "#f8fafc");
    g.addColorStop(0.24, "#cbd5e1");
    g.addColorStop(0.55, "#64748b");
    g.addColorStop(1.0, "#365338");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildQuestMarker3D() {
    const root = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.85
    });
    const silverMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        emissive: 0x64748b,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.75
    });
    const giftMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.60,
        roughness: 0.20,
        metalness: 0.78
    });

    // 1. Exclamation (!)
    const exclGroup = new THREE.Group();
    const exclBar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.062, 0.56, 12), goldMat);
    exclBar.position.y = 0.26;
    const exclDot = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), goldMat);
    exclDot.position.y = -0.14;
    exclGroup.add(exclBar, exclDot);

    // 2. Question (?)
    const qGroup = new THREE.Group();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.068, 10, 22, Math.PI * 1.45), goldMat);
    hook.rotation.z = -0.55;
    hook.position.y = 0.32;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.18, 10), goldMat);
    stem.position.y = 0.07;
    const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), goldMat);
    qDot.position.y = -0.14;
    qGroup.add(hook, stem, qDot);

    // 3. Silver Question (?)
    const silverGroup = qGroup.clone();
    silverGroup.traverse((c) => {
        if (c.isMesh) c.material = silverMat;
    });

    // 4. Quartermaster Star Gem
    const giftGroup = new THREE.Group();
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), giftMat);
    star.position.y = 0.18;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 24), goldMat);
    halo.position.y = 0.18;
    giftGroup.add(star, halo);

    root.add(exclGroup, qGroup, silverGroup, giftGroup);

    const setMode = (mode) => {
        exclGroup.visible = mode === "excl";
        qGroup.visible = mode === "turnin";
        silverGroup.visible = mode === "silver";
        giftGroup.visible = mode === "gift";
        root.visible = mode !== "none";
    };
    setMode("none");
    root.userData = { setMode };
    return root;
}

function buildHomeAttributeAltar3D() {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
    const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.75,
        roughness: 0.12,
        metalness: 0.35
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.26, 20), stoneMat);
    base.position.y = 0.13;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.88, 16), stoneMat);
    pillar.position.y = 0.70;
    const goldCap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.40, 0.14, 20), goldMat);
    goldCap.position.y = 1.18;
    g.add(base, pillar, goldCap);

    const mirrorPivot = new THREE.Group();
    mirrorPivot.position.y = 1.72;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 12, 28), goldMat);
    const innerRuneRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 10, 24), crystalMat);
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), crystalMat);
    mirrorPivot.add(outerRing, innerRuneRing, coreGem);
    g.add(mirrorPivot);

    g.traverse((c) => {
        if (c.isMesh) {
            c.castShadow = true;
            c.userData.homeAction = "attributes";
        }
    });
    g.userData = { mirrorPivot, innerRuneRing, coreGem };
    return g;
}

function buildHomeLoungeChair3D() {
    const g = new THREE.Group();
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.65 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 1.92), oakMat);
    frame.position.set(0, 0.34, 0);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 1.80), velvetMat);
    mattress.position.set(0, 0.50, 0.02);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.76, 0.24), velvetMat);
    backrest.position.set(0, 0.82, -0.78);
    backrest.rotation.x = -0.34;
    const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.74, 14), goldMat);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(0, 0.72, -0.58);
    g.add(frame, mattress, backrest, pillow);

    for (const lx of [-0.44, 0.44]) {
        for (const lz of [-0.82, 0.82]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.32, 10), oakMat);
            leg.position.set(lx, 0.16, lz);
            g.add(leg);
        }
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.48), oakMat);
        arm.position.set(lx, 0.64, -0.05);
        g.add(arm);
    }

    g.traverse((c) => {
        if (c.isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
            c.userData.homeAction = "chair";
        }
    });
    return g;
}

export class CozyForestWorld3D {
    constructor({
        container,
        labelsLayer,
        portalBtnEl,
        bridgePortalBtnEl,
        homeDoorPortalBtnEl,
        onSelectNpc,
        onZoneChange,
        onTriggerPortal,
        onHomeAction,
        onFootstep,
        onToggleTigerMount
    }) {
        this.container = container;
        this.labelsLayer = labelsLayer;
        this.portalBtnEl = portalBtnEl;
        this.bridgePortalBtnEl = bridgePortalBtnEl;
        this.homeDoorPortalBtnEl = homeDoorPortalBtnEl;
        this.onSelectNpc = onSelectNpc;
        this.onZoneChange = onZoneChange;
        this.onTriggerPortal = onTriggerPortal;
        this.onHomeAction = onHomeAction;
        this.onFootstep = onFootstep;
        this.onToggleTigerMount = onToggleTigerMount;

        this.webglReady = false;
        this.isSoftwareWebGL = false;
        this.currentSceneName = "yard"; // Unified open world; kept synced for compatibility
        this.activeBuildingZone = "yard"; // "yard" | "inn" | "home"

        this.clock = new THREE.Clock();
        this.heroPos = new THREE.Vector3(-2.4, getElwynnTerrainHeight(-2.4, -5.2), -5.2);
        this.heroFacingYaw = 0.28;
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;

        this.cameraYaw = 0.34;
        this.cameraPitch = 0.23;
        this.cameraDist = 9.2;
        this._zoomPresetIdx = 0;

        this.pressedMoveKeys = new Set();
        this.keyVelX = 0;
        this.keyVelZ = 0;
        this.heroJumpY = 0;
        this.heroJumpVel = 0;
        this._wasAirborne = false;
        this._walkCycle = 0;
        this._tigerWalkCycle = 0;
        this._lastStrideHalfIdx = -1;
        this._lastTigerStrideIdx = -1;
        this._manualWalkPulse = 0;
        this._npcTriggerCooldown = 0;

        this.ownsTigerMount = false;
        this.isHeroMountedOnTiger = false;
        this.activeProtagonistRole = "hero";

        this.isHeroLyingOnChair = false;
        this._catPetAnimTimer = 0;
        this._catPetIsRare = false;
        this._catSpeechHideTimer = 0;

        this.npcEntries = new Map();
        this.homeInteractables = new Map();
        this.catHeartPuffs = [];
        this.fireFlames = [];
        this.smokePuffs = [];
        this.koiFish = [];
        this.butterflies = [];
        this._roadSamplePoints = [];

        this.innModelGroup = null;
        this.homeModelGroup = null;
        this.modelsReadyPromise = Promise.resolve();

        this._initEngine();
    }

    _initEngine() {
        const W = Math.max(320, this.container.clientWidth || 960);
        const H = Math.max(300, this.container.clientHeight || 520);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x7cb4ea);
        this.scene.fog = new THREE.FogExp2(0xa8cfee, 0.0034);

        this.camera = new THREE.PerspectiveCamera(40, W / H, 0.4, 340);

        try {
            this.renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: false,
                powerPreference: "high-performance"
            });
            const gl = this.renderer.getContext();
            const dbg = gl && gl.getExtension ? gl.getExtension("WEBGL_debug_renderer_info") : null;
            const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
            this.isSoftwareWebGL = /SwiftShader|llvmpipe|Software/i.test(gpuName);

            this.renderer.setSize(W, H);
            this.renderer.setPixelRatio(this.isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2.5));
            this.renderer.shadowMap.enabled = !this.isSoftwareWebGL;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.12;
            this.renderer.domElement.className = "world3d-webgl-canvas";
            this.container.prepend(this.renderer.domElement);
            this.webglReady = true;
        } catch (_) {
            this.webglReady = false;
            return;
        }

        this.modelRegistry = new WowBinaryModelRegistry(this.renderer);

        if (!this.isSoftwareWebGL) {
            this._setupEnvironmentMap();
        }
        this._setupLights();
        this._buildRollingWorldBase();
        this._buildWalkInBuildingContainersAndProps();
        this._buildCharactersAndNpcSlots();
        this._buildClickIndicator();
        this._bindInteractions();

        this.modelsReadyPromise = this._hydrateAllAuthenticWowModels();
        this._animate();
    }

    _setupEnvironmentMap() {
        try {
            const pmrem = new THREE.PMREMGenerator(this.renderer);
            const envScene = new THREE.Scene();
            const sky = new THREE.Mesh(
                new THREE.SphereGeometry(45, 20, 14),
                new THREE.MeshBasicMaterial({ map: makeElwynnSkyDomeTexture(), side: THREE.BackSide })
            );
            const sunOrb = new THREE.Mesh(
                new THREE.SphereGeometry(5, 10, 10),
                new THREE.MeshBasicMaterial({ color: 0xfffbeb })
            );
            sunOrb.position.set(-18, 25, 18);
            envScene.add(sky, sunOrb);
            const envRT = pmrem.fromScene(envScene, 0.03);
            this.scene.environment = envRT.texture;
            if ("environmentIntensity" in this.scene) {
                this.scene.environmentIntensity = 0.55;
            }
            pmrem.dispose();
        } catch (_) {}
    }

    _setupLights() {
        this.hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3d6b2e, 1.22);
        this.hemiLight.position.set(0, 35, 0);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xffe9bd, 2.05);
        this.sunLight.position.set(-20, 32, 20);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 95;
        const d = 19.0;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.00035;
        this.scene.add(this.sunLight);

        // Crisp facial/armor key light following active hero
        this.heroKeyLight = new THREE.PointLight(0xfff7e6, 0.52, 12.0, 1.35);
        this.scene.add(this.heroKeyLight);

        // Warm roaring hearth light inside Lion's Pride Inn common room (-31.2, 1.6, -24.5)
        this.innHearthLight = new THREE.PointLight(0xff8c2b, 3.2, 22.0, 1.3);
        this.innHearthLight.position.set(-30.5, 2.1, -24.5);
        this.scene.add(this.innHearthLight);

        // Warm lantern fill inside Lion's Pride Inn foyer/commonroom
        this.innHallLight = new THREE.PointLight(0xffd28a, 2.2, 24.0, 1.2);
        this.innHallLight.position.set(-21.5, 3.4, -22.0);
        this.scene.add(this.innHallLight);

        // Warm interior fill inside South-Bank Two-Story Manor Home
        this.homeHallLight = new THREE.PointLight(0xffe0a3, 2.4, 24.0, 1.2);
        this.homeHallLight.position.set(-16.0, 3.3, 30.5);
        this.scene.add(this.homeHallLight);
    }

    _buildRollingWorldBase() {
        this.yardGroup = new THREE.Group();
        this.scene.add(this.yardGroup);

        // 1. Sky Dome & Sun
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(265, 32, 20),
            new THREE.MeshBasicMaterial({ map: makeElwynnSkyDomeTexture(), side: THREE.BackSide, fog: false })
        );
        const sunDisc = new THREE.Mesh(
            new THREE.SphereGeometry(8.0, 18, 14),
            new THREE.MeshBasicMaterial({ color: 0xfff9d6, fog: false })
        );
        sunDisc.position.set(-95, 98, -135);
        this.yardGroup.add(skyDome, sunDisc);

        // 2. High-Resolution 184m x 184m 3D Rolling Elwynn Forest Terrain Heightfield
        const grassTex = loadWowTex("elwynn-grass.webp", 46, 46);
        this.terrainMesh = buildRollingElwynnTerrainMesh(grassTex, { segs: this.isSoftwareWebGL ? 88 : 176 });
        this.yardGroup.add(this.terrainMesh);

        // Outer skirt lawn beyond 184m so horizon blends seamlessly into distant mountains
        const outerGrassMat = new THREE.MeshStandardMaterial({ color: 0x3b6c2b, roughness: 0.95 });
        const outerRing = new THREE.Mesh(new THREE.RingGeometry(88, 260, 48), outerGrassMat);
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = 1.8;
        this.yardGroup.add(outerRing);

        // Distant Stormwind & Redridge Alpine Mountain Range (Authentic WoW Elwynn Cliff Rock BLP Texture!)
        const rockMtnTex = loadWowTex("elwynn-rock.webp", 6, 6);
        const mtnMat = new THREE.MeshStandardMaterial({ map: rockMtnTex, color: 0x9fb2a8, roughness: 0.88 });
        const peaks = [
            [-85, -125, 42, 52], [-30, -135, 48, 62], [28, -130, 44, 56], [85, -120, 40, 48],
            [-132, -45, 40, 46], [132, -38, 42, 50], [-75, 132, 42, 50], [15, 138, 48, 58], [82, 128, 40, 48]
        ];
        peaks.forEach(([mx, mz, mr, mh], idx) => {
            const mGeo = new THREE.ConeGeometry(mr, mh, 14, 5);
            const posA = mGeo.attributes.position;
            for (let i = 0; i < posA.count; i++) {
                const vx = posA.getX(i);
                const vy = posA.getY(i);
                const vz = posA.getZ(i);
                const f = (vy + mh * 0.5) / mh;
                if (f > 0.05 && f < 0.95) {
                    const a = Math.atan2(vz, vx);
                    const c = 1 + 0.15 * Math.sin(a * 5 + idx) + 0.08 * Math.cos(f * 10 + a * 3);
                    posA.setX(i, vx * c);
                    posA.setZ(i, vz * c);
                }
            }
            mGeo.computeVertexNormals();
            const peak = new THREE.Mesh(mGeo, mtnMat);
            peak.position.set(mx, mh * 0.44, mz);
            this.yardGroup.add(peak);
        });

        // 3. Winding Crystalbrook River Water Ribbon (Authentic WoW River Water BLP Texture!)
        this.waterTex = loadWowTex("wow-river-water.webp", 26, 3);
        const waterSegsX = 120;
        const waterGeo = new THREE.PlaneGeometry(184, 5.2, waterSegsX, 4);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes.position;
        for (let i = 0; i < wPos.count; i++) {
            const wx = wPos.getX(i);
            const wzOff = wPos.getZ(i);
            wPos.setZ(i, getCrystalbrookCenterZ(wx) + wzOff);
            wPos.setY(i, -0.20);
        }
        waterGeo.computeVertexNormals();
        this.waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshStandardMaterial({
                map: this.waterTex,
                color: 0x52c7f2,
                transparent: true,
                opacity: 0.84,
                roughness: 0.10,
                metalness: 0.28
            })
        );
        this.yardGroup.add(this.waterMesh);

        // Swimming Koi Fish in Crystalbrook
        const koiMat1 = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        const koiMat2 = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        for (let k = 0; k < 8; k++) {
            const fish = new THREE.Group();
            const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), k % 2 === 0 ? koiMat1 : koiMat2);
            body.rotation.z = Math.PI / 2;
            fish.add(body);
            const cx = -18 + k * 5.2;
            fish.position.set(cx, -0.34, getCrystalbrookCenterZ(cx));
            this.yardGroup.add(fish);
            this.koiFish.push({ group: fish, centerX: cx, radiusX: 1.5 + (k % 3) * 0.4, speed: 0.65 + (k % 4) * 0.16, phase: k * 1.2 });
        }

        // 4. Terrain-Conforming Winding Elwynn Dirt Roads & Crossroads Cobblestone Plaza
        const dirtTex = loadWowTex("elwynn-dirt.webp", 1, 1);
        const dirtRoadMat = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.90 });
        const cobbleTex = loadWowTex("elwynn-cobble.webp", 4, 4);
        const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.82 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.28, metalness: 0.82 });

        this._buildTerrainRoads(dirtRoadMat);
        this._buildCrossroadsPlazaWell(cobbleMat, goldMat);

        // Fluttering Elwynn Meadow Butterflies following terrain height
        const bfColors = [0xfef08a, 0x38bdf8, 0xf472b6, 0xc084fc];
        for (let b = 0; b < 14; b++) {
            const bf = new THREE.Group();
            const wMat = new THREE.MeshBasicMaterial({ color: bfColors[b % bfColors.length], side: THREE.DoubleSide });
            const wL = new THREE.Mesh(new THREE.CircleGeometry(0.085, 6), wMat);
            wL.position.x = -0.05;
            const wR = new THREE.Mesh(new THREE.CircleGeometry(0.085, 6), wMat);
            wR.position.x = 0.05;
            bf.add(wL, wR);
            const cx = -18 + (b * 6.3) % 38;
            const cz = -8 + (b * 7.7) % 38;
            const cy = getElwynnTerrainHeight(cx, cz) + 0.95;
            bf.position.set(cx, cy, cz);
            this.yardGroup.add(bf);
            this.butterflies.push({ group: bf, wL, wR, cx, cz, baseY: cy, radius: 1.1 + (b % 3) * 0.45, speed: 0.8 + (b % 4) * 0.2, phase: b * 1.1 });
        }
    }

    _buildTerrainRoads(dirtRoadMat) {
        const roadDefs = [
            // 1. King's North-South Road to Elwynn Stone Bridge (North approach at x=2.0, z=4.8)
            { halfW: 1.65, pts: [[1.0, -38.0], [1.1, -20.0], [1.2, -9.5], [1.3, -2.5], [1.8, 1.8], [2.0, 5.4]] },
            // 2. Crossroads -> Authentic Goldshire Lion's Pride Inn Open Front Porch (-15.38, -9.2)
            { halfW: 1.65, pts: [[1.1, -2.2], [-4.2, -4.4], [-9.8, -6.5], [-14.2, -7.8], [-15.38, -9.4]] },
            // 3. Crossroads -> Northeast Watchtower Hilltop (18.2, -13.8)
            { halfW: 1.45, pts: [[1.5, -2.6], [6.4, -5.5], [11.8, -8.8], [16.8, -12.2]] },
            // 4. Crossroads -> East Blacksmith Knoll (21.0, 3.2) & Eastward Forest
            { halfW: 1.50, pts: [[1.6, -1.5], [8.5, 0.5], [16.0, 2.4], [21.5, 3.2], [36.0, 4.2]] },
            // 5. South-Bank Bridge Exit (2.0, 18.2) -> East of Front-Door Farm -> Two-Story Manor Home Open North Door (-14.0, 23.8)
            { halfW: 1.55, pts: [[2.0, 18.0], [-2.5, 19.8], [-8.8, 21.4], [-12.2, 22.8], [-14.0, 23.8]] },
            // 6. South-Bank Fork -> Frostsaber Tiger Knoll (11.5, 22.5) & Scenic Meadow
            { halfW: 1.40, pts: [[2.2, 18.4], [6.2, 20.4], [10.6, 22.2], [19.5, 25.0], [30.0, 27.5]] }
        ];

        this._roadSamplePoints = [];
        for (const rd of roadDefs) {
            const pts3 = rd.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
            const curve = new THREE.CatmullRomCurve3(pts3);
            const totalLen = curve.getLength();
            const segs = Math.max(28, Math.ceil(totalLen * 2.2));

            const pos = [];
            const norm = [];
            const uvs = [];
            const idx = [];

            for (let i = 0; i <= segs; i++) {
                const t = i / segs;
                const pt = curve.getPoint(t);
                const tan = curve.getTangent(t);
                const perp = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

                const lx = pt.x - perp.x * rd.halfW;
                const lz = pt.z - perp.z * rd.halfW;
                const rx = pt.x + perp.x * rd.halfW;
                const rz = pt.z + perp.z * rd.halfW;

                const ly = getElwynnTerrainHeight(lx, lz) + 0.035;
                const ry = getElwynnTerrainHeight(rx, rz) + 0.035;

                pos.push(lx, ly, lz, rx, ry, rz);
                norm.push(0, 1, 0, 0, 1, 0);
                const vCoord = (t * totalLen) / 3.2;
                uvs.push(0, vCoord, 1, vCoord);

                if (i < segs) {
                    const b = i * 2;
                    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
                }
                if (i % 2 === 0) {
                    this._roadSamplePoints.push({ pt, halfW: rd.halfW });
                }
            }

            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
            geo.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
            geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
            geo.setIndex(idx);
            geo.computeVertexNormals();

            const mesh = new THREE.Mesh(geo, dirtRoadMat);
            mesh.receiveShadow = true;
            this.yardGroup.add(mesh);
        }
    }

    _buildCrossroadsPlazaWell(cobbleMat, goldMat) {
        const py = getElwynnTerrainHeight(1.2, -3.4);
        const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.15, 0.06, 32), cobbleMat);
        plaza.position.set(1.2, py + 0.02, -3.4);
        plaza.receiveShadow = true;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(3.92, 0.055, 8, 36), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(1.2, py + 0.055, -3.4);
        this.yardGroup.add(plaza, rim);

        // Authentic WoW Stone Wishing Well Slot (hydrated from wow-well.wmesh!)
        this.crossroadsWellGroup = new THREE.Group();
        this.crossroadsWellGroup.position.set(1.2, py + 0.04, -3.4);
        this.yardGroup.add(this.crossroadsWellGroup);
    }

    _buildWalkInBuildingContainersAndProps() {
        // 1. Authentic Goldshire Lion's Pride Inn Container at (-18.0, 0.0, -30.0)
        // Open front porch doorway at world (-15.38, 0.44, -9.56), foyer (-15.38, -17.9), commonroom (-31.6..-7.6, -44.8..-16.0)
        this.cabinGroup = new THREE.Group();
        this.cabinGroup.position.set(-18.0, 0.0, -30.0);
        this.yardGroup.add(this.cabinGroup);

        // Roaring Hearth Flames inside Lion's Pride Inn's West Fireplace (-31.4, 0.52, -24.5)
        for (let i = 0; i < 4; i++) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.24, 0.78, 10),
                new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b00 : 0xfef08a })
            );
            flame.position.set(-31.2, 0.82, -25.0 + i * 0.34);
            this.yardGroup.add(flame);
            this.fireFlames.push({ mesh: flame, phase: i * 1.6 });
        }

        // Chimney Smoke Puffs rising above Lion's Pride Inn Chimney
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.52, roughness: 1 });
        for (let i = 0; i < 5; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), smokeMat.clone());
            puff.position.set(-31.8, 18.5 + i * 0.75, -24.5);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.20 });
        }

        // 2. Authentic Two-Story Manor Home ("我的家") Container at (-25.71, 1.24, 31.11), rotation.y = Math.PI / 2
        // Open North Front Doorway at world (-14.0, 0.74, 24.0), ground-floor oak floor at world Y = 0.74m!
        this.homeGroup = new THREE.Group();
        this.homeGroup.position.set(-25.71, 1.24, 31.11);
        this.homeGroup.rotation.y = Math.PI / 2;
        this.yardGroup.add(this.homeGroup);

        // World-space container for interactive 3D props inside My Home (floor Y = 0.74m)
        this.homePropsGroup = new THREE.Group();
        this.yardGroup.add(this.homePropsGroup);

        const homeFloorY = 0.74;
        const oakFloorTex = loadWowTex("human-wood-floor.webp", 8, 8);
        const oakFloorMat = new THREE.MeshStandardMaterial({ map: oakFloorTex, roughness: 0.68 });

        // Solid oak subfloor deck under Lion's Pride Inn common room & foyer (prevents any seam gap!)
        const innSubFloor = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.16, 30.2), oakFloorMat);
        innSubFloor.position.set(-20.0, 0.33, -30.5);
        innSubFloor.receiveShadow = true;
        this.yardGroup.add(innSubFloor);

        // Solid oak plank floor across Manor Home ground-floor Entrance, Back Parlor & West Living Room!
        const homeMainFloor = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.18, 21.0), oakFloorMat);
        homeMainFloor.position.set(-14.6, homeFloorY - 0.09, 34.5);
        homeMainFloor.receiveShadow = true;
        const homeWestFloor = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.18, 11.2), oakFloorMat);
        homeWestFloor.position.set(-25.0, homeFloorY - 0.09, 29.9);
        homeWestFloor.receiveShadow = true;
        this.homePropsGroup.add(homeMainFloor, homeWestFloor);

        // Glowing Golden Sunwell Floor Rune Ring under Attribute Altar (-23.5, 0.755, 29.8)
        const runeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.68 });
        this.homeFloorRuneRing = new THREE.Group();
        this.homeFloorRuneRing.position.set(-23.5, homeFloorY + 0.02, 29.8);
        const outerR = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.22, 32), runeMat);
        outerR.rotation.x = -Math.PI / 2;
        const innerR = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.78, 24), runeMat);
        innerR.rotation.x = -Math.PI / 2;
        this.homeFloorRuneRing.add(outerR, innerR);
        this.homePropsGroup.add(this.homeFloorRuneRing);

        // Home Prop 1: Authentic WoW Mage Focusing Crystal & Embroidered Stormwind Rug (-23.5, 0.74, 29.8)
        this.homeAltarGroup = new THREE.Group();
        this.homeAltarGroup.position.set(-23.5, homeFloorY, 29.8);
        this.homePropsGroup.add(this.homeAltarGroup);
        this._registerHomeProp(
            "attributes",
            this.homeAltarGroup,
            new THREE.Vector3(-21.7, homeFloorY, 29.8),
            new THREE.Vector3(-23.5, homeFloorY + 2.35, 29.8),
            "奥术属性星盘台",
            "查看多维属性"
        );

        // Home Prop 2: Authentic WoW Goldshire Carved Oak Bed & Noble Chair (-10.8, 0.74, 30.2)
        this.homeChairGroup = new THREE.Group();
        this.homeChairGroup.position.set(-10.8, homeFloorY, 30.2);
        this.homeChairGroup.rotation.y = -0.45;
        this.homePropsGroup.add(this.homeChairGroup);
        this._registerHomeProp(
            "chair",
            this.homeChairGroup,
            new THREE.Vector3(-12.2, homeFloorY, 29.8),
            new THREE.Vector3(-10.8, homeFloorY + 1.25, 30.2),
            "壁炉软垫躺椅",
            ""
        );

        // Home Prop 3: Pettable Silver-Shaded Housecat Mimi (-15.6, 0.74, 28.4) + Authentic WoW Embroidered Rug
        this.homeCatGroup = new THREE.Group();
        this.homeCatGroup.position.set(-15.6, homeFloorY, 28.4);
        this.homeCatGroup.rotation.y = 0.35;
        this.homePropsGroup.add(this.homeCatGroup);
        this._registerHomeProp(
            "cat",
            this.homeCatGroup,
            new THREE.Vector3(-14.7, homeFloorY, 27.5),
            new THREE.Vector3(-15.6, homeFloorY + 1.08, 28.4),
            "家养灵猫·咪咪",
            "摸摸猫咪"
        );

        // Home Prop 4: Daily Chronicle Merchant Bodin (-14.2, 0.74, 35.8) + Authentic WoW Oak Table & Bookshelf
        this.homeChronicleStallGroup = new THREE.Group();
        this.homeChronicleStallGroup.position.set(-14.2, homeFloorY, 35.8);
        this.homeChronicleStallGroup.rotation.y = Math.PI; // Faces north toward the entrance!
        this.homePropsGroup.add(this.homeChronicleStallGroup);
        this._registerHomeProp(
            "calendar",
            this.homeChronicleStallGroup,
            new THREE.Vector3(-14.2, homeFloorY, 33.8),
            new THREE.Vector3(-14.2, homeFloorY + 2.35, 35.8),
            "博丁 <每日记事>",
            "点击打开日历"
        );

        // Front-Door Homestead Farmland & Child-Sized Scarecrow right outside My Home's Open North Doorway!
        // Located at (-15.4, 0.72, 18.8), directly visible through the open front door (-14.0, 24.0)!
        this.frontFarmGroup = new THREE.Group();
        this.frontFarmGroup.position.set(-15.4, 0.72, 18.8);
        const farmSoilTex = loadWowTex("wow-farm-soil.webp", 4, 3);
        const farmSoilMat = new THREE.MeshStandardMaterial({ map: farmSoilTex, roughness: 0.94 });
        const farmPlot = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.14, 5.4), farmSoilMat);
        farmPlot.position.y = 0.05;
        farmPlot.receiveShadow = true;
        const timberTex = loadWowTex("elwynn-oak-bark-hd.webp", 3, 1);
        const timberMat = new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.85 });
        for (const [bx, bz, bw, bd] of [
            [0, -2.72, 7.8, 0.18], [0, 2.72, 7.8, 0.18],
            [-3.82, 0, 0.18, 5.4], [3.82, 0, 0.18, 5.4]
        ]) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.22, bd), timberMat);
            curb.position.set(bx, 0.11, bz);
            curb.castShadow = true;
            this.frontFarmGroup.add(curb);
        }
        this.frontFarmGroup.add(farmPlot);
        this.yardGroup.add(this.frontFarmGroup);

        this.kidScarecrowPivot = new THREE.Group();
        this.kidScarecrowPivot.position.set(0.1, 0.12, 0.0);
        this.kidScarecrowPivot.rotation.y = 0.52; // Faces toward the front door & garden path!
        this.frontFarmGroup.add(this.kidScarecrowPivot);
        this._scarecrowWaveTimer = 0;

        this.scarecrowLabelEl = document.createElement("button");
        this.scarecrowLabelEl.type = "button";
        this.scarecrowLabelEl.className = "char3d-floating-label is-npc";
        this.scarecrowLabelEl.style.display = "none";
        this.scarecrowLabelEl.innerHTML = `<span class="char3d-name">麦田小稻草人</span><span class="char3d-sub">守护家门农田</span>`;
        this.scarecrowLabelEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.walkHeroToPoint(this._makeGroundedVec(-13.8, 22.2), () => {
                this._scarecrowWaveTimer = 1.6;
            });
        });
        this.labelsLayer.appendChild(this.scarecrowLabelEl);

        this.catSpeechEl = document.createElement("div");
        this.catSpeechEl.className = "cat3d-speech-bubble is-hidden";
        this.labelsLayer.appendChild(this.catSpeechEl);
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

    _buildCharactersAndNpcSlots() {
        // Active Protagonist Container (Hero Elf Archmage + Cloud Mentor Archmage Khadgar + Armored Frostsaber Mount)
        this.heroCat = new THREE.Group();
        this.elfHeroModel = new THREE.Group();
        this.cloudMentorModel = new THREE.Group();
        this.cloudMentorModel.visible = false;
        this.riderTigerMount = new THREE.Group();
        this.riderTigerMount.visible = false;

        this.heroCat.add(this.elfHeroModel, this.cloudMentorModel, this.riderTigerMount);
        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.labelsLayer.appendChild(this.heroLabelEl);

        // Parked Frostsaber Mount on South-Bank Frostsaber Knoll (11.5, y, 22.5)
        const tigerY = getElwynnTerrainHeight(11.5, 22.5);
        this.yardTigerProp = new THREE.Group();
        this.yardTigerProp.position.set(11.5, tigerY, 22.5);
        this.yardTigerProp.rotation.y = -0.52;
        this.yardTigerProp.visible = false;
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

        // NPC 1: Marshal Commander Dughan (Inside Walk-In Goldshire Lion's Pride Inn Common Room!)
        const marshalGroup = new THREE.Group();
        marshalGroup.position.set(-25.8, 0.44, -25.2);
        marshalGroup.rotation.y = 0.68;
        const marshalMarker = buildQuestMarker3D();
        marshalMarker.position.set(0, 2.45, 0);
        marshalGroup.add(marshalMarker);
        this.yardGroup.add(marshalGroup);
        this._registerNpc3D("commander", "yard", marshalGroup, marshalMarker, new THREE.Vector3(-23.8, 0.44, -23.2));

        // NPC 2: Stormwind City Guard (At Goldshire Crossroads Plaza beside the Wishing Well & Signpost!)
        const gx = -1.85;
        const gz = -1.65;
        const gy = getElwynnTerrainHeight(gx, gz);
        const guardGroup = new THREE.Group();
        guardGroup.position.set(gx, gy, gz);
        guardGroup.rotation.y = 0.36;
        const guardMarker = buildQuestMarker3D();
        guardMarker.position.set(0, 2.45, 0);
        guardGroup.add(guardMarker);
        this.yardGroup.add(guardGroup);
        this._registerNpc3D(
            "loremaster",
            "yard",
            guardGroup,
            guardMarker,
            new THREE.Vector3(-1.15, getElwynnTerrainHeight(-1.15, -0.35), -0.35)
        );

        // NPC 3: Dwarven Royal Quartermaster Bronzebeard (Atop Scenic Northeast Watchtower Hill at 18.2, y, -13.8!)
        const dx = 18.2;
        const dz = -13.8;
        const dy = getElwynnTerrainHeight(dx, dz);
        const dwarfGroup = new THREE.Group();
        dwarfGroup.position.set(dx, dy, dz);
        dwarfGroup.rotation.y = -0.58;
        const dwarfMarker = buildQuestMarker3D();
        dwarfMarker.position.set(0, 1.92, 0);
        dwarfMarker.userData.setMode("gift");
        dwarfGroup.add(dwarfMarker);

        this.yardGroup.add(dwarfGroup);
        this._registerNpc3D(
            "quartermaster",
            "yard",
            dwarfGroup,
            dwarfMarker,
            new THREE.Vector3(16.9, getElwynnTerrainHeight(16.9, -12.4), -12.4)
        );
    }

    _registerNpc3D(id, sceneName, group, marker, approachPos) {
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

    async _hydrateAllAuthenticWowModels() {
        const reg = this.modelRegistry;
        if (!reg) return;

        const safeLoad = async (name, opts, onLoaded) => {
            try {
                const inst = await reg.instantiate(name, opts);
                onLoaded(inst);
            } catch (err) {
                console.warn(`[wow-models] skipped ${name}:`, err);
            }
        };

        await Promise.all([
            // 1. Authentic Goldshire Lion's Pride Inn WMO + 168 Tavern Doodads
            safeLoad("goldshire-inn", { castShadow: true, receiveShadow: true }, (inn) => {
                this.innModelGroup = inn;
                this.cabinGroup.add(inn);
                this._applyZoneCutaway(this.activeBuildingZone);
            }),

            // 2. Authentic Two-Story Alliance Manor WMO ("我的家")
            safeLoad("human-twostory", { castShadow: true, receiveShadow: true }, (home) => {
                this.homeModelGroup = home;
                this.homeGroup.add(home);
                this._applyZoneCutaway(this.activeBuildingZone);
            }),

            // 3. Authentic Elwynn Wide Stone Bridge WMO over Crystalbrook River (centered at x=2.0, z=11.7)
            safeLoad("elwynn-bridge", { castShadow: true, receiveShadow: true }, (bridge) => {
                bridge.scale.set(0.66, 0.68, 0.52);
                bridge.position.set(2.0 - 1.45 * 0.66, -0.40, 11.7);
                this.yardGroup.add(bridge);
            }),

            // 4. Authentic Goldshire Blacksmith Forge WMO on East Blacksmith Knoll
            safeLoad("goldshire-blacksmith", { castShadow: true, receiveShadow: true }, (smithy) => {
                smithy.scale.setScalar(0.54);
                smithy.position.set(28.5, getElwynnTerrainHeight(23.0, 3.2), 3.2);
                smithy.rotation.y = -Math.PI / 2;
                this.yardGroup.add(smithy);
            }),

            // 5. Authentic Stormwind Intact Stone Guard Tower WMO on Northeast Watchtower Hilltop
            safeLoad("elwynn-guardtower", { castShadow: true, receiveShadow: true }, (tower) => {
                tower.scale.setScalar(0.32);
                tower.position.set(21.8, getElwynnTerrainHeight(19.5, -15.5), -18.2);
                tower.rotation.y = -0.55;
                this.yardGroup.add(tower);
            }),

            // 6. Authentic Ultra-HD Rigged WoW Protagonist Archmage (medivh2.m2) + High-Luminosity Aluneth Greatstaff on Back!
            (async () => {
                try {
                    const [heroMesh, heroStaff] = await Promise.all([
                        reg.instantiate("hero-elf-mage", { deformable: true }),
                        reg.instantiate("wow-aluneth-staff", { deformable: false, castShadow: true })
                    ]);
                    this.elfHeroMesh = heroMesh;
                    this.elfHeroModel.add(heroMesh);
                    this.heroBackStaff = attachGlowingMageBackStaff(heroMesh, heroStaff, {
                        headOffsetZ: 1.22,
                        scale: 0.72,
                        tiltZ: -0.40,
                        primaryHex: 0x38bdf8,
                        accentHex: 0xe879f9,
                        lightHex: 0x67e8f9,
                        enablePointLight: true
                    });
                } catch (err) {
                    console.warn("[wow-models] hero-elf-mage load error:", err);
                }
            })(),

            // 7. Authentic Ultra-HD Rigged WoW Cloud Mentor: Archmage Khadgar (khadgar2.m2) + Radiant Kirin Tor Crystal Staff on Back!
            (async () => {
                try {
                    const [mentorMesh, mentorStaff] = await Promise.all([
                        reg.instantiate("mentor-archmage", { deformable: true }),
                        reg.instantiate("wow-mage-staff", { deformable: false, castShadow: true })
                    ]);
                    this.cloudMentorMesh = mentorMesh;
                    this.cloudMentorModel.add(mentorMesh);
                    this.mentorBackStaff = attachGlowingMageBackStaff(mentorMesh, mentorStaff, {
                        headOffsetZ: 1.06,
                        scale: 0.76,
                        tiltZ: -0.38,
                        primaryHex: 0x60a5fa,
                        accentHex: 0xfacc15,
                        lightHex: 0x93c5fd,
                        enablePointLight: true
                    });
                } catch (err) {
                    console.warn("[wow-models] mentor-archmage load error:", err);
                }
            })(),

            // 8. Authentic Ultra-HD Rigged WoW Armored Frostsaber War Mount (rider + parked)
            safeLoad("mount-nightsaber", { deformable: true }, (riderSaber) => {
                this.riderTigerMesh = riderSaber;
                this.riderTigerMount.add(riderSaber);
            }),
            safeLoad("mount-nightsaber", { deformable: true }, (parkedSaber) => {
                parkedSaber.traverse((c) => {
                    if (c.isMesh) c.userData.isTigerMount = true;
                });
                this.parkedTigerMesh = parkedSaber;
                this.yardTigerProp.add(parkedSaber);
            }),

            // 9. Authentic Ultra-HD WoW NPCs
            safeLoad("npc-marshal-dughan", { deformable: false }, (m) => {
                const entry = this.npcEntries.get("commander");
                if (entry) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "commander"; });
                    entry.group.add(m);
                }
            }),
            safeLoad("npc-stormwind-guard", { deformable: false }, (m) => {
                const entry = this.npcEntries.get("loremaster");
                if (entry) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "loremaster"; });
                    entry.group.add(m);
                }
            }),
            safeLoad("npc-dwarf-quartermaster", { deformable: false }, (m) => {
                const entry = this.npcEntries.get("quartermaster");
                if (entry) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "quartermaster"; });
                    entry.group.add(m);
                }
            }),
            safeLoad("wow-treasure-chest", { deformable: false }, (chest) => {
                const entry = this.npcEntries.get("quartermaster");
                if (entry) {
                    chest.scale.setScalar(0.68);
                    chest.position.set(1.05, 0.0, 0.25);
                    chest.rotation.y = -0.35;
                    chest.traverse((c) => { if (c.isMesh) c.userData.npcId = "quartermaster"; });
                    entry.group.add(chest);
                }
            }),
            safeLoad("wow-well", { deformable: false }, (well) => {
                if (this.crossroadsWellGroup) {
                    well.scale.setScalar(0.95);
                    this.crossroadsWellGroup.add(well);
                }
            }),
            safeLoad("npc-merchant-bodin", { deformable: false }, (m) => {
                m.traverse((c) => { if (c.isMesh) c.userData.homeAction = "calendar"; });
                this.homeChronicleStallGroup.add(m);
            }),
            safeLoad("wow-inn-table", { deformable: false }, (tbl) => {
                tbl.scale.setScalar(0.56);
                tbl.position.set(0, 0, 0.92);
                tbl.traverse((c) => { if (c.isMesh) c.userData.homeAction = "calendar"; });
                this.homeChronicleStallGroup.add(tbl);
            }),
            safeLoad("wow-bookshelf", { deformable: false }, (shelf) => {
                shelf.scale.setScalar(0.92);
                shelf.position.set(-1.55, 0, -0.35);
                shelf.traverse((c) => { if (c.isMesh) c.userData.homeAction = "calendar"; });
                this.homeChronicleStallGroup.add(shelf);
            }),
            safeLoad("wow-inn-bed", { deformable: false }, (bed) => {
                bed.scale.setScalar(0.62);
                bed.traverse((c) => { if (c.isMesh) c.userData.homeAction = "chair"; });
                this.homeChairGroup.add(bed);
            }),
            safeLoad("wow-noble-chair", { deformable: false }, (chair) => {
                chair.scale.setScalar(0.66);
                chair.position.set(-1.35, 0, -0.45);
                chair.rotation.y = 0.42;
                chair.traverse((c) => { if (c.isMesh) c.userData.homeAction = "chair"; });
                this.homeChairGroup.add(chair);
            }),
            safeLoad("wow-rug-01", { deformable: false }, (rug) => {
                rug.scale.setScalar(0.62);
                rug.position.y = 0.015;
                rug.traverse((c) => { if (c.isMesh) c.userData.homeAction = "cat"; });
                this.homeCatGroup.add(rug);
            }),
            safeLoad("pet-silver-cat", { deformable: true }, (m) => {
                m.position.y = 0.03;
                m.traverse((c) => { if (c.isMesh) c.userData.homeAction = "cat"; });
                this.homeCatMesh = m;
                this.homeCatGroup.add(m);
            }),
            safeLoad("wow-mage-crystal", { deformable: false }, (crystal) => {
                crystal.scale.setScalar(0.92);
                crystal.traverse((c) => { if (c.isMesh) c.userData.homeAction = "attributes"; });
                this.homeCrystalMesh = crystal;
                this.homeAltarGroup.add(crystal);
            }),
            safeLoad("wow-rug-01", { deformable: false }, (altarRug) => {
                altarRug.scale.setScalar(0.95);
                altarRug.position.y = 0.015;
                altarRug.traverse((c) => { if (c.isMesh) c.userData.homeAction = "attributes"; });
                this.homeAltarGroup.add(altarRug);
            }),

            // 10. Front-Door Homestead Farmland: Golden Elwynn Wheat, Corn Stalks, Harvest Pumpkins & Child-Sized Scarecrow!
            this._populateFrontDoorFarmAndKidScarecrow(),

            // 11. Authentic WoW Elwynn Forest Canopy Oaks, Firs, Bushes, Rocks, Directional Sign, Lampposts & Fences
            this._populateAuthenticElwynnEnvironment()
        ]);
    }

    async _populateFrontDoorFarmAndKidScarecrow() {
        if (!this.frontFarmGroup || !this.modelRegistry) return;
        const reg = this.modelRegistry;

        // 1. Child-Sized Little Scarecrow ("小朋友一样的稻草人", ~1.45m on low wooden stake!) right in the center of the field!
        try {
            const kidCrow = await reg.instantiate("wow-kid-scarecrow");
            kidCrow.scale.setScalar(0.35);
            kidCrow.traverse((c) => {
                if (c.isMesh) c.userData.isKidScarecrow = true;
            });
            this.kidScarecrowPivot.add(kidCrow);
        } catch (_) {}

        // 2. Lush Golden Elwynn Wheat Patches across the tilled furrows
        try {
            for (const [wx, wz, rot] of [[-1.6, -0.8, 0.1], [1.6, -0.7, -0.2], [-1.5, 1.0, 0.4], [1.5, 0.9, -0.3]]) {
                const wheat = await reg.instantiate("wow-wheat");
                wheat.scale.set(0.085, 0.28, 0.075);
                wheat.position.set(wx, 0.12, wz);
                wheat.rotation.y = rot;
                this.frontFarmGroup.add(wheat);
            }
        } catch (_) {}

        // 3. Tall Green Corn Stalks along the back & west furrows
        try {
            for (const [cx, cz, sc] of [
                [-3.1, -2.0, 0.48], [-2.1, -2.1, 0.52], [-1.0, -2.0, 0.46],
                [1.1, -2.1, 0.50], [2.3, -2.0, 0.48], [-3.2, -0.5, 0.46], [-3.1, 1.1, 0.50]
            ]) {
                const corn = await reg.instantiate("wow-corn");
                corn.scale.setScalar(sc);
                corn.position.set(cx, 0.12, cz);
                corn.rotation.y = cx * 0.8;
                this.frontFarmGroup.add(corn);
            }
        } catch (_) {}

        // 4. Ripe Orange Harvest Pumpkins around the Little Scarecrow's feet
        try {
            for (const [px, pz, sc] of [[-0.95, 0.95, 0.30], [1.05, 1.15, 0.34], [-2.35, 1.75, 0.28], [2.45, 1.65, 0.32]]) {
                const pmp = await reg.instantiate("wow-pumpkin");
                pmp.scale.setScalar(sc);
                pmp.position.set(px, 0.22, pz);
                pmp.rotation.y = px * 1.4;
                this.frontFarmGroup.add(pmp);
            }
        } catch (_) {}

        // 5. Rustic Elwynn Wooden Farm Fences enclosing the back & west sides of the front-yard field
        try {
            for (const [fx, fz, ry] of [[1.6, -2.95, 0.0], [-1.4, -2.95, 0.0], [-4.05, -1.2, Math.PI / 2]]) {
                const fence = await reg.instantiate("elwynn-fence");
                fence.scale.setScalar(0.92);
                fence.position.set(fx, 0.0, fz);
                fence.rotation.y = ry;
                this.frontFarmGroup.add(fence);
            }
        } catch (_) {}
    }

    async _populateAuthenticElwynnEnvironment() {
        const reg = this.modelRegistry;

        // Crossroads Goldshire Directional Signpost & Street Lampposts
        try {
            const sign = await reg.instantiate("goldshire-sign");
            sign.scale.setScalar(2.4);
            sign.position.set(-0.85, getElwynnTerrainHeight(-0.85, -2.55) + 0.9, -2.55);
            const signPost = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.10, 2.2, 10),
                new THREE.MeshStandardMaterial({ color: 0x4b2e16, roughness: 0.8 })
            );
            signPost.position.set(-0.85, getElwynnTerrainHeight(-0.85, -2.55) + 1.1, -2.55);
            this.yardGroup.add(signPost, sign);
        } catch (_) {}

        try {
            const lampSpots = [
                [-12.2, -7.8, 0.3], [-5.2, -4.8, 0.4], [3.6, -1.6, -0.5], [10.8, -6.8, -0.4],
                [14.2, 2.2, -0.3], [0.2, 5.2, 0.0], [3.8, 18.2, Math.PI], [-9.5, 22.4, 0.4], [7.2, 20.2, -0.5]
            ];
            for (const [lx, lz, ry] of lampSpots) {
                const lamp = await reg.instantiate("elwynn-lamppost");
                lamp.scale.setScalar(0.82);
                lamp.position.set(lx, getElwynnTerrainHeight(lx, lz), lz);
                lamp.rotation.y = ry;
                this.yardGroup.add(lamp);
            }
        } catch (_) {}

        try {
            const fenceSpots = [
                [-6.8, -3.2, -0.38], [-9.6, -4.4, -0.38], [6.4, -2.2, 0.24], [9.4, -1.5, 0.24],
                [-5.5, 19.6, 0.28], [-8.4, 20.6, 0.28], [5.8, 18.8, -0.35]
            ];
            for (const [fx, fz, ry] of fenceSpots) {
                const fence = await reg.instantiate("elwynn-fence");
                fence.position.set(fx, getElwynnTerrainHeight(fx, fz), fz);
                fence.rotation.y = ry;
                this.yardGroup.add(fence);
            }
        } catch (_) {}

        // Authentic Elwynn Broadleaf Canopy Trees (elwynn-tree-01 & elwynn-tree-02) on Rolling Hills
        const oakSpots = [
            [-43.0, -14.0, 0.26, 0], [-41.0, 3.0, 0.28, 1], [-28.0, 6.0, 0.23, 0],
            [-3.5, -24.0, 0.25, 1], [8.5, -26.0, 0.27, 0], [32.0, -22.0, 0.28, 1],
            [38.0, -9.0, 0.26, 0], [39.0, 12.0, 0.25, 1], [28.0, 22.0, 0.24, 0],
            [21.0, 35.0, 0.27, 1], [5.0, 38.0, 0.26, 0], [-42.0, 28.0, 0.27, 1],
            [-40.0, 44.0, 0.28, 0], [-16.0, 56.0, 0.28, 1], [14.0, 52.0, 0.29, 0]
        ];
        for (const [tx, tz, sc, variant] of oakSpots) {
            try {
                const tree = await reg.instantiate(variant === 0 ? "elwynn-tree-01" : "elwynn-tree-02");
                tree.scale.setScalar(sc);
                tree.position.set(tx, getElwynnTerrainHeight(tx, tz) - 0.18, tz);
                tree.rotation.y = (tx * 0.7 + tz * 0.3) % (Math.PI * 2);
                this.yardGroup.add(tree);
            } catch (_) {}
        }

        // Authentic Elwynn Fir Perimeter Forest Ring on Outer Ridges
        for (let i = 0; i < 28; i++) {
            const ang = (i / 28) * Math.PI * 2;
            const r = 64 + (i % 3) * 6;
            const fx = Math.cos(ang) * r;
            const fz = Math.sin(ang) * r;
            if (Math.abs(fz - getCrystalbrookCenterZ(fx)) < 7.5) continue;
            if (fx > -39 && fx < -3 && fz > -69 && fz < -7) continue;
            try {
                const fir = await reg.instantiate("elwynn-fir-01");
                const sc = 0.34 + (i % 3) * 0.06;
                fir.scale.setScalar(sc);
                fir.position.set(fx, getElwynnTerrainHeight(fx, fz) - 0.2, fz);
                fir.rotation.y = i * 1.1;
                this.yardGroup.add(fir);
            } catch (_) {}
        }

        // Authentic Elwynn Bushes & Cliff Rocks on Slopes and Riverbanks
        const bushSpots = [
            [-11.5, -4.2, 0.30], [-19.5, -7.2, 0.32], [7.2, -5.8, 0.28], [14.5, -6.2, 0.32],
            [16.5, 6.4, 0.30], [-6.2, 7.6, 0.28], [8.5, 16.5, 0.30], [-7.5, 18.2, 0.30],
            [15.8, 20.5, 0.32], [-4.8, 28.5, 0.32], [-36.5, 24.5, 0.34]
        ];
        for (const [bx, bz, sc] of bushSpots) {
            try {
                const bush = await reg.instantiate("elwynn-bush-01");
                bush.scale.setScalar(sc);
                bush.position.set(bx, getElwynnTerrainHeight(bx, bz) - 0.05, bz);
                bush.rotation.y = bx + bz;
                this.yardGroup.add(bush);
            } catch (_) {}
        }

        const rockSpots = [
            [-8.5, 8.8, 0.20], [9.5, 8.6, 0.18], [-12.5, 15.2, 0.22], [14.5, 15.0, 0.20],
            [14.2, -16.8, 0.26], [24.8, -12.5, 0.25], [-38.5, -8.5, 0.24], [31.5, 7.5, 0.24]
        ];
        for (const [rx, rz, sc] of rockSpots) {
            try {
                const rock = await reg.instantiate("elwynn-rock-01");
                rock.scale.setScalar(sc);
                rock.position.set(rx, getElwynnTerrainHeight(rx, rz) - 0.12, rz);
                rock.rotation.y = rx * 0.9;
                this.yardGroup.add(rock);
            } catch (_) {}
        }
    }

    _buildClickIndicator() {
        const ringGeo = new THREE.RingGeometry(0.22, 0.36, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0 });
        this.clickRing = new THREE.Mesh(ringGeo, ringMat);
        this.clickRing.rotation.x = -Math.PI / 2;
        this.scene.add(this.clickRing);
        this._clickRingAge = 99;
    }

    /* ================= Spatial Zone, Walkable Floor Elevation & Hollow Building Collision ================= */

    _isInsideInnWalkable(x, z) {
        // Porch Apron: [-17.4, -13.3] x [-9.7, -7.8]
        if (x >= -17.4 && x <= -13.3 && z >= -9.7 && z <= -7.8) return true;
        // Entrance Hall & Foyer: [-21.0, -13.5] x [-20.0, -9.5]
        if (x >= -21.0 && x <= -13.5 && z >= -20.0 && z <= -9.5) return true;
        // Main Tavern Common Room: [-31.5, -7.6] x [-44.8, -15.9]
        if (x >= -31.5 && x <= -7.6 && z >= -44.8 && z <= -15.9) return true;
        return false;
    }

    _isInsideHomeWalkable(x, z) {
        // North Front Door Apron: [-15.3, -12.7] x [22.6, 24.3]
        if (x >= -15.3 && x <= -12.7 && z >= 22.6 && z <= 24.3) return true;
        // Entrance & Back Parlor: [-20.6, -8.9] x [23.9, 44.6]
        if (x >= -20.6 && x <= -8.9 && z >= 23.9 && z <= 44.6) return true;
        // West Living Room: [-30.1, -19.5] x [24.5, 35.1]
        if (x >= -30.1 && x <= -19.5 && z >= 24.5 && z <= 35.1) return true;
        return false;
    }

    _detectBuildingZone(x, z) {
        if (x >= -36.5 && x <= -5.0 && z >= -64.0 && z <= -9.6 && this._isInsideInnWalkable(x, z)) {
            return "inn";
        }
        if (x >= -34.0 && x <= -8.0 && z >= 24.0 && z <= 48.0 && this._isInsideHomeWalkable(x, z)) {
            return "home";
        }
        return "yard";
    }

    _getWalkSurfaceElevation(x, z) {
        // 1. Inside Lion's Pride Inn (floor at Y = 0.44m, smooth porch step ramp z = -8.2..-9.6)
        if (this._isInsideInnWalkable(x, z) && z <= -8.2) {
            if (z > -9.6) {
                const t = (-8.2 - z) / 1.4;
                return t * 0.44;
            }
            return 0.44;
        }
        // 2. Inside South-Bank Two-Story Manor Home (floor at Y = 0.74m)
        if (this._isInsideHomeWalkable(x, z) && z >= 23.6) {
            return 0.74;
        }
        // 3. Across Elwynn Wide Stone Bridge (x in [-0.4, 4.4], z in [4.6, 18.8])
        if (z > 4.6 && z < 18.8 && Math.abs(x - 2.0) <= 2.45) {
            const norm = Math.max(-1, Math.min(1, (z - 11.7) / 7.1));
            const bridgeH = 0.18 + Math.cos(norm * (Math.PI / 2)) * 0.92;
            return Math.max(getElwynnTerrainHeight(x, z), bridgeH);
        }
        // 4. Continuous 3D Rolling Elwynn Terrain
        return getElwynnTerrainHeight(x, z);
    }

    _applyZoneCutaway(zone) {
        if (this.innModelGroup) {
            const insideInn = zone === "inn";
            for (const m of this.innModelGroup.userData.allMeshes || []) {
                const tag = m.userData.wmoTag || "";
                if (tag === "cutaway_top") {
                    m.visible = !insideInn;
                } else {
                    m.visible = true;
                }
            }
        }
        if (this.homeModelGroup) {
            const insideHome = zone === "home";
            for (const m of this.homeModelGroup.userData.allMeshes || []) {
                const tag = m.userData.wmoTag || "";
                if (tag === "cutaway_top") {
                    m.visible = !insideHome;
                } else {
                    m.visible = true;
                }
            }
        }
    }

    _updateDynamicWallCutaway(zone, focusX, focusY, focusZ) {
        // Portal-room active wall isolation: show ONLY the inward-facing FrontSide walls of the hero's current WMO room!
        // WebGL hardware back-face culling automatically X-rays near walls between camera & hero while keeping far walls 100% solid & uncut!
        if (zone === "inn" && this.innModelGroup) {
            let activeRoomTag = "roomwall_5"; // Main Tavern Common Room
            if (focusX > -19.2 && focusZ > -18.5) {
                activeRoomTag = focusZ > -15.86 ? "roomwall_0" : "roomwall_1";
            } else if (focusZ < -46.0) {
                activeRoomTag = "roomwall_3";
            }
            for (const m of this.innModelGroup.userData.allMeshes || []) {
                const tag = m.userData.wmoTag || "";
                if (tag.startsWith("roomwall_")) {
                    m.visible = tag === activeRoomTag;
                }
            }
        } else if (zone === "home" && this.homeModelGroup) {
            let activeRoomTag = "roomwall_1"; // Manor Entrance Hall
            if (focusX < -19.55) {
                activeRoomTag = "roomwall_0"; // West Living Room
            } else if (focusZ > 35.0) {
                activeRoomTag = "roomwall_4"; // Back Parlor
            }
            for (const m of this.homeModelGroup.userData.allMeshes || []) {
                const tag = m.userData.wmoTag || "";
                if (tag.startsWith("roomwall_")) {
                    m.visible = tag === activeRoomTag;
                }
            }
        }
    }

    _clampPointToRectList(x, z, rects) {
        let bestX = x;
        let bestZ = z;
        let bestDistSq = Infinity;
        for (const [minX, maxX, minZ, maxZ] of rects) {
            const cx = Math.max(minX, Math.min(maxX, x));
            const cz = Math.max(minZ, Math.min(maxZ, z));
            const dSq = (x - cx) ** 2 + (z - cz) ** 2;
            if (dSq < bestDistSq) {
                bestDistSq = dSq;
                bestX = cx;
                bestZ = cz;
            }
        }
        return [bestX, bestZ];
    }

    _clampHeroPosition(x, z, fromClick = false) {
        let nx = Math.max(-72.0, Math.min(72.0, x));
        let nz = Math.max(-68.0, Math.min(68.0, z));

        const innRects = [
            [-17.2, -13.5, -9.7, -7.8],   // Front Porch Open Doorway
            [-20.8, -13.6, -19.9, -9.5],  // Entrance Foyer
            [-31.3, -7.8, -44.5, -16.0]   // Main Tavern Common Room
        ];
        const homeRects = [
            [-15.1, -12.9, 22.6, 24.3],   // North Front Open Doorway
            [-20.4, -9.1, 24.0, 44.4],    // Entrance & Back Parlor
            [-29.9, -19.6, 24.6, 34.9]    // West Living Room
        ];

        // 1. Hollow Walk-In Collision for Authentic Goldshire Lion's Pride Inn
        const inInnOuterBox = nx > -36.8 && nx < -4.4 && nz > -67.8 && nz < -8.2;
        const wasInsideInn = this._isInsideInnWalkable(this.heroPos.x, this.heroPos.z) && this.heroPos.z < -8.4;
        if (wasInsideInn && !this._isInsideInnWalkable(nx, nz)) {
            // Keep inside walkable Inn rooms unless exiting south through the front porch!
            if (!(nx >= -17.3 && nx <= -13.4 && nz >= -8.4)) {
                [nx, nz] = this._clampPointToRectList(nx, nz, innRects);
            }
        } else if (!wasInsideInn && inInnOuterBox && !this._isInsideInnWalkable(nx, nz)) {
            if (fromClick) {
                // Clicking anywhere on Lion's Pride Inn from outside walks cleanly into the Tavern Common Room!
                nx = -22.5;
                nz = -21.0;
            } else {
                // Slide along solid exterior walls of Lion's Pride Inn
                if (this.heroPos.z >= -8.3) nz = -8.18;
                else if (this.heroPos.x >= -4.5) nx = -4.35;
                else nx = -36.85;
            }
        }

        // 2. Hollow Walk-In Collision for Authentic South-Bank Two-Story Manor Home ("我的家")
        const inHomeOuterBox = nx > -35.0 && nx < -8.0 && nz > 23.0 && nz < 49.5;
        const wasInsideHome = this._isInsideHomeWalkable(this.heroPos.x, this.heroPos.z) && this.heroPos.z > 23.2;
        if (wasInsideHome && !this._isInsideHomeWalkable(nx, nz)) {
            if (!(nx >= -15.2 && nx <= -12.8 && nz <= 23.2)) {
                [nx, nz] = this._clampPointToRectList(nx, nz, homeRects);
            }
        } else if (!wasInsideHome && inHomeOuterBox && !this._isInsideHomeWalkable(nx, nz)) {
            if (fromClick) {
                nx = -14.2;
                nz = 28.5;
            } else {
                if (this.heroPos.z <= 23.1) nz = 22.95;
                else if (this.heroPos.x >= -8.1) nx = -7.95;
                else nx = -35.05;
            }
        }

        // 3. Crystalbrook River Channel Guard (Cross over the Wide Elwynn Stone Bridge at x in [-0.2, 4.2])
        const riverZ = getCrystalbrookCenterZ(nx);
        if (Math.abs(nz - riverZ) < 2.25) {
            if (fromClick || Math.abs(nx - 2.0) <= 2.25 || Math.abs(this.heroPos.z - getCrystalbrookCenterZ(this.heroPos.x)) < 2.35) {
                nx = Math.max(-0.15, Math.min(4.15, nx));
            } else {
                nz = this.heroPos.z >= riverZ ? riverZ + 2.28 : riverZ - 2.28;
            }
        }

        // 4. Slide smoothly around Crossroads Stone Wishing Well (1.2, -3.4)
        const dxWell = nx - 1.2;
        const dzWell = nz + 3.4;
        const dWell = Math.hypot(dxWell, dzWell);
        if (dWell < 1.25 && dWell > 0.001) {
            nx = 1.2 + (dxWell / dWell) * 1.25;
            nz = -3.4 + (dzWell / dWell) * 1.25;
        }

        const ny = this._getWalkSurfaceElevation(nx, nz);
        return new THREE.Vector3(nx, ny, nz);
    }

    /* ================= Controls, Raycasting & Unified Multi-Zone Waypoint Pathfinding ================= */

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
                if (this.isHeroLyingOnChair) this.standUpFromChair();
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
        if (this.isHeroLyingOnChair) this.standUpFromChair();
        if (this.heroJumpY > 0.08) return false;
        this.heroJumpY = Math.max(0.015, this.heroJumpY);
        this.heroJumpVel = this.isHeroMountedOnTiger ? 8.6 : 7.6;
        this._jumpJustTriggered = true;
        if (this.clickRing) {
            this.clickRing.position.set(this.heroPos.x, this.heroPos.y + 0.05, this.heroPos.z);
            this._clickRingAge = 0;
        }
        return true;
    }

    handleKeyStep(dx, dz) {
        if (this.isHeroLyingOnChair) this.standUpFromChair();
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        const speed = this.isHeroMountedOnTiger ? 0.62 : 0.42;
        const next = this._clampHeroPosition(this.heroPos.x + dx * speed, this.heroPos.z + dz * speed, false);
        if (Math.hypot(next.x - this.heroPos.x, next.z - this.heroPos.z) > 0.001) {
            this.heroFacingYaw = Math.atan2(next.x - this.heroPos.x, next.z - this.heroPos.z);
            this.heroPos.copy(next);
            this._manualWalkPulse = 0.25;
            this._checkProximityTriggers();
        }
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
                this.cameraYaw = startYaw - dx * 0.0058;
                this.cameraPitch = Math.max(0.08, Math.min(1.12, startPitch + dy * 0.0035));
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
            this.cameraDist = Math.max(3.4, Math.min(28.0, this.cameraDist + ev.deltaY * 0.0078));
        }, { passive: false });

        window.addEventListener("resize", () => this.resize());
        if (typeof ResizeObserver !== "undefined" && this.container) {
            this._resizeObserver = new ResizeObserver(() => this.resize());
            this._resizeObserver.observe(this.container);
        }
    }

    _handleCanvasClick(ev) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointerNdc.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this.pointerNdc.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

        this.raycaster.setFromCamera(this.pointerNdc, this.camera);
        const hits = this.raycaster.intersectObjects(this.yardGroup.children, true);

        for (const h of hits) {
            let obj = h.object;
            while (obj) {
                if (!obj.visible) break;
                if (obj.userData?.isTigerMount) {
                    this.walkToAndMountTiger();
                    return;
                }
                if (obj.userData?.isKidScarecrow) {
                    this.walkHeroToPoint(this._makeGroundedVec(-13.8, 22.2), () => {
                        this._scarecrowWaveTimer = 1.6;
                    });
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
                obj = obj.parent;
            }
        }

        // Ground / Floor click-to-walk across unified open world + walk-in WMO interiors!
        for (const h of hits) {
            if (!h.object.visible) continue;
            if (h.face && h.face.normal) {
                const pt = h.point;
                if (this.isHeroLyingOnChair) this.standUpFromChair();
                const clamped = this._clampHeroPosition(pt.x, pt.z, true);
                this.clickRing.position.set(clamped.x, clamped.y + 0.05, clamped.z);
                this._clickRingAge = 0;
                this.walkHeroToPoint(clamped, () => this._checkProximityTriggers());
                return;
            }
        }
    }

    _makeGroundedVec(x, z) {
        return new THREE.Vector3(x, this._getWalkSurfaceElevation(x, z), z);
    }

    walkHeroToPoint(targetVec3, onArrive = null) {
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        const finalTarget = this._clampHeroPosition(targetVec3.x, targetVec3.z, true);
        const queue = [];

        const startZone = this._detectBuildingZone(this.heroPos.x, this.heroPos.z);
        const endZone = this._detectBuildingZone(finalTarget.x, finalTarget.z);

        // 1. Route cleanly out of Lion's Pride Inn or My Home if leaving building
        if (startZone === "inn" && endZone !== "inn") {
            if (this.heroPos.x < -20.5) queue.push(this._makeGroundedVec(-20.5, -17.9));
            queue.push(this._makeGroundedVec(-15.38, -17.9), this._makeGroundedVec(-15.38, -7.8));
        } else if (startZone === "home" && endZone !== "home") {
            if (this.heroPos.x < -19.8) queue.push(this._makeGroundedVec(-18.5, 29.5));
            queue.push(this._makeGroundedVec(-14.0, 26.2), this._makeGroundedVec(-14.0, 22.0));
        }

        // 2. Route across the Elwynn Wide Stone Bridge (x = 2.0, z = 4.6 <-> 18.8) if crossing Crystalbrook River
        const curPos = queue.length > 0 ? queue[queue.length - 1] : this.heroPos;
        const entryOutside = endZone === "inn"
            ? new THREE.Vector3(-15.38, 0, -7.8)
            : (endZone === "home" ? new THREE.Vector3(-14.0, 0, 22.0) : finalTarget);

        const curNorth = curPos.z < 11.7;
        const destNorth = entryOutside.z < 11.7;
        if (curNorth && !destNorth) {
            queue.push(this._makeGroundedVec(2.0, 4.8), this._makeGroundedVec(2.0, 18.6));
        } else if (!curNorth && destNorth) {
            queue.push(this._makeGroundedVec(2.0, 18.6), this._makeGroundedVec(2.0, 4.8));
        }

        // 3. Route cleanly through open front doorway into Lion's Pride Inn or My Home
        if (endZone === "inn" && startZone !== "inn") {
            queue.push(this._makeGroundedVec(-15.38, -7.8), this._makeGroundedVec(-15.38, -17.9));
            if (finalTarget.x < -20.5) queue.push(this._makeGroundedVec(-20.8, -17.9));
        } else if (endZone === "inn" && startZone === "inn") {
            // Navigating between foyer and commonroom inside Inn
            if (this.heroPos.x > -20.0 && finalTarget.x < -20.8) {
                queue.push(this._makeGroundedVec(-15.38, -17.9), this._makeGroundedVec(-20.8, -17.9));
            } else if (this.heroPos.x < -20.8 && finalTarget.x > -20.0) {
                queue.push(this._makeGroundedVec(-20.8, -17.9), this._makeGroundedVec(-15.38, -17.9));
            }
        } else if (endZone === "home" && startZone !== "home") {
            queue.push(this._makeGroundedVec(-14.0, 22.0), this._makeGroundedVec(-14.0, 26.2));
            if (finalTarget.x < -19.8) queue.push(this._makeGroundedVec(-18.5, 29.5));
        } else if (endZone === "home" && startZone === "home") {
            if ((this.heroPos.x > -19.5 && finalTarget.x < -20.0) || (this.heroPos.x < -20.0 && finalTarget.x > -19.5)) {
                queue.push(this._makeGroundedVec(-19.5, 29.5));
            }
        }

        queue.push(finalTarget);
        this.heroWaypointQueue = queue;
        this.heroTarget = this.heroWaypointQueue.shift() || null;
        this.heroArriveCallback = onArrive;
    }

    walkAcrossBridgeToggle() {
        if (this.heroPos.z < 11.7) {
            this.walkHeroToPoint(this._makeGroundedVec(2.0, 19.5));
        } else {
            this.walkHeroToPoint(this._makeGroundedVec(2.0, 3.8));
        }
    }

    walkToSouthBankHomeDoorAndEnter() {
        this.walkHeroToPoint(new THREE.Vector3(-14.2, 0.74, 28.2));
    }

    walkToAndMountTiger() {
        if (!this.ownsTigerMount) return;
        if (this.isHeroMountedOnTiger) {
            this.setTigerMountState({ owned: true, mounted: false });
            this.onToggleTigerMount?.(false);
            return;
        }
        this.walkHeroToPoint(this._makeGroundedVec(10.3, 22.2), () => {
            this.setTigerMountState({ owned: true, mounted: true });
            this.onToggleTigerMount?.(true);
        });
    }

    setTigerMountState({ owned = false, mounted = false } = {}) {
        this.ownsTigerMount = Boolean(owned);
        const canMountNow = this.ownsTigerMount && Boolean(mounted) && this.activeBuildingZone === "yard";
        this.isHeroMountedOnTiger = canMountNow;
        if (this.riderTigerMount) {
            this.riderTigerMount.visible = canMountNow;
        }
        if (this.yardTigerProp) {
            this.yardTigerProp.visible = this.ownsTigerMount && !canMountNow;
        }
    }

    walkToAndInteractNpc(npcId) {
        const entry = this.npcEntries.get(npcId);
        if (!entry) return;
        const finish = () => {
            this.heroFacingYaw = Math.atan2(
                entry.group.position.x - this.heroPos.x,
                entry.group.position.z - this.heroPos.z
            );
            this.onSelectNpc?.(npcId);
        };
        const dist = Math.hypot(this.heroPos.x - entry.approachPos.x, this.heroPos.z - entry.approachPos.z);
        if (dist <= 0.95) {
            finish();
        } else {
            this.walkHeroToPoint(entry.approachPos, finish);
        }
    }

    walkToAndInteractHomeProp(action) {
        const item = this.homeInteractables.get(action);
        if (!item) return;

        if (action === "chair" && this.isHeroLyingOnChair) {
            this.standUpFromChair();
            this.onHomeAction?.("chair", { isLying: false });
            return;
        }
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }

        const finish = () => {
            this.heroFacingYaw = Math.atan2(
                item.group.position.x - this.heroPos.x,
                item.group.position.z - this.heroPos.z
            );
            if (action === "chair") {
                this.setChairLyingState(true);
                this.onHomeAction?.("chair", { isLying: true });
            } else {
                this.onHomeAction?.(action);
            }
        };

        const dist = Math.hypot(this.heroPos.x - item.approachPos.x, this.heroPos.z - item.approachPos.z);
        if (dist <= 0.85) {
            finish();
        } else {
            this.walkHeroToPoint(item.approachPos, finish);
        }
    }

    setChairLyingState(isLying) {
        this.isHeroLyingOnChair = Boolean(isLying);
        if (this.isHeroLyingOnChair) {
            this.heroTarget = null;
            this.heroWaypointQueue = [];
            this.heroArriveCallback = null;
            this.clearMoveKeys();
        } else if (this.heroCat) {
            this.heroCat.rotation.set(0, 0.35, 0);
            this.heroPos.set(-12.2, 0.74, 29.8);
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
        this._catPetAnimTimer = isRare ? 1.85 : 1.0;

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

        if (this.homePropsGroup && this.homeCatGroup) {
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
                    this.homeCatGroup.position.y + 0.85 + Math.random() * 0.25,
                    this.homeCatGroup.position.z + (Math.random() - 0.5) * 0.45
                );
                this.homePropsGroup.add(orb);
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
        if (this._npcTriggerCooldown <= 0) {
            for (const entry of this.npcEntries.values()) {
                const flatDist = Math.hypot(
                    this.heroPos.x - entry.approachPos.x,
                    this.heroPos.z - entry.approachPos.z
                );
                if (flatDist < 0.70) {
                    this._npcTriggerCooldown = 1.8;
                    this.clearMoveKeys();
                    this.onSelectNpc?.(entry.id);
                    break;
                }
            }
        }
    }

    /**
     * Unified Open-World Navigation (No separate black-room scene reload! Buildings stay open in the single 3D world!)
     */
    setScene(sceneName, { spawnAtDoor = false, spawnFromBridge = false, walkSmooth = false } = {}) {
        this.standUpFromChair();
        this.clearMoveKeys();
        this.heroJumpY = 0;
        this.heroJumpVel = 0;

        let dest;
        let facing = 0.0;
        if (sceneName === "cabin") {
            dest = new THREE.Vector3(-23.8, 0.44, -23.2);
            facing = -2.35;
        } else if (sceneName === "home") {
            dest = new THREE.Vector3(-14.2, 0.74, 28.8);
            facing = 0.0;
        } else if (spawnFromBridge) {
            dest = this._makeGroundedVec(-14.0, 21.6);
            facing = 0.35;
        } else if (spawnAtDoor) {
            dest = this._makeGroundedVec(-15.38, -7.6);
            facing = 0.35;
        } else {
            dest = this._makeGroundedVec(-2.4, -5.2);
            facing = 0.28;
        }

        if (walkSmooth && Math.hypot(dest.x - this.heroPos.x, dest.z - this.heroPos.z) < 26.0) {
            this.walkHeroToPoint(dest);
            return "walking";
        }

        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.heroPos.copy(dest);
        this.heroFacingYaw = facing;
        if (this.heroCat) {
            this.heroCat.position.copy(this.heroPos);
            this.heroCat.rotation.set(0, this.heroFacingYaw, 0);
        }

        const nextZone = this._detectBuildingZone(this.heroPos.x, this.heroPos.z);
        this.currentSceneName = nextZone === "inn" ? "cabin" : (nextZone === "home" ? "home" : "yard");
        if (nextZone !== this.activeBuildingZone) {
            this.activeBuildingZone = nextZone;
            if (nextZone !== "yard" && this.isHeroMountedOnTiger) {
                this.setTigerMountState({ owned: this.ownsTigerMount, mounted: false });
            }
            this._applyZoneCutaway(nextZone);
            this.onZoneChange?.(nextZone);
        } else {
            this._applyZoneCutaway(nextZone);
        }
    }

    setProtagonistRole(roleName) {
        const nextRole = roleName === "mentor" ? "mentor" : "hero";
        const changed = this.activeProtagonistRole !== nextRole;
        this.activeProtagonistRole = nextRole;
        if (this.elfHeroModel && this.cloudMentorModel) {
            const isMentor = nextRole === "mentor";
            this.elfHeroModel.visible = !isMentor;
            this.cloudMentorModel.visible = isMentor;
            if (changed && this.clickRing) {
                this.clickRing.position.set(this.heroPos.x, this.heroPos.y + 0.05, this.heroPos.z);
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
            this.yardTigerProp.visible = this.ownsTigerMount && !this.isHeroMountedOnTiger;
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
            { dist: 9.2, pitch: 0.24, shortLabel: "视角: 标准", desc: "已切换至【标准清晰视角】" },
            { dist: 4.0, pitch: 0.14, shortLabel: "视角: 特写", desc: "已拉近至【魔兽原版人物超清特写】：可近距离观赏魔兽原版建模与装备纹理！" },
            { dist: 16.5, pitch: 0.32, shortLabel: "视角: 全景", desc: "已拉远至【全景视野】：饱览闪金镇狮王之傲酒馆、连绵起伏山丘与石桥溪谷！" }
        ];
        this._zoomPresetIdx = ((this._zoomPresetIdx || 0) + 1) % presets.length;
        const p = presets[this._zoomPresetIdx];
        this.cameraDist = p.dist;
        this.cameraPitch = p.pitch;
        return p;
    }

    _detectFootstepSurface(x, z) {
        if (this._detectBuildingZone(x, z) !== "yard") {
            return "wood";
        }
        if ((z > 4.6 && z < 18.8 && Math.abs(x - 2.0) <= 2.4) || Math.hypot(x - 1.2, z + 3.4) <= 4.1) {
            return "stone";
        }
        for (let i = 0; i < this._roadSamplePoints.length; i += 2) {
            const s = this._roadSamplePoints[i];
            const dx = x - s.pt.x;
            const dz = z - s.pt.z;
            if (dx * dx + dz * dz <= (s.halfW + 0.2) ** 2) {
                return "dirt";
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

    /* ================= Main 60fps Game Loop ================= */

    _animate() {
        if (!this.webglReady) return;
        if (this.isSoftwareWebGL) {
            setTimeout(() => requestAnimationFrame(() => this._animate()), 65);
        } else {
            requestAnimationFrame(() => this._animate());
        }

        const dt = Math.min(this.isSoftwareWebGL ? 0.35 : 0.12, this.clock.getDelta());
        const elapsed = this.clock.elapsedTime;

        if (this._npcTriggerCooldown > 0) {
            this._npcTriggerCooldown = Math.max(0, this._npcTriggerCooldown - dt);
        }

        this._updateProtagonistMovementAndDeform(dt, elapsed);
        this._updateNpcsAndEnvironment(dt, elapsed);
        this._updateCameraAndZones(dt);

        this.renderer.render(this.scene, this.camera);
        this._projectFloatingLabels();
    }

    _updateProtagonistMovementAndDeform(dt, elapsed) {
        if (!this.heroCat) return;

        // Smooth Q/E 360° Keyboard Orbit Rotation
        const rotInput = (this.pressedMoveKeys.has("q") ? 1 : 0) - (this.pressedMoveKeys.has("e") ? 1 : 0);
        if (rotInput !== 0) {
            this.cameraYaw += rotInput * 2.15 * dt;
        }

        const isMentor = this.activeProtagonistRole === "mentor";
        const activeHumanMesh = isMentor ? this.cloudMentorMesh : this.elfHeroMesh;
        const activeHumanModel = isMentor ? this.cloudMentorModel : this.elfHeroModel;

        if (this.heroBackStaff?.userData?.updateStaffGlow) {
            this.heroBackStaff.userData.updateStaffGlow(elapsed, !isMentor);
        }
        if (this.mentorBackStaff?.userData?.updateStaffGlow) {
            this.mentorBackStaff.userData.updateStaffGlow(elapsed, isMentor);
        }

        // Lying on Lounge Chair inside My Home
        if (this.isHeroLyingOnChair) {
            const breath = Math.sin(elapsed * 1.85) * 0.015;
            this.heroCat.position.set(-10.8, 0.74 + 0.56 + breath, 30.2);
            this.heroCat.rotation.set(-1.32, -0.45, 0);
            if (activeHumanModel) activeHumanModel.position.set(0, 0, 0);
            if (activeHumanMesh) {
                animateWowHumanoidDeform(activeHumanMesh, { isRunning: false, moveSpeed: 0, isAirborne: false, isMounted: false, dt });
            }
            return;
        }

        this.heroCat.rotation.x = 0;

        // Continuous Camera-Relative WASD Movement
        const fwdInput = (this.pressedMoveKeys.has("w") ? 1 : 0) - (this.pressedMoveKeys.has("s") ? 1 : 0);
        const rightInput = (this.pressedMoveKeys.has("d") ? 1 : 0) - (this.pressedMoveKeys.has("a") ? 1 : 0);

        let targetVx = 0;
        let targetVz = 0;
        if (fwdInput !== 0 || rightInput !== 0) {
            const sinY = Math.sin(this.cameraYaw);
            const cosY = Math.cos(this.cameraYaw);
            let dirX = -sinY * fwdInput + cosY * rightInput;
            let dirZ = -cosY * fwdInput - sinY * rightInput;
            const len = Math.hypot(dirX, dirZ) || 1;
            dirX /= len;
            dirZ /= len;
            const maxSpeed = this.isHeroMountedOnTiger ? 14.5 : 8.6;
            targetVx = dirX * maxSpeed;
            targetVz = dirZ * maxSpeed;
        }

        const velBlend = 1 - Math.exp(-22 * dt);
        this.keyVelX += (targetVx - this.keyVelX) * velBlend;
        this.keyVelZ += (targetVz - this.keyVelZ) * velBlend;
        const keySpeed = Math.hypot(this.keyVelX, this.keyVelZ);

        let isRunning = false;
        let actualMoveSpeed = 0;

        if (keySpeed > 0.14) {
            isRunning = true;
            actualMoveSpeed = keySpeed;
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
                this._checkProximityTriggers();
            } else if (Math.hypot(movedX, movedZ) > 0.001) {
                this.heroFacingYaw = Math.atan2(movedX, movedZ);
            }
        } else {
            this.keyVelX = 0;
            this.keyVelZ = 0;

            if (this.heroTarget) {
                const dx = this.heroTarget.x - this.heroPos.x;
                const dz = this.heroTarget.z - this.heroPos.z;
                const dist = Math.hypot(dx, dz);
                if (dist < 0.14) {
                    this.heroPos.x = this.heroTarget.x;
                    this.heroPos.z = this.heroTarget.z;
                    this.heroPos.y = this._getWalkSurfaceElevation(this.heroPos.x, this.heroPos.z);
                    if (this.heroWaypointQueue && this.heroWaypointQueue.length > 0) {
                        this.heroTarget = this.heroWaypointQueue.shift();
                    } else {
                        this.heroTarget = null;
                        const cb = this.heroArriveCallback;
                        this.heroArriveCallback = null;
                        cb?.();
                    }
                } else {
                    isRunning = true;
                    const moveSpeed = this.isHeroMountedOnTiger ? 15.2 : 9.6;
                    actualMoveSpeed = moveSpeed;
                    const step = Math.min(dist, moveSpeed * dt);
                    const ux = dx / dist;
                    const uz = dz / dist;
                    this.heroPos.x += ux * step;
                    this.heroPos.z += uz * step;
                    this.heroPos.y = this._getWalkSurfaceElevation(this.heroPos.x, this.heroPos.z);
                    this.heroFacingYaw = Math.atan2(ux, uz);
                }
            } else if (this._manualWalkPulse > 0) {
                isRunning = true;
                actualMoveSpeed = this.isHeroMountedOnTiger ? 12.0 : 7.5;
                this._manualWalkPulse -= dt;
            }
        }

        // Authentic World of Warcraft Spacebar Jump Physics (~0.79s hang time matching JumpStart -> Jump -> JumpEnd!)
        const jumpTriggered = Boolean(this._jumpJustTriggered);
        this._jumpJustTriggered = false;
        if (this.heroJumpY > 0 || this.heroJumpVel !== 0) {
            this.heroJumpY += this.heroJumpVel * dt;
            this.heroJumpVel -= 19.2 * dt;
            if (this.heroJumpY <= 0) {
                this.heroJumpY = 0;
                this.heroJumpVel = 0;
            }
        }
        const isAirborne = this.heroJumpY > 0.035 || jumpTriggered;
        if (this._wasAirborne && !isAirborne) {
            this.onFootstep?.({
                surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                isMounted: Boolean(this.isHeroMountedOnTiger)
            });
        }
        this._wasAirborne = isAirborne;

        this.heroCat.position.set(this.heroPos.x, this.heroPos.y + this.heroJumpY, this.heroPos.z);

        let angleDiff = this.heroFacingYaw - this.heroCat.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.heroCat.rotation.y += angleDiff * Math.min(1, dt * 16);
        // Subtle WoW athletic turn-banking during high-speed runs
        const targetBankZ = isRunning ? Math.max(-0.048, Math.min(0.048, -angleDiff * 0.085)) : 0;
        this.heroCat.rotation.z += (targetBankZ - this.heroCat.rotation.z) * Math.min(1, dt * 12);

        // Sync Authentic WoW Footsteps & GPU M2 Skeletal Bone Animations
        if (this.isHeroMountedOnTiger && this.riderTigerMount.visible) {
            if (isRunning && !isAirborne) {
                this._tigerWalkCycle += dt * (actualMoveSpeed * 1.12);
                const tigerStepIdx = Math.floor(this._tigerWalkCycle / Math.PI);
                if (tigerStepIdx !== this._lastTigerStrideIdx) {
                    this._lastTigerStrideIdx = tigerStepIdx;
                    this.onFootstep?.({
                        surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                        isMounted: true
                    });
                }
            }
            if (this.riderTigerMesh) {
                animateWowQuadrupedDeform(this.riderTigerMesh, {
                    isRunning,
                    moveSpeed: actualMoveSpeed,
                    isAirborne,
                    jumpTriggered,
                    dt
                });
            }
            if (activeHumanMesh) {
                animateWowHumanoidDeform(activeHumanMesh, {
                    isRunning,
                    moveSpeed: actualMoveSpeed,
                    isAirborne,
                    isMounted: true,
                    jumpTriggered,
                    dt
                });
            }
            // Lock rider pelvis origin (0,0,0 in WoW animId=91 Mount) directly to Frostsaber's live saddle bone (attId=0)!
            if (activeHumanModel && this.riderTigerMesh?.userData?.attachments?.mountSeat) {
                this.heroCat.updateMatrixWorld(true);
                const seatWorld = new THREE.Vector3();
                this.riderTigerMesh.userData.attachments.mountSeat.getWorldPosition(seatWorld);
                this.heroCat.worldToLocal(seatWorld);
                activeHumanModel.position.copy(seatWorld);
            } else if (activeHumanModel) {
                activeHumanModel.position.set(0, 1.32, -0.44);
            }
        } else {
            if (activeHumanModel) {
                activeHumanModel.position.set(0, 0, 0);
            }
            if (isRunning && !isAirborne) {
                const cadence = Math.max(8.5, actualMoveSpeed * 1.55);
                this._walkCycle += dt * cadence;
                const strideIdx = Math.floor(this._walkCycle / Math.PI);
                if (strideIdx !== this._lastStrideHalfIdx) {
                    this._lastStrideHalfIdx = strideIdx;
                    this.onFootstep?.({
                        surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                        isMounted: false
                    });
                }
            }
            if (activeHumanMesh) {
                animateWowHumanoidDeform(activeHumanMesh, {
                    isRunning,
                    moveSpeed: actualMoveSpeed,
                    isAirborne,
                    isMounted: false,
                    jumpTriggered,
                    dt
                });
            }
        }
    }

    _updateNpcsAndEnvironment(dt, elapsed) {
        for (const entry of this.npcEntries.values()) {
            const baseMarkerY = entry.id === "quartermaster" ? 1.92 : 2.45;
            entry.marker.rotation.y = elapsed * 1.9;
            entry.marker.position.y = baseMarkerY + Math.sin(elapsed * 3.1) * 0.08;
        }

        if (this.waterMesh) {
            this.waterMesh.position.y = Math.sin(elapsed * 2.1) * 0.018;
        }
        if (this.waterTex) {
            this.waterTex.offset.x = (elapsed * 0.045) % 1;
        }
        for (const f of this.koiFish) {
            const t = elapsed * f.speed + f.phase;
            const nx = f.centerX + Math.sin(t) * f.radiusX;
            const nz = getCrystalbrookCenterZ(nx) + Math.cos(t * 0.82) * 0.65;
            f.group.position.x = nx;
            f.group.position.z = nz;
            f.group.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 0.82)) - Math.PI / 2;
        }
        for (const bf of this.butterflies) {
            const t = elapsed * bf.speed + bf.phase;
            bf.group.position.x = bf.cx + Math.cos(t) * bf.radius;
            bf.group.position.z = bf.cz + Math.sin(t * 1.15) * bf.radius;
            bf.group.position.y = bf.baseY + Math.sin(elapsed * 3.4 + bf.phase) * 0.22;
            bf.group.rotation.y = -t;
            const flap = Math.sin(elapsed * 18 + bf.phase) * 0.85;
            bf.wL.rotation.y = flap;
            bf.wR.rotation.y = -flap;
        }
        for (const fl of this.fireFlames) {
            const s = 0.84 + Math.sin(elapsed * 14 + fl.phase) * 0.24;
            fl.mesh.scale.set(1, s, 1);
        }
        if (this.innHearthLight) {
            this.innHearthLight.intensity = 2.9 + Math.sin(elapsed * 11) * 0.45;
        }
        for (const sp of this.smokePuffs) {
            const cycle = (elapsed * 0.28 + sp.offset) % 1;
            sp.mesh.position.y = 18.5 + cycle * 3.2;
            sp.mesh.position.x = -31.8 + Math.sin(cycle * 5) * 0.35;
            const s = 0.7 + cycle * 1.3;
            sp.mesh.scale.set(s, s, s);
            sp.mesh.material.opacity = (1 - cycle) * 0.48;
        }

        if (this.homeFloorRuneRing) {
            this.homeFloorRuneRing.rotation.y = elapsed * 0.28;
        }
        if (this.homeCrystalMesh) {
            this.homeCrystalMesh.rotation.y = elapsed * 0.85;
            this.homeCrystalMesh.position.y = Math.sin(elapsed * 2.1) * 0.07;
        }
        if (this.kidScarecrowPivot) {
            if (this._scarecrowWaveTimer > 0) {
                this._scarecrowWaveTimer -= dt;
                this.kidScarecrowPivot.position.y = 0.24 + Math.abs(Math.sin(elapsed * 14)) * 0.16;
                this.kidScarecrowPivot.rotation.z = Math.sin(elapsed * 16) * 0.16;
            } else {
                this.kidScarecrowPivot.position.y = 0.24;
                this.kidScarecrowPivot.rotation.z = Math.sin(elapsed * 2.0) * 0.055;
            }
        }
        if (this.parkedTigerMesh && this.yardTigerProp?.visible) {
            animateWowQuadrupedDeform(this.parkedTigerMesh, { isRunning: false, isAirborne: false, dt });
        }
        if (this.homeCatMesh) {
            const catJumping = this._catPetAnimTimer > 0;
            animateWowQuadrupedDeform(this.homeCatMesh, { isRunning: false, isAirborne: catJumping, dt });
            if (catJumping) {
                this._catPetAnimTimer -= dt;
                const boost = this._catPetIsRare ? 0.24 : 0.12;
                this.homeCatMesh.position.y = 0.03 + Math.abs(Math.sin(elapsed * 16)) * boost;
                this.homeCatMesh.rotation.y = Math.sin(elapsed * 12) * 0.28;
            } else {
                this.homeCatMesh.position.y = 0.03;
                this.homeCatMesh.rotation.y *= 0.9;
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
        if (this._clickRingAge < 1.0 && this.clickRing) {
            this._clickRingAge += dt * 2.2;
            const sc = 0.6 + this._clickRingAge * 1.65;
            this.clickRing.scale.set(sc, sc, 1);
            this.clickRing.material.opacity = Math.max(0, 0.85 * (1 - this._clickRingAge));
        }
    }

    _updateCameraAndZones(dt) {
        const focusX = this.isHeroLyingOnChair ? -10.8 : this.heroPos.x;
        const focusZ = this.isHeroLyingOnChair ? 30.2 : this.heroPos.z;
        const baseY = this.isHeroLyingOnChair ? 1.25 : this.heroPos.y;
        const focusY = baseY + 1.24 + this.heroJumpY * 0.35;

        // Detect live spatial zone ("yard" | "inn" | "home") -> auto-switch cutaway & tavern/nature music!
        const zone = this._detectBuildingZone(focusX, focusZ);
        if (zone !== this.activeBuildingZone) {
            this.activeBuildingZone = zone;
            this.currentSceneName = zone === "inn" ? "cabin" : (zone === "home" ? "home" : "yard");
            if (zone !== "yard" && this.isHeroMountedOnTiger) {
                this.setTigerMountState({ owned: this.ownsTigerMount, mounted: false });
                this.onToggleTigerMount?.(false);
            }
            this._applyZoneCutaway(zone);
            this.onZoneChange?.(zone);
        }

        const aspect = this.camera.aspect || 1.5;
        const portraitBoost = aspect < 1.15 ? (1.15 - aspect) * 6.0 : 0;
        const effDist = this.cameraDist + portraitBoost;

        const sinY = Math.sin(this.cameraYaw);
        const cosY = Math.cos(this.cameraYaw);
        const horizDist = Math.cos(this.cameraPitch) * effDist;
        const camX = focusX + sinY * horizDist;
        const camZ = focusZ + cosY * horizDist;
        // Prevent low-pitch camera from dipping below rolling hills outdoors!
        const groundAtCam = zone === "yard" ? (getElwynnTerrainHeight(camX, camZ) + 0.65) : (baseY + 0.65);
        const camY = Math.max(groundAtCam, focusY + Math.sin(this.cameraPitch) * effDist);

        this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 12.0));
        this.camera.lookAt(focusX, focusY, focusZ);
        this._updateDynamicWallCutaway(zone, focusX, focusY, focusZ);

        if (this.heroKeyLight) {
            this.heroKeyLight.position.set(focusX + sinY * 2.4 + 0.8, focusY + 1.5, focusZ + cosY * 2.4);
        }
        if (this.sunLight) {
            if (!this.sunLight.target.parent) {
                this.scene.add(this.sunLight.target);
            }
            this.sunLight.position.set(focusX - 20, focusY + 30, focusZ + 20);
            this.sunLight.target.position.set(focusX, focusY - 1.2, focusZ);
            this.sunLight.target.updateMatrixWorld();
        }
    }

    _projectFloatingLabels() {
        if (!this.labelsLayer || !this.container) return;
        const W = this.container.clientWidth;
        const H = this.container.clientHeight;
        if (W <= 0 || H <= 0) return;

        // Keep legacy portal buttons permanently hidden in the unified walk-in open world
        if (this.portalBtnEl) this.portalBtnEl.style.display = "none";
        if (this.bridgePortalBtnEl) this.bridgePortalBtnEl.style.display = "none";
        if (this.homeDoorPortalBtnEl) this.homeDoorPortalBtnEl.style.display = "none";

        const camForward = new THREE.Vector3();
        this.camera.getWorldDirection(camForward);

        const project = (worldVec, el) => {
            const toPt = worldVec.clone().sub(this.camera.position);
            if (toPt.dot(camForward) <= 0.35) {
                el.style.display = "none";
                return;
            }
            const v = worldVec.clone().project(this.camera);
            if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.22 || Math.abs(v.y) > 1.22) {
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
            const hx = this.isHeroLyingOnChair ? -10.8 : this.heroPos.x;
            const hy = this.isHeroLyingOnChair ? 2.15 : (this.heroPos.y - 0.14 + this.heroJumpY);
            const hz = this.isHeroLyingOnChair ? 30.2 : this.heroPos.z;
            project(new THREE.Vector3(hx, hy, hz), this.heroLabelEl);
        }

        if (this.yardTigerLabelEl && this.yardTigerProp) {
            if (this.yardTigerProp.visible && Math.hypot(this.heroPos.x - 11.5, this.heroPos.z - 22.5) < 32) {
                project(new THREE.Vector3(11.5, this.yardTigerProp.position.y - 0.12, 23.1), this.yardTigerLabelEl);
            } else {
                this.yardTigerLabelEl.style.display = "none";
            }
        }

        if (this.scarecrowLabelEl && this.frontFarmGroup) {
            if (Math.hypot(this.heroPos.x + 15.3, this.heroPos.z - 18.8) < 28) {
                project(new THREE.Vector3(-15.3, 2.72, 18.8), this.scarecrowLabelEl);
            } else {
                this.scarecrowLabelEl.style.display = "none";
            }
        }

        for (const entry of this.npcEntries.values()) {
            // Marshal Dughan is inside Lion's Pride Inn: show label when inside Inn or near Inn front porch (< 18m)
            if (entry.id === "commander" && this.activeBuildingZone !== "inn") {
                const distInnDoor = Math.hypot(this.heroPos.x + 15.38, this.heroPos.z + 9.56);
                if (distInnDoor > 15.0) {
                    entry.labelWrap.style.display = "none";
                    continue;
                }
            }
            const p = entry.group.position;
            project(new THREE.Vector3(p.x, p.y - 0.14, p.z), entry.labelWrap);
        }

        const showHomeLabels = this.activeBuildingZone === "home" || Math.hypot(this.heroPos.x + 14.0, this.heroPos.z - 24.0) < 12.0;
        for (const item of this.homeInteractables.values()) {
            if (!showHomeLabels) {
                item.labelWrap.style.display = "none";
                continue;
            }
            project(item.labelWorldPos, item.labelWrap);
        }

        if (this.catSpeechEl) {
            if (showHomeLabels && !this.catSpeechEl.classList.contains("is-hidden")) {
                project(new THREE.Vector3(-15.6, 1.95, 28.4), this.catSpeechEl);
            } else {
                this.catSpeechEl.style.display = "none";
            }
        }
    }
}
