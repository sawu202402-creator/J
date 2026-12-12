/**
 * world3d.js - 《云端开悟》魔兽世界（World of Warcraft）原版全骨骼动画、双倍宏伟建筑、5倍可游泳大河与湿地海岸雪山无缝大世界引擎 (v6.0.0)
 *
 * 核心特性：
 * 1. 全建筑 2 倍宏伟扩建 + 100% 修复透明材质漏洞（严格遵循 MOMT.blend == 0 纯 RGB 不透明贴图渲染）：
 *    - 2x 闪金镇【狮王之傲旅店 (goldshireinn.wmo)】、2x 桥南【双层庄园·我的家 (humantwostory.wmo)】、2x 铁匠铺、2x 暴风城石砌哨塔
 * 2. 5 倍宽阔可游泳晶溪大河 (26m+ 宽) + 共面石木拱桥 + 东部湿地无尽之海海岸与远方皑皑雪山群峰：
 *    - 桥梁 3D 桥面、木板贴图与行走高度 100% 共面零落差；玩家可直接走下河滩或跳入江海畅游（实装魔兽原版 M2 swimIdle=41 / swim=42 蛙泳骨骼动作与水花涟漪）
 * 3. 魔兽经典角色阵容：
 *    - 主角：背负高亮度发光奥术法杖的奥术大法师（全骨骼呼吸/行走/冲刺/三段跳跃/游泳/骑乘）
 *    - 切换角色：还原魔兽世界【德鲁伊变身】翡翠星光螺旋风暴与符文飞叶特效
 *    - 旅店统帅：暴风城国王瓦里安建模，两侧对称站立两位女暴风城士兵护卫
 *    - 家园神兽：荆棘谷白虎之王【邦加拉什】（点击抚摸触发原版骨骼仰首虎啸动作与魔兽原版老虎咆哮音效）
 *    - 雕花大床：100% 沿床垫中轴线笔直平躺，头部枕于床头枕上零歪斜
 * 4. 仅点击 NPC 才开启任务面板（移除路过触碰自动弹窗）+ 右上角魔兽圆形小地图实时数据同步
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";
import {
    WowBinaryModelRegistry,
    WATER_SURFACE_Y,
    getElwynnTerrainHeight,
    getCrystalbrookCenterZ,
    getRiverHalfWidth,
    getWetlandsCoastlineX,
    buildRollingElwynnTerrainMesh,
    animateWowHumanoidDeform,
    animateWowQuadrupedDeform,
    attachGlowingMageBackStaff,
    getArcaneRadialGlowTexture
} from "/apps/wow-quest-log/wow_models.js?v=7.1.1";

const WOW_TEX_BASE = "/apps/wow-quest-log/assets/textures";
const WOW_ASSET_VER = "7.1.1";
const _texLoader = new THREE.TextureLoader();

// Exact 2x-Floor-Area (1.42x * 1.42x = 2.02x Area) + 1:1 Human-Height (Y = 1.0x) Canonical Goldshire Building Constants (4mhkv + r2arr)
// In Classic World of Warcraft Goldshire, Lion's Pride Inn stands on the EAST side of the Goldshire Crossroads (43.8, 65.8 -> INN_ROOT_X = +22.28)!
const INN_ROOT_X = 22.28;
const INN_ROOT_Z = -43.02;
const INN_SCALE = 1.42;
const INN_SCALE_Y = 1.0;
const INN_FLOOR_Y = 0.44;

const HOME_ROOT_X = -36.63;
const HOME_ROOT_Y = 0.88;
const HOME_ROOT_Z = 58.95;
const HOME_SCALE = 1.42;
const HOME_SCALE_Y = 1.0;
const HOME_FLOOR_Y = 0.38;

// Coplanar Bridge over 5x Wider River (river center z = 16.0, width 26m, deck ends flush at z = 0.58 and z = 31.42 at y = 0.36m!)
const BRIDGE_CENTER_X = 2.0;
const BRIDGE_CENTER_Z = 16.0;
const BRIDGE_HALF_SPAN_Z = 15.42;
const BRIDGE_HALF_WALK_X = 4.25;
const BRIDGE_SCALE_X = 1.15;
const BRIDGE_SCALE_Y = 1.10;
const BRIDGE_SCALE_Z = 1.18;
const BRIDGE_END_Y = 0.36;
const BRIDGE_ARCH_RISE = 0.775 * BRIDGE_SCALE_Y; // +0.8525m exact 3D mesh arch crown rise!

let _defaultTerrainAniso = 4;
function loadWowTex(filename, repeatX = 1, repeatY = 1) {
    const tex = _texLoader.load(`${WOW_TEX_BASE}/${filename}?v=${WOW_ASSET_VER}`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = _defaultTerrainAniso;
        t.needsUpdate = true;
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = _defaultTerrainAniso;
    return tex;
}

function makeWetlandsSkyDomeTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    // Neutral bright zenith-to-horizon luminance gradient so skyDome.material.color tints smoothly across Day, Sunset, Night & Weather!
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#4b7fd6");
    grad.addColorStop(0.36, "#7ab3ef");
    grad.addColorStop(0.68, "#b7dcf8");
    grad.addColorStop(0.88, "#e6f2fb");
    grad.addColorStop(1.0, "#f2f7f4");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = "rgba(255, 253, 246, 0.34)";
    for (let i = 0; i < 18; i++) {
        const cx = (i * 97) % 490 + 12;
        const cy = 66 + (i % 5) * 18;
        const rx = 30 + (i % 4) * 15;
        const ry = 9 + (i % 3) * 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeLunarCraterTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e6eef8";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle lunar maria (dark basaltic plains) & craters
    const maria = [
        [88, 96, 46, "rgba(138, 154, 182, 0.42)"],
        [156, 112, 38, "rgba(132, 148, 176, 0.38)"],
        [118, 158, 34, "rgba(146, 162, 188, 0.34)"],
        [62, 164, 24, "rgba(150, 164, 190, 0.30)"]
    ];
    for (const [mx, my, mr, col] of maria) {
        const g = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(230, 238, 248, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
    }
    for (let i = 0; i < 24; i++) {
        const cx = (i * 53 + 19) % 236 + 10;
        const cy = (i * 79 + 31) % 226 + 15;
        const cr = 4 + (i % 5) * 3;
        ctx.strokeStyle = "rgba(165, 180, 205, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeSoftSnowflakeTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.45, "rgba(235, 246, 255, 0.85)");
    g.addColorStop(1.0, "rgba(220, 238, 255, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeSoftCloudPuffTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const puffs = [[128, 128, 96], [84, 134, 68], [174, 132, 72], [116, 94, 64], [148, 154, 66]];
    for (const [px, py, pr] of puffs) {
        const g = ctx.createRadialGradient(px, py, 6, px, py, pr);
        g.addColorStop(0.0, "rgba(255, 255, 255, 0.62)");
        g.addColorStop(0.55, "rgba(241, 245, 249, 0.30)");
        g.addColorStop(1.0, "rgba(226, 232, 240, 0.0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * Exact User-Specified Weather Probability Distribution (msg_1797004486817_7ubai):
 *   - 30% 下雨 ("rain")   : [0.00, 0.30)
 *   - 10% 下雪 ("snow")   : [0.30, 0.40)
 *   -  1% 大雾 ("fog")    : [0.40, 0.41)
 *   - 10% 多云 ("cloudy") : [0.41, 0.51)
 *   - 49% 晴天 ("sunny")  : [0.51, 1.00] (其他时间为晴天)
 */
export const WEATHER_LABELS = {
    rain: "下雨",
    snow: "下雪",
    fog: "大雾",
    cloudy: "多云",
    sunny: "晴天"
};

export function pickWeatherByProbability(u = Math.random()) {
    const r = Math.max(0, Math.min(0.999999, Number(u)));
    if (r < 0.30) return "rain";
    if (r < 0.40) return "snow";
    if (r < 0.41) return "fog";
    if (r < 0.51) return "cloudy";
    return "sunny";
}

function buildRoyalCrown3D() {
    const crown = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xb45309,
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.88
    });
    const gemMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.075, 16, 1, true), goldMat);
    band.material.side = THREE.DoubleSide;
    crown.add(band);
    for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 5), goldMat);
        spike.position.set(Math.cos(ang) * 0.138, 0.072, Math.sin(ang) * 0.138);
        crown.add(spike);
        if (i % 2 === 0) {
            const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), gemMat);
            gem.position.set(Math.cos(ang) * 0.146, 0.015, Math.sin(ang) * 0.146);
            crown.add(gem);
        }
    }
    return crown;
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

    const exclGroup = new THREE.Group();
    const exclBar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.062, 0.56, 12), goldMat);
    exclBar.position.y = 0.26;
    const exclDot = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), goldMat);
    exclDot.position.y = -0.14;
    exclGroup.add(exclBar, exclDot);

    const qGroup = new THREE.Group();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.068, 10, 22, Math.PI * 1.45), goldMat);
    hook.rotation.z = -0.55;
    hook.position.y = 0.32;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.18, 10), goldMat);
    stem.position.y = 0.07;
    const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), goldMat);
    qDot.position.y = -0.14;
    qGroup.add(hook, stem, qDot);

    const silverGroup = qGroup.clone();
    silverGroup.traverse((c) => {
        if (c.isMesh) c.material = silverMat;
    });

    const giftGroup = new THREE.Group();
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), giftMat);
    star.position.y = 0.18;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 24), goldMat);
    halo.position.y = 0.18;
    giftGroup.add(star, halo);

    root.add(exclGroup, qGroup, silverGroup, giftGroup);

    let currentMode = "none";
    const setMode = (mode) => {
        currentMode = mode;
        exclGroup.visible = mode === "excl";
        qGroup.visible = mode === "turnin";
        silverGroup.visible = mode === "silver";
        giftGroup.visible = mode === "gift";
        root.visible = mode !== "none";
    };
    setMode("none");
    root.userData = { setMode, getMode: () => currentMode };
    return root;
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
        onSwimSplash,
        onShapeshift,
        onToggleTigerMount,
        onGatlingPeaFire,
        initialGatlingPeaPose,
        isNpcInteractLocked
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
        this.onSwimSplash = onSwimSplash;
        this.onShapeshift = onShapeshift;
        this.onToggleTigerMount = onToggleTigerMount;
        this.onGatlingPeaFire = onGatlingPeaFire;
        this.initialGatlingPeaPose = initialGatlingPeaPose || null;
        this.isNpcInteractLocked = isNpcInteractLocked;

        this.webglReady = false;
        this.isSoftwareWebGL = false;
        this.currentSceneName = "yard";
        this.activeBuildingZone = "yard"; // "yard" | "inn" | "home"

        this.clock = new THREE.Clock();
        // Step protagonist 1.7m behind default standing spot (0.8, -2.8) so the newly placed Gatling Pea at (0.8, -2.8) stands right in front of the player!
        this.heroPos = new THREE.Vector3(2.0, getElwynnTerrainHeight(2.0, -1.3), -1.3);
        this.heroFacingYaw = -2.48;
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;

        this.cameraYaw = 0.08;
        this.cameraPitch = 0.24;
        this.cameraDist = 11.4;
        this._zoomPresetIdx = 0;

        this.pressedMoveKeys = new Set();
        this.virtualJoyX = 0;
        this.virtualJoyY = 0;
        // Walk vs 2x Run Speed State (s95te: 跑的速度是走的2倍):
        // Base Walk = 5.2 m/s, Run = 10.4 m/s (exact 2.0x Walk speed!)
        this.isRunToggled = false;
        this.isRunHeld = false;
        this.isShiftSprint = false;
        this.walkBaseSpeed = 5.2;
        this.keyVelX = 0;
        this.keyVelZ = 0;
        this.heroJumpY = 0;
        this.heroJumpVel = 0;
        this._wasAirborne = false;
        this.isHeroSwimming = false;
        this._wasSwimming = false;
        this._swimRippleTimer = 0;
        this._walkCycle = 0;
        this._tigerWalkCycle = 0;
        this._lastStrideHalfIdx = -1;
        this._lastTigerStrideIdx = -1;
        this._manualWalkPulse = 0;

        this.ownsTigerMount = false;
        this.isHeroMountedOnTiger = false;
        this.activeProtagonistRole = "hero";

        this.isHeroLyingOnChair = false;
        this._catPetAnimTimer = 0;
        this._catPetRoarTrigger = false;
        this._catPetIsRare = false;
        this._catSpeechHideTimer = 0;

        // Druid Shapeshift VFX state
        this._shapeshiftTimer = 0;
        this._shapeshiftDuration = 0.82;
        this.shapeshiftEffects = [];

        // Day & Night Celestial Cycle (24h = 240s real time) + Probabilistic Weather Engine (7ubai)
        this.timeOfDayHours = 10.25; // Start in crisp morning sunlight (10:15) and flow smoothly through noon, sunset & starry night!
        this.dayCycleDurationSec = 240.0;
        this.timeCyclePaused = false;
        this.weatherType = pickWeatherByProbability();
        this._weatherRollTimer = 75.0;
        this._rainWeight = this.weatherType === "rain" ? 1 : 0;
        this._snowWeight = this.weatherType === "snow" ? 1 : 0;
        this._fogWeight = this.weatherType === "fog" ? 1 : 0;
        this._cloudWeight = this.weatherType === "cloudy" ? 1 : 0;
        this._rainSplashTimer = 0;
        this.nightVillageLights = [];

        this.npcEntries = new Map();
        this.townFolkEntries = [];
        this.homeInteractables = new Map();
        this.catHeartPuffs = [];
        this.swimRipples = [];
        this.surfFoamStrips = [];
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
        this.scene.background = new THREE.Color(0x74b0e8);
        // Clear 10x continental air so distant Wetlands Great Sea & Snow-Capped Peaks gleam crisply across kilometers!
        this.scene.fog = new THREE.FogExp2(0xb2d7f2, 0.00042);

        this.camera = new THREE.PerspectiveCamera(42, W / H, 0.4, 4500);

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

            const isCompact = Math.min(window.innerWidth || W, window.innerHeight || H) < 820 || (navigator.maxTouchPoints || 0) > 1;
            this.renderer.setSize(W, H);
            this.renderer.setPixelRatio(this.isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, isCompact ? 1.35 : 1.65));
            this.renderer.shadowMap.enabled = !this.isSoftwareWebGL;
            this.renderer.shadowMap.type = THREE.PCFShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.12;
            this.renderer.domElement.className = "world3d-webgl-canvas";
            this.container.prepend(this.renderer.domElement);
            this.webglReady = true;
        } catch (_) {
            this.webglReady = false;
            return;
        }

        _defaultTerrainAniso = this.isSoftwareWebGL ? 1 : 4;
        this.modelRegistry = new WowBinaryModelRegistry(this.renderer, { isSoftwareWebGL: this.isSoftwareWebGL });

        if (!this.isSoftwareWebGL) {
            this._setupEnvironmentMap();
        }
        this._setupLights();
        this._buildRollingWorldAndWetlandsSea();
        this._buildWalkIn2xBuildingContainersAndProps();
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
                new THREE.SphereGeometry(55, 20, 14),
                new THREE.MeshBasicMaterial({ map: makeWetlandsSkyDomeTexture(), side: THREE.BackSide })
            );
            const sunOrb = new THREE.Mesh(
                new THREE.SphereGeometry(5, 10, 10),
                new THREE.MeshBasicMaterial({ color: 0xfffbeb })
            );
            sunOrb.position.set(-18, 28, 18);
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
        this.hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x3f6e30, 1.24);
        this.hemiLight.position.set(0, 45, 0);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xffe9bd, 2.05);
        this.sunLight.position.set(-24, 38, 24);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 120;
        const d = 24.0;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.00035;
        this.scene.add(this.sunLight);

        this.heroKeyLight = new THREE.PointLight(0xfff7e6, 0.52, 14.0, 1.35);
        this.scene.add(this.heroKeyLight);

        // Warm roaring hearth light inside East 2x-area Lion's Pride Inn common room (4.8, 2.2, -35.2)
        // Kept visible=false while outdoors so Three.js PBR shaders stay ultra-fast (3 lights total instead of 16)!
        this.innHearthLight = new THREE.PointLight(0xff8c2b, 4.0, 34.0, 1.2);
        this.innHearthLight.position.set(4.8, 2.2, -35.2);
        this.innHearthLight.visible = false;
        this.scene.add(this.innHearthLight);

        this.innHallLight = new THREE.PointLight(0xffd28a, 2.8, 38.0, 1.15);
        this.innHallLight.position.set(19.0, 4.0, -36.0);
        this.innHallLight.visible = false;
        this.scene.add(this.innHallLight);

        // Warm interior fill inside 2x-area South-Bank Two-Story Manor Home
        this.homeHallLight = new THREE.PointLight(0xffe0a3, 2.8, 36.0, 1.15);
        this.homeHallLight.position.set(-22.0, 3.8, 58.0);
        this.homeHallLight.visible = false;
        this.scene.add(this.homeHallLight);

        // Warm Outdoor Goldshire Village Lanterns (automatically kindle & become visible ONLY at Sunset, Night, Rain & Heavy Fog!)
        this.nightVillageLights = [];
        for (const [lx, ly, lz] of [
            [0.5, 3.6, -9.8],    // Goldshire Central 4-Way Crossroads
            [-18.0, 3.8, -16.8], // Goldshire Northwest Blacksmith Forge
            [26.0, 4.4, -11.5],  // Goldshire East Lion's Pride Inn Front Porch
            [2.0, 3.8, 16.0],    // Coplanar River Bridge Center
            [-20.0, 4.0, 45.2]   // South-Bank Homestead Front Porch
        ]) {
            const lantern = new THREE.PointLight(0xffad42, 0.0, 32.0, 1.25);
            lantern.position.set(lx, ly, lz);
            lantern.visible = false;
            this.scene.add(lantern);
            this.nightVillageLights.push(lantern);
        }
    }

    _buildRollingWorldAndWetlandsSea() {
        this.yardGroup = new THREE.Group();
        this.scene.add(this.yardGroup);

        // 1. 10x Continental Sky Dome (radius 3400m) + Sun, Moon, Twinkling Night Stars & Dynamic Weather Volumes
        this.skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(3400, 32, 20),
            new THREE.MeshBasicMaterial({ map: makeWetlandsSkyDomeTexture(), color: 0xffffff, side: THREE.BackSide, fog: false })
        );
        this.yardGroup.add(this.skyDome);
        this._buildCelestialSunMoonStarsAndWeather();

        // 2. 10x Expanded (3200m x 3200m mesh, 3000m x 2900m walkable/swimmable) Seamless 3D Rolling Continent
        const grassTex = loadWowTex("elwynn-grass.webp", 1, 1);
        this.terrainMesh = buildRollingElwynnTerrainMesh(grassTex, { segs: this.isSoftwareWebGL ? 88 : 136 });
        this.yardGroup.add(this.terrainMesh);

        // Outer western woodland horizon skirt beyond -1600m
        const outerGrassMat = new THREE.MeshStandardMaterial({ color: 0x3a6a2b, roughness: 0.95 });
        const westSkirt = new THREE.Mesh(new THREE.PlaneGeometry(1200, 3800), outerGrassMat);
        westSkirt.rotation.x = -Math.PI / 2;
        westSkirt.position.set(-2150, 5.2, 0);
        this.yardGroup.add(westSkirt);

        // 3. 5x Wider Navigable & Swimmable Crystalbrook River spanning 1930m across the 10x Continent (-1650m .. +280m)!
        this.waterTex = loadWowTex("wow-river-water.webp", 180, 10);
        const riverSegsX = this.isSoftwareWebGL ? 84 : 140;
        const riverGeo = new THREE.PlaneGeometry(1930, 36.0, riverSegsX, 6);
        riverGeo.rotateX(-Math.PI / 2);
        const rPos = riverGeo.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
            const localX = rPos.getX(i) - 685.0; // spans x = -1650 .. +280
            const zFrac = rPos.getZ(i) / 18.0; // -1 .. +1
            const hw = getRiverHalfWidth(localX) + 1.4;
            rPos.setX(i, localX);
            rPos.setZ(i, getCrystalbrookCenterZ(localX) + zFrac * hw);
            rPos.setY(i, WATER_SURFACE_Y);
        }
        riverGeo.computeVertexNormals();

        const waterMat = new THREE.MeshStandardMaterial({
            map: this.waterTex,
            color: 0x38bdf8,
            emissive: 0x08334f,
            emissiveIntensity: 0.38,
            transparent: true,
            opacity: 0.85,
            roughness: 0.10,
            metalness: 0.26
        });
        this.waterMesh = new THREE.Mesh(riverGeo, waterMat);
        this.yardGroup.add(this.waterMesh);

        // Canonical Swimmable Crystal Lake (水晶湖) directly East of Goldshire & Lion's Pride Inn (106, WATER_SURFACE_Y, -38)!
        const lakeGeo = new THREE.CircleGeometry(31.0, 36);
        lakeGeo.rotateX(-Math.PI / 2);
        lakeGeo.scale(1.0, 1.0, 0.72);
        this.crystalLakeMesh = new THREE.Mesh(lakeGeo, waterMat);
        this.crystalLakeMesh.position.set(106.0, WATER_SURFACE_Y, -38.0);
        this.yardGroup.add(this.crystalLakeMesh);

        // Vast 10x Wetlands Coastal Great Sea Ocean Plane (x = +170m .. +2450m, z = -1900m .. +1900m)
        this.seaTex = loadWowTex("wow-river-water.webp", 180, 260);
        const seaGeo = new THREE.PlaneGeometry(2280, 3800, 32, 48);
        seaGeo.rotateX(-Math.PI / 2);
        this.seaMesh = new THREE.Mesh(
            seaGeo,
            new THREE.MeshStandardMaterial({
                map: this.seaTex,
                color: 0x2298f2,
                emissive: 0x0a3a60,
                emissiveIntensity: 0.42,
                transparent: true,
                opacity: 0.90,
                roughness: 0.09,
                metalness: 0.32
            })
        );
        this.seaMesh.position.set(1310.0, WATER_SURFACE_Y - 0.01, 0.0);
        this.yardGroup.add(this.seaMesh);

        // Animated White Wetlands Coastal Surf Foam Strips lapping along the 3km beach (x ~ 240m)
        const foamMat = new THREE.MeshBasicMaterial({
            color: 0xf0f9ff,
            transparent: true,
            opacity: 0.55,
            depthWrite: false
        });
        for (let fi = 0; fi < 24; fi++) {
            const fz = -1150 + fi * 100;
            if (Math.abs(fz - getCrystalbrookCenterZ(240.0)) < 36.0) continue; // River estuary mouth stays open!
            const foam = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 78.0), foamMat.clone());
            foam.rotation.x = -Math.PI / 2;
            const baseCoastX = getWetlandsCoastlineX(fz);
            foam.position.set(baseCoastX, WATER_SURFACE_Y + 0.04, fz);
            this.yardGroup.add(foam);
            this.surfFoamStrips.push({ mesh: foam, baseX: baseCoastX, phase: fi * 0.8 });
        }

        // 4. Majestic Wetlands Coastal & Dun Morogh Snow-Capped Alpine Mountain Ranges (靠海湿地 + 皑皑雪山远景)!
        this._buildWetlandsCoastalSnowMountains();

        // Swimming Koi Fish in the 5x Wider Crystalbrook River
        const koiMat1 = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        const koiMat2 = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        for (let k = 0; k < 12; k++) {
            const fish = new THREE.Group();
            const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.30, 6, 10), k % 2 === 0 ? koiMat1 : koiMat2);
            body.rotation.z = Math.PI / 2;
            fish.add(body);
            const cx = -38 + k * 9.5;
            fish.position.set(cx, WATER_SURFACE_Y - 0.32, getCrystalbrookCenterZ(cx));
            this.yardGroup.add(fish);
            this.koiFish.push({ group: fish, centerX: cx, radiusX: 3.2 + (k % 3) * 0.9, speed: 0.55 + (k % 4) * 0.14, phase: k * 1.1 });
        }

        // 5. Terrain-Conforming Winding Elwynn Dirt Roads (meeting Bridge ends 100% FLUSH at z = 0.58 & z = 31.42!)
        const dirtTex = loadWowTex("elwynn-dirt.webp", 1, 1);
        const dirtRoadMat = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.90 });
        const cobbleTex = loadWowTex("elwynn-cobble.webp", 5, 5);
        const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.82 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.28, metalness: 0.82 });

        this._buildTerrainRoads(dirtRoadMat);
        this._buildCrossroadsPlazaWell(cobbleMat, goldMat);

        // Fluttering Elwynn Meadow Butterflies
        const bfColors = [0xfef08a, 0x38bdf8, 0xf472b6, 0xc084fc];
        for (let b = 0; b < 16; b++) {
            const bf = new THREE.Group();
            const wMat = new THREE.MeshBasicMaterial({ color: bfColors[b % bfColors.length], side: THREE.DoubleSide });
            const wL = new THREE.Mesh(new THREE.CircleGeometry(0.09, 6), wMat);
            wL.position.x = -0.05;
            const wR = new THREE.Mesh(new THREE.CircleGeometry(0.09, 6), wMat);
            wR.position.x = 0.05;
            bf.add(wL, wR);
            const cx = -30 + (b * 9.3) % 72;
            const cz = b % 2 === 0 ? (-18 - (b * 4.1) % 28) : (36 + (b * 3.7) % 26);
            const cy = getElwynnTerrainHeight(cx, cz) + 1.05;
            bf.position.set(cx, cy, cz);
            this.yardGroup.add(bf);
            this.butterflies.push({ group: bf, wL, wR, cx, cz, baseY: cy, radius: 1.4 + (b % 3) * 0.5, speed: 0.8 + (b % 4) * 0.2, phase: b * 1.1 });
        }
    }

    _buildWetlandsCoastalSnowMountains() {
        // Pure vertex-colored alpine material (tinted dynamically with Day/Sunset/Moonlight & 1% Heavy Fog!)
        this.snowMtnMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            flatShading: true,
            roughness: 0.72,
            metalness: 0.05,
            fog: false
        });
        const snowMtnMat = this.snowMtnMat;

        // Scenic Wetlands Coastal Headlands & Distant Snow-Capped Alpine Peaks across the Great Sea:
        // Sized & placed so the open shimmering Great Sea bay (x = 104..260m) and snow-white alpine summits
        // are both clearly visible in the horizon from Goldshire Bridge and the 5x River!
        const snowPeaks = [
            // East Great Sea Bay Snow-Capped Peninsula & Distant Island Range (rising across the 1.3km swimmable sea!)
            [1180, -680, 290, 285, 0.50],
            [1380, -290, 280, 315, 0.47],
            [1680, 25, 340, 355, 0.45],
            [1400, 360, 290, 310, 0.48],
            [1150, 720, 280, 275, 0.51],
            // Northern Dun Morogh / Alterac Snow Wall (beyond -1600m)
            [820, -1720, 340, 360, 0.47],
            [240, -1820, 380, 395, 0.45],
            [-360, -1840, 370, 380, 0.48],
            [-980, -1740, 340, 340, 0.52],
            // Southern & Western Alpine Ridges (beyond +-1600m)
            [760, 1740, 340, 345, 0.49],
            [120, 1840, 380, 380, 0.47],
            [-580, 1780, 350, 340, 0.52],
            [-1780, -620, 340, 320, 0.55],
            [-1820, 480, 350, 330, 0.54]
        ];

        snowPeaks.forEach(([mx, mz, mr, mh, snowLine], idx) => {
            const mGeo = new THREE.ConeGeometry(mr, mh, 20, 12);
            const posA = mGeo.attributes.position;
            const cols = new Float32Array(posA.count * 3);

            for (let i = 0; i < posA.count; i++) {
                const vx = posA.getX(i);
                const vy = posA.getY(i);
                const vz = posA.getZ(i);
                const f = (vy + mh * 0.5) / mh; // 0 at base, 1 at summit
                if (f > 0.04 && f < 0.98) {
                    const a = Math.atan2(vz, vx);
                    const ridge = 1 + 0.17 * Math.sin(a * 5 + idx * 1.3) + 0.09 * Math.cos(f * 11 + a * 3);
                    posA.setX(i, vx * ridge);
                    posA.setZ(i, vz * ridge);
                }

                // Wetlands Coastal Mossy Slate -> Blue-Gray Alpine Granite -> Gleaming Glacial White Snowcap!
                const angle = Math.atan2(vz, vx);
                const localSnowLine = snowLine + 0.07 * Math.sin(angle * 6 + idx * 1.7);
                let r, g, b;
                if (f >= localSnowLine) {
                    const st = Math.min(1, (f - localSnowLine) / 0.12);
                    r = 0.52 * (1 - st) + 0.96 * st;
                    g = 0.58 * (1 - st) + 0.98 * st;
                    b = 0.66 * (1 - st) + 1.00 * st;
                } else {
                    const rt = f / Math.max(0.1, localSnowLine);
                    r = 0.24 + rt * 0.24;
                    g = 0.33 + rt * 0.21;
                    b = 0.34 + rt * 0.28;
                }
                cols[i * 3] = r;
                cols[i * 3 + 1] = g;
                cols[i * 3 + 2] = b;
            }
            mGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
            mGeo.computeVertexNormals();
            const peak = new THREE.Mesh(mGeo, snowMtnMat);
            peak.position.set(mx, mh * 0.45 - 2.5, mz);
            this.yardGroup.add(peak);
        });
    }

    _buildCelestialSunMoonStarsAndWeather() {
        this.celestialAnchor = new THREE.Group();
        this.yardGroup.add(this.celestialAnchor);

        // 1. Sun Disc + Golden Solar Corona Sprite
        this.sunCelestialGroup = new THREE.Group();
        this.sunDiscMesh = new THREE.Mesh(
            new THREE.SphereGeometry(76.0, 18, 14),
            new THREE.MeshBasicMaterial({ color: 0xfff7cc, fog: false })
        );
        this.sunCoronaSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: getArcaneRadialGlowTexture(),
                color: 0xfde047,
                transparent: true,
                opacity: 0.82,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                fog: false
            })
        );
        this.sunCoronaSprite.scale.set(560, 560, 1);
        this.sunCelestialGroup.add(this.sunDiscMesh, this.sunCoronaSprite);
        this.celestialAnchor.add(this.sunCelestialGroup);

        // 2. Cratered Silver Full Moon + Sapphire-Silver Lunar Halo Sprite
        this.moonCelestialGroup = new THREE.Group();
        this.moonDiscMesh = new THREE.Mesh(
            new THREE.SphereGeometry(66.0, 20, 16),
            new THREE.MeshBasicMaterial({ map: makeLunarCraterTexture(), color: 0xe2efff, fog: false })
        );
        this.moonHaloSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: getArcaneRadialGlowTexture(),
                color: 0x93c5fd,
                transparent: true,
                opacity: 0.68,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                fog: false
            })
        );
        this.moonHaloSprite.scale.set(420, 420, 1);
        this.moonCelestialGroup.add(this.moonDiscMesh, this.moonHaloSprite);
        this.celestialAnchor.add(this.moonCelestialGroup);

        // 3. 360 Twinkling Night Stars Dome
        const starCount = 360;
        const starPos = new Float32Array(starCount * 3);
        let sSeed = 1337;
        for (let i = 0; i < starCount; i++) {
            sSeed = (sSeed * 16807) % 2147483647;
            const u = (sSeed % 10000) / 10000;
            sSeed = (sSeed * 16807) % 2147483647;
            const v = (sSeed % 10000) / 10000;
            const az = u * Math.PI * 2;
            const el = 0.08 + v * (Math.PI * 0.46);
            const r = 3050.0;
            starPos[i * 3] = Math.cos(el) * Math.cos(az) * r;
            starPos[i * 3 + 1] = Math.sin(el) * r;
            starPos[i * 3 + 2] = Math.cos(el) * Math.sin(az) * r;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
        this.starFieldMat = new THREE.PointsMaterial({
            color: 0xf8fafc,
            size: 16.0,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.0,
            depthWrite: false,
            fog: false
        });
        this.starFieldPoints = new THREE.Points(starGeo, this.starFieldMat);
        this.celestialAnchor.add(this.starFieldPoints);

        // 4. Overhead Drifting Volumetric-Style Cloud Canopy (cloudy / rain / snow / wisps)
        this.cloudCanopyGroup = new THREE.Group();
        this.cloudPuffs = [];
        const cloudTex = makeSoftCloudPuffTexture();
        const cloudCount = this.isSoftwareWebGL ? 7 : 14;
        for (let i = 0; i < cloudCount; i++) {
            const cMat = new THREE.MeshBasicMaterial({
                map: cloudTex,
                color: 0xf1f5f9,
                transparent: true,
                opacity: 0.14,
                depthWrite: false,
                side: THREE.DoubleSide,
                fog: false
            });
            const w = 135 + (i % 4) * 38;
            const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.72), cMat);
            plane.rotation.x = Math.PI / 2;
            const ox = ((i * 137) % 520) - 260;
            const oz = ((i * 193) % 520) - 260;
            const oy = 112 + (i % 3) * 16;
            plane.position.set(ox, oy, oz);
            this.cloudCanopyGroup.add(plane);
            this.cloudPuffs.push({ mesh: plane, ox, oz, oy, speed: 3.6 + (i % 3) * 1.1 });
        }
        this.celestialAnchor.add(this.cloudCanopyGroup);

        // 5. 3D Falling Rain Streaks (30% Rain probability!)
        const rainCount = this.isSoftwareWebGL ? 170 : 480;
        this._rainCount = rainCount;
        this._rainDrops = new Float32Array(rainCount * 4); // x, y, z, speed
        const rainLinePos = new Float32Array(rainCount * 6);
        for (let i = 0; i < rainCount; i++) {
            const rx = (Math.random() - 0.5) * 44.0;
            const ry = Math.random() * 24.0;
            const rz = (Math.random() - 0.5) * 44.0;
            const sp = 21.0 + Math.random() * 7.0;
            this._rainDrops[i * 4] = rx;
            this._rainDrops[i * 4 + 1] = ry;
            this._rainDrops[i * 4 + 2] = rz;
            this._rainDrops[i * 4 + 3] = sp;
        }
        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute("position", new THREE.BufferAttribute(rainLinePos, 3));
        this.rainMat = new THREE.LineBasicMaterial({
            color: 0xcbd5e1,
            transparent: true,
            opacity: 0.0,
            depthWrite: false
        });
        this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
        this.rainLines.frustumCulled = false;
        this.rainLines.visible = false;
        this.scene.add(this.rainLines);

        // 6. 3D Swirling Snowflakes (10% Snow probability!)
        const snowCount = this.isSoftwareWebGL ? 150 : 420;
        this._snowCount = snowCount;
        this._snowFlakes = new Float32Array(snowCount * 4); // x, y, z, phase
        const snowPos = new Float32Array(snowCount * 3);
        for (let i = 0; i < snowCount; i++) {
            const sx = (Math.random() - 0.5) * 42.0;
            const sy = Math.random() * 22.0;
            const sz = (Math.random() - 0.5) * 42.0;
            this._snowFlakes[i * 4] = sx;
            this._snowFlakes[i * 4 + 1] = sy;
            this._snowFlakes[i * 4 + 2] = sz;
            this._snowFlakes[i * 4 + 3] = Math.random() * Math.PI * 2;
        }
        const snowGeo = new THREE.BufferGeometry();
        snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
        this.snowMat = new THREE.PointsMaterial({
            map: makeSoftSnowflakeTexture(),
            color: 0xffffff,
            size: 0.34,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.0,
            depthWrite: false
        });
        this.snowPoints = new THREE.Points(snowGeo, this.snowMat);
        this.snowPoints.frustumCulled = false;
        this.snowPoints.visible = false;
        this.scene.add(this.snowPoints);
    }

    rollNaturalWeather(u = Math.random()) {
        this.weatherType = pickWeatherByProbability(u);
        this._weatherRollTimer = 75.0;
        return this.weatherType;
    }

    setWeatherState(type) {
        if (WEATHER_LABELS[type]) {
            this.weatherType = type;
            this._weatherRollTimer = 90.0;
        }
        return this.weatherType;
    }

    setTimeOfDayHours(hours) {
        const h = Number(hours);
        if (Number.isFinite(h)) {
            this.timeOfDayHours = ((h % 24) + 24) % 24;
        }
        return this.timeOfDayHours;
    }

    getEnvironmentSnapshot() {
        const totalMin = Math.floor(this.timeOfDayHours * 60) % 1440;
        const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
        const mm = String(totalMin % 60).padStart(2, "0");
        const isNight = this.timeOfDayHours < 5.75 || this.timeOfDayHours >= 18.5;
        const phaseLabel = (this.timeOfDayHours >= 5.25 && this.timeOfDayHours < 7.0)
            ? "破晓"
            : ((this.timeOfDayHours >= 17.25 && this.timeOfDayHours < 19.0) ? "黄昏" : (isNight ? "星夜" : "白昼"));
        return {
            hours: this.timeOfDayHours,
            clockText: `${hh}:${mm}`,
            isNight,
            phaseLabel,
            celestialIcon: isNight ? "🌙" : "☀",
            weatherType: this.weatherType,
            weatherLabel: WEATHER_LABELS[this.weatherType] || "晴天"
        };
    }

    _updateCelestialAndWeather(dt, elapsed, focusX, focusY, focusZ) {
        if (!this.timeCyclePaused) {
            this.timeOfDayHours = (this.timeOfDayHours + (dt * 24.0) / Math.max(30, this.dayCycleDurationSec)) % 24.0;
        }
        this._weatherRollTimer -= dt;
        if (this._weatherRollTimer <= 0) {
            this.rollNaturalWeather();
        }

        // Smoothly cross-fade weather weights (~3.0s transition)
        const wRate = Math.min(1, dt * 0.85);
        this._rainWeight += ((this.weatherType === "rain" ? 1 : 0) - this._rainWeight) * wRate;
        this._snowWeight += ((this.weatherType === "snow" ? 1 : 0) - this._snowWeight) * wRate;
        this._fogWeight += ((this.weatherType === "fog" ? 1 : 0) - this._fogWeight) * wRate;
        this._cloudWeight += ((this.weatherType === "cloudy" ? 1 : 0) - this._cloudWeight) * wRate;

        const overcast = Math.min(1, this._rainWeight * 0.92 + this._snowWeight * 0.78 + this._fogWeight * 0.95 + this._cloudWeight * 0.75);

        // 1. Solar & Lunar Orbital Arc across East (+X) -> South (+Z) -> West (-X)
        const theta = ((this.timeOfDayHours - 6.0) / 12.0) * Math.PI;
        const rawX = Math.cos(theta) * 0.93;
        const rawY = Math.sin(theta);
        const rawZ = 0.36;
        const len = Math.hypot(rawX, rawY, rawZ) || 1;
        const sx = rawX / len;
        const sy = rawY / len;
        const sz = rawZ / len;

        if (this.celestialAnchor) {
            this.celestialAnchor.position.set(focusX, 0, focusZ);
        }
        if (this.sunCelestialGroup) {
            this.sunCelestialGroup.position.set(sx * 2680, sy * 2680, sz * 2680);
            const sunVis = sy > -0.10;
            this.sunCelestialGroup.visible = sunVis;
            if (sunVis) {
                const warmT = Math.max(0, Math.min(1, (0.34 - sy) / 0.36));
                this.sunDiscMesh.material.color.setRGB(1.0, 0.97 - warmT * 0.32, 0.82 - warmT * 0.52);
                this.sunCoronaSprite.material.color.setRGB(1.0, 0.88 - warmT * 0.38, 0.35 - warmT * 0.20);
                this.sunCoronaSprite.material.opacity = (0.85 - overcast * 0.65) * Math.max(0, Math.min(1, (sy + 0.10) / 0.18));
            }
        }
        if (this.moonCelestialGroup) {
            const my = -sy;
            this.moonCelestialGroup.position.set(-sx * 2620, my * 2620, -sz * 2620);
            const moonVis = my > -0.10;
            this.moonCelestialGroup.visible = moonVis;
            if (moonVis) {
                this.moonHaloSprite.material.opacity = (0.72 - overcast * 0.55) * Math.max(0, Math.min(1, (my + 0.10) / 0.18));
            }
        }

        // 2. Day / Twilight / Night Atmospheric Colors & Natural Directional Sun/Moon Shadows
        const dayFactor = Math.max(0, Math.min(1, (sy + 0.08) / 0.42)); // 0 deep night -> 1 bright day
        const twilightFactor = Math.max(0, 1 - Math.abs(sy - 0.04) / 0.24) * (1 - overcast * 0.65);
        const nightFactor = Math.max(0, Math.min(1, (-sy + 0.04) / 0.32));

        if (this.starFieldMat) {
            const twinkle = 0.88 + Math.sin(elapsed * 2.6) * 0.12;
            this.starFieldMat.opacity = nightFactor * Math.max(0, 1 - overcast * 0.92) * 0.92 * twinkle;
            this.starFieldPoints.visible = this.starFieldMat.opacity > 0.02;
        }

        // Sky & Fog Palette blending: Night Indigo -> Dawn/Sunset Rose-Gold -> Day Azure -> Overcast Slate
        const dayR = 0.46, dayG = 0.69, dayB = 0.91;
        const nightR = 0.05, nightG = 0.09, nightB = 0.19;
        let skyR = nightR + (dayR - nightR) * dayFactor + twilightFactor * 0.42;
        let skyG = nightG + (dayG - nightG) * dayFactor + twilightFactor * 0.12;
        let skyB = nightB + (dayB - nightB) * dayFactor - twilightFactor * 0.14;

        // Modulate sky & fog for Rain / Snow / Heavy Fog / Cloudy
        const grayLum = (0.36 + 0.36 * dayFactor) * (1 + this._snowWeight * 0.18 + this._fogWeight * 0.22);
        skyR = skyR * (1 - overcast * 0.72) + grayLum * (overcast * 0.72);
        skyG = skyG * (1 - overcast * 0.70) + (grayLum * 1.03) * (overcast * 0.70);
        skyB = skyB * (1 - overcast * 0.65) + (grayLum * 1.10) * (overcast * 0.65);

        this.scene.background.setRGB(
            Math.max(0.03, Math.min(1, skyR)),
            Math.max(0.05, Math.min(1, skyG)),
            Math.max(0.10, Math.min(1, skyB))
        );
        if (this.skyDome) {
            const domeBright = 0.16 + 0.84 * dayFactor;
            this.skyDome.material.color.setRGB(
                Math.min(1.08, domeBright + twilightFactor * 0.35 - overcast * 0.18),
                Math.min(1.05, domeBright + twilightFactor * 0.08 - overcast * 0.14),
                Math.min(1.08, domeBright * 1.04 - twilightFactor * 0.14 - overcast * 0.10)
            );
        }
        if (this.scene.fog) {
            this.scene.fog.color.copy(this.scene.background).lerp(new THREE.Color(0xdbeafe), 0.26 * dayFactor + 0.35 * this._fogWeight);
            // 1% Heavy Fog ramps density smoothly to 0.0175; Rain/Snow add realistic mist; Sunny stays ultra-clear 0.00040!
            const targetFogDensity =
                0.00040 +
                this._cloudWeight * 0.00035 +
                this._rainWeight * 0.00115 +
                this._snowWeight * 0.00135 +
                this._fogWeight * 0.0172;
            this.scene.fog.density += (targetFogDensity - this.scene.fog.density) * Math.min(1, dt * 1.4);
        }
        if (this.snowMtnMat) {
            // Distant snow peaks darken naturally under night moonlight and blend softly into mist during 1% Heavy Fog
            const mtnLit = 0.24 + 0.76 * dayFactor;
            this.snowMtnMat.color.setRGB(
                mtnLit + twilightFactor * 0.24,
                mtnLit + twilightFactor * 0.06,
                Math.min(1.0, mtnLit * 1.12)
            );
            this.snowMtnMat.fog = this._fogWeight > 0.18;
        }
        if (this.terrainMesh?.material) {
            // Wet sheen on grass & roads during Rain!
            this.terrainMesh.material.roughness = 0.88 - this._rainWeight * 0.30;
        }

        // Directional Sun / Moon Shadow Caster
        if (this.sunLight) {
            if (!this.sunLight.target.parent) {
                this.scene.add(this.sunLight.target);
            }
            const weatherDirectMul = Math.max(0.26, 1.0 - this._cloudWeight * 0.36 - this._rainWeight * 0.56 - this._snowWeight * 0.42 - this._fogWeight * 0.68);
            if (sy >= -0.04) {
                // Sun casts real moving shadows from East (morning) -> Overhead (noon) -> West (sunset)
                const effY = Math.max(0.20, sy);
                this.sunLight.position.set(focusX + sx * 48.0, focusY + effY * 52.0, focusZ + sz * 48.0);
                const warm = Math.max(0, Math.min(1, (0.34 - sy) / 0.36));
                this.sunLight.color.setRGB(1.0, 0.92 - warm * 0.28, 0.76 - warm * 0.42);
                this.sunLight.intensity = (0.42 + 1.75 * Math.max(0, sy)) * weatherDirectMul;
            } else {
                // Moon casts cool silver-sapphire night shadows
                const my = Math.max(0.22, -sy);
                this.sunLight.position.set(focusX - sx * 48.0, focusY + my * 52.0, focusZ - sz * 48.0);
                this.sunLight.color.setRGB(0.58, 0.74, 1.0);
                this.sunLight.intensity = (0.38 + 0.50 * Math.max(0, -sy)) * Math.max(0.45, weatherDirectMul);
            }
            this.sunLight.target.position.set(focusX, focusY - 1.2, focusZ);
            this.sunLight.target.updateMatrixWorld();
        }

        if (this.hemiLight) {
            this.hemiLight.color.setRGB(
                0.32 + 0.68 * dayFactor + twilightFactor * 0.20,
                0.38 + 0.58 * dayFactor,
                0.56 + 0.36 * dayFactor
            );
            this.hemiLight.groundColor.setRGB(
                0.10 + 0.16 * dayFactor,
                0.16 + 0.28 * dayFactor,
                0.12 + 0.10 * dayFactor
            );
            this.hemiLight.intensity = 0.52 + 0.76 * dayFactor - overcast * 0.14;
        }

        // Warm Village Lanterns automatically glow at Sunset, Night, Rain & Heavy Fog!
        const lanternNeed = Math.max(nightFactor, twilightFactor * 0.85, overcast * 0.65);
        const flicker = 0.94 + Math.sin(elapsed * 9.5) * 0.06;
        const lanternActive = lanternNeed > 0.12;
        for (const l of this.nightVillageLights) {
            l.visible = lanternActive;
            l.intensity = lanternActive ? lanternNeed * 3.4 * flicker : 0.0;
        }

        // 3. Drifting Overhead Clouds
        const targetCloudOp = 0.10 + this._cloudWeight * 0.58 + this._rainWeight * 0.68 + this._snowWeight * 0.60 + this._fogWeight * 0.72;
        const cloudShade = (0.28 + 0.72 * dayFactor) * (1 - this._rainWeight * 0.28);
        for (const cp of this.cloudPuffs) {
            const driftX = ((cp.ox + elapsed * cp.speed + 260) % 520) - 260;
            cp.mesh.position.x = driftX;
            cp.mesh.material.opacity = targetCloudOp;
            cp.mesh.material.color.setRGB(cloudShade, cloudShade * 1.02, Math.min(1, cloudShade * 1.08));
        }

        // 4. 3D Falling Rain Streaks around Hero (yard only so indoors stays dry!)
        const showRain = this._rainWeight > 0.03 && this.activeBuildingZone === "yard";
        if (this.rainLines) {
            this.rainLines.visible = showRain;
            if (showRain) {
                this.rainMat.opacity = 0.60 * this._rainWeight;
                const arr = this.rainLines.geometry.attributes.position.array;
                for (let i = 0; i < this._rainCount; i++) {
                    const b = i * 4;
                    let rx = this._rainDrops[b] - dt * 2.8;
                    let ry = this._rainDrops[b + 1] - dt * this._rainDrops[b + 3];
                    let rz = this._rainDrops[b + 2];
                    if (ry < -3.0) {
                        ry += 26.0;
                        rx = (Math.random() - 0.5) * 44.0;
                        rz = (Math.random() - 0.5) * 44.0;
                    }
                    if (rx < -22.0) rx += 44.0;
                    this._rainDrops[b] = rx;
                    this._rainDrops[b + 1] = ry;
                    this._rainDrops[b + 2] = rz;

                    const wx = focusX + rx;
                    const wy = focusY + ry;
                    const wz = focusZ + rz;
                    const p = i * 6;
                    arr[p] = wx;
                    arr[p + 1] = wy;
                    arr[p + 2] = wz;
                    arr[p + 3] = wx + 0.14;
                    arr[p + 4] = wy + 1.15;
                    arr[p + 5] = wz;
                }
                this.rainLines.geometry.attributes.position.needsUpdate = true;

                // Spawn raindrop splash rings on nearby river/sea water!
                this._rainSplashTimer -= dt;
                if (this._rainSplashTimer <= 0 && this.swimRipples.length < 14) {
                    this._rainSplashTimer = 0.16;
                    const rx = focusX + (Math.random() - 0.5) * 26.0;
                    const rz = focusZ + (Math.random() - 0.5) * 26.0;
                    if (getElwynnTerrainHeight(rx, rz) < WATER_SURFACE_Y - 0.15) {
                        this._spawnSwimRipple(rx, rz, 0.42);
                    }
                }
            }
        }

        // 5. 3D Drifting Snowflakes around Hero (yard only so indoors stays cozy!)
        const showSnow = this._snowWeight > 0.03 && this.activeBuildingZone === "yard";
        if (this.snowPoints) {
            this.snowPoints.visible = showSnow;
            if (showSnow) {
                this.snowMat.opacity = 0.88 * this._snowWeight;
                const arr = this.snowPoints.geometry.attributes.position.array;
                for (let i = 0; i < this._snowCount; i++) {
                    const b = i * 4;
                    const ph = this._snowFlakes[b + 3];
                    let sxp = this._snowFlakes[b] + Math.sin(elapsed * 1.4 + ph) * dt * 1.15;
                    let syp = this._snowFlakes[b + 1] - dt * (2.4 + (i % 3) * 0.45);
                    let szp = this._snowFlakes[b + 2] + Math.cos(elapsed * 1.2 + ph) * dt * 0.95;
                    if (syp < -2.5) {
                        syp += 23.5;
                        sxp = (Math.random() - 0.5) * 42.0;
                        szp = (Math.random() - 0.5) * 42.0;
                    }
                    this._snowFlakes[b] = sxp;
                    this._snowFlakes[b + 1] = syp;
                    this._snowFlakes[b + 2] = szp;

                    const p = i * 3;
                    arr[p] = focusX + sxp;
                    arr[p + 1] = focusY + syp;
                    arr[p + 2] = focusZ + szp;
                }
                this.snowPoints.geometry.attributes.position.needsUpdate = true;
            }
        }
    }

    _buildTerrainRoads(dirtRoadMat) {
        // Canonical World of Warcraft Goldshire 4-Way Crossroads & Elwynn Road Network (r2arr)!
        const roadDefs = [
            // 1. Northwest Stormwind Highway: Stormwind City Gates (-1380, -1120) -> NW Watchtower (-42, -38) -> NW Blacksmith (-15, -14.5) -> Goldshire Crossroads (0.5, -9.8)
            { halfW: 2.4, pts: [[-1380.0, -1120.0], [-820.0, -680.0], [-360.0, -300.0], [-110.0, -96.0], [-42.0, -38.0], [-16.0, -15.2], [0.5, -9.8]] },
            // 2. Northeast Northshire Abbey Road: Northshire Valley (165, -1380) -> North Elwynn Woods -> Goldshire Crossroads (0.5, -9.8)
            { halfW: 2.2, pts: [[165.0, -1380.0], [95.0, -760.0], [38.0, -280.0], [6.0, -92.0], [-1.0, -34.0], [0.5, -9.8]] },
            // 3. East Crystal Lake & Eastvale Highway: Goldshire Crossroads (0.5, -9.8) -> East Lion's Pride Inn Porch (26.0, -10.4) -> Crystal Lake (106.0, -9.0) -> East Coast (232.0, -4.5)
            { halfW: 2.4, pts: [[0.5, -9.8], [13.5, -10.2], [26.0, -10.4], [58.0, -10.0], [106.0, -9.0], [176.0, -6.2], [232.0, -4.5]] },
            // 4. West Goldshire Tradesman Street & Westfall Great Highway: NW Blacksmith Fork (-16, -15.2) -> Past West Goldshire Cottage (-25, -11.8) -> Westfall (-1380, -28)
            { halfW: 2.2, pts: [[-16.0, -15.2], [-25.5, -11.8], [-58.0, -10.5], [-180.0, -14.0], [-520.0, -22.0], [-1380.0, -28.0]] },
            // 5. South Goldshire Road -> Meets Coplanar Elwynn Bridge North Deck 100% FLUSH at (2.0, 0.58)
            { halfW: 2.3, pts: [[0.5, -9.8], [1.3, -4.6], [2.0, 0.58]] },
            // 6. Bridge South Plank Exit (2.0, 31.42) -> Past Homestead Farmland -> 2x South-Bank Farmhouse "我的家" (-20.0, 46.8)
            { halfW: 2.2, pts: [[2.0, 31.42], [-3.5, 35.5], [-11.5, 39.8], [-17.5, 43.8], [-20.0, 46.8]] },
            // 7. South-Bank Fargodeep / Maclure / Duskwood Highway & Coastal Branch
            { halfW: 2.1, pts: [[2.4, 32.2], [10.0, 36.8], [18.0, 40.0], [85.0, 46.0], [175.0, 50.0], [230.0, 52.0]] },
            { halfW: 2.4, pts: [[10.0, 36.8], [14.0, 145.0], [-18.0, 420.0], [26.0, 860.0], [-12.0, 1380.0]] }
        ];

        this._roadSamplePoints = [];
        this._roadCurves = [];
        for (const rd of roadDefs) {
            const pts3 = rd.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
            const curve = new THREE.CatmullRomCurve3(pts3);
            const totalLen = curve.getLength();
            this._roadCurves.push({ curve, totalLen, halfW: rd.halfW });
            const segs = Math.min(this.isSoftwareWebGL ? 110 : 320, Math.max(28, Math.ceil(totalLen * 0.55)));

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

                const ly = getElwynnTerrainHeight(lx, lz) + 0.04;
                const ry = getElwynnTerrainHeight(rx, rz) + 0.04;

                pos.push(lx, ly, lz, rx, ry, rz);
                norm.push(0, 1, 0, 0, 1, 0);
                const vCoord = (t * totalLen) / 3.8;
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
        const py = getElwynnTerrainHeight(5.2, -5.8);
        const plaza = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.07, 36), cobbleMat);
        plaza.position.set(5.2, py + 0.02, -5.8);
        plaza.receiveShadow = true;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(5.12, 0.065, 8, 36), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(5.2, py + 0.06, -5.8);
        this.yardGroup.add(plaza, rim);

        this.crossroadsWellGroup = new THREE.Group();
        this.crossroadsWellGroup.position.set(5.2, py + 0.04, -5.8);
        this.yardGroup.add(this.crossroadsWellGroup);
    }

    _buildWalkIn2xBuildingContainersAndProps() {
        // 1. Canonical East Goldshire 2x-Floor-Area (1.42x * 1.42x = 2.02x Area, Y = 1.0x Human-Height) Lion's Pride Inn!
        // Grand Open Front Porch Doorway at world (26.0, 0.44, -14.0), opening right onto the East Goldshire Road!
        this.cabinGroup = new THREE.Group();
        this.cabinGroup.position.set(INN_ROOT_X, 0.0, INN_ROOT_Z);
        this.cabinGroup.scale.set(INN_SCALE, INN_SCALE_Y, INN_SCALE);
        this.yardGroup.add(this.cabinGroup);

        // Roaring Hearth Flames inside East Lion's Pride Inn's Fireplace (3.5, 0.92, -35.2)
        for (let i = 0; i < 5; i++) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.32, 0.95, 10),
                new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b00 : 0xfef08a })
            );
            flame.position.set(3.5, 0.92, -35.9 + i * 0.36);
            this.yardGroup.add(flame);
            this.fireFlames.push({ mesh: flame, phase: i * 1.6 });
        }

        // Chimney Smoke Puffs rising above East Lion's Pride Inn Chimney
        const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.52, roughness: 1 });
        for (let i = 0; i < 5; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 10), smokeMat.clone());
            puff.position.set(2.6, 18.5 + i * 1.15, -35.2);
            this.yardGroup.add(puff);
            this.smokePuffs.push({ mesh: puff, offset: i * 0.20 });
        }

        // 2. 2x-Floor-Area (1.42x * 1.42x = 2.02x Area, Y = 1.0x Human-Height) Two-Story Manor Home ("我的家")!
        // Grand Open North Front Doorway at world (-20.0, 0.38, 48.0), ground-floor oak floor at Y = 0.38m!
        this.homeGroup = new THREE.Group();
        this.homeGroup.position.set(HOME_ROOT_X, HOME_ROOT_Y, HOME_ROOT_Z);
        this.homeGroup.rotation.y = Math.PI / 2;
        this.homeGroup.scale.set(HOME_SCALE, HOME_SCALE_Y, HOME_SCALE);
        this.yardGroup.add(this.homeGroup);

        this.homePropsGroup = new THREE.Group();
        this.yardGroup.add(this.homePropsGroup);
        // NOTE (bv286): Removed legacy BoxGeometry floor slabs (innSubFloor / homeMainFloor / homeWestFloor) so ONLY Blizzard's
        // 100% vertex-coplanar native WMO interior_floor meshes render inside Lion's Pride Inn & Manor Home with zero z-fighting!

        // Glowing Golden Sunwell Floor Rune Ring under Attribute Altar (-35.6, 0.40, 57.2) - 1:1 Furniture Proportion!
        const runeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.68 });
        this.homeFloorRuneRing = new THREE.Group();
        this.homeFloorRuneRing.position.set(-35.6, HOME_FLOOR_Y + 0.02, 57.2);
        const outerR = new THREE.Mesh(new THREE.RingGeometry(1.30, 1.42, 32), runeMat);
        outerR.rotation.x = -Math.PI / 2;
        const innerR = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.90, 24), runeMat);
        innerR.rotation.x = -Math.PI / 2;
        this.homeFloorRuneRing.add(outerR, innerR);
        this.homePropsGroup.add(this.homeFloorRuneRing);

        // Home Prop 1: Authentic WoW Mage Focusing Crystal (-35.6, 0.38, 57.2) - 1:1 Proportion!
        this.homeAltarGroup = new THREE.Group();
        this.homeAltarGroup.position.set(-35.6, HOME_FLOOR_Y, 57.2);
        this.homePropsGroup.add(this.homeAltarGroup);
        this._registerHomeProp(
            "attributes",
            this.homeAltarGroup,
            new THREE.Vector3(-33.4, HOME_FLOOR_Y, 57.2),
            new THREE.Vector3(-35.6, HOME_FLOOR_Y + 2.45, 57.2),
            "奥术属性星盘台",
            "<查看角色属性>"
        );

        // Home Prop 2: 1:1 Human-Proportion Carved Oak Bed (-14.6, 0.38, 57.5), rotation.y = 0.0 (100% straight!)
        this.homeChairGroup = new THREE.Group();
        this.homeChairGroup.position.set(-14.6, HOME_FLOOR_Y, 57.5);
        this.homeChairGroup.rotation.y = 0.0;
        this.homePropsGroup.add(this.homeChairGroup);
        this._registerHomeProp(
            "chair",
            this.homeChairGroup,
            new THREE.Vector3(-16.6, HOME_FLOOR_Y, 57.2),
            new THREE.Vector3(-14.6, HOME_FLOOR_Y + 1.55, 57.5),
            "雕花橡木大床",
            ""
        );

        // Home Prop 3: White Tiger King Bangalash ("虎王邦加拉什", 1:1 Proportion!) at (-22.8, 0.38, 55.6)
        this.homeCatGroup = new THREE.Group();
        this.homeCatGroup.position.set(-22.8, HOME_FLOOR_Y, 55.6);
        this.homeCatGroup.rotation.y = 0.38;
        this.homePropsGroup.add(this.homeCatGroup);
        this._registerHomeProp(
            "cat",
            this.homeCatGroup,
            new THREE.Vector3(-20.8, HOME_FLOOR_Y, 54.2),
            new THREE.Vector3(-22.8, HOME_FLOOR_Y + 1.75, 55.6),
            "虎王邦加拉什",
            "<荆棘谷白虎之王>"
        );

        // Home Prop 4: Daily Chronicle Steward Bodin (-20.0, 0.38, 66.8) — Registered as First-Class NPC "bodin" (hltcl: 导师和谁对话就是派发给谁)!
        this.homeChronicleStallGroup = new THREE.Group();
        this.homeChronicleStallGroup.position.set(-20.0, HOME_FLOOR_Y, 66.8);
        this.homeChronicleStallGroup.rotation.y = Math.PI;
        this.homePropsGroup.add(this.homeChronicleStallGroup);

        // Front-Door Homestead Farmland & Child-Sized Scarecrow outside Manor Home's North Doorway (-24.2, 0.36, 39.2)!
        this.frontFarmGroup = new THREE.Group();
        this.frontFarmGroup.position.set(-24.2, 0.36, 39.2);
        const farmSoilTex = loadWowTex("wow-farm-soil.webp", 4, 3);
        const farmSoilMat = new THREE.MeshStandardMaterial({ map: farmSoilTex, roughness: 0.94 });
        const farmPlot = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 6.8), farmSoilMat);
        farmPlot.position.y = 0.06;
        farmPlot.receiveShadow = true;
        const timberTex = loadWowTex("elwynn-oak-bark-hd.webp", 3, 1);
        const timberMat = new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.85 });
        for (const [bx, bz, bw, bd] of [
            [0, -3.42, 9.8, 0.20], [0, 3.42, 9.8, 0.20],
            [-4.82, 0, 0.20, 6.8], [4.82, 0, 0.20, 6.8]
        ]) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, bd), timberMat);
            curb.position.set(bx, 0.12, bz);
            curb.castShadow = true;
            this.frontFarmGroup.add(curb);
        }
        this.frontFarmGroup.add(farmPlot);
        this.yardGroup.add(this.frontFarmGroup);

        this.kidScarecrowPivot = new THREE.Group();
        this.kidScarecrowPivot.position.set(0.1, 0.14, 0.0);
        this.kidScarecrowPivot.rotation.y = 0.52;
        this.frontFarmGroup.add(this.kidScarecrowPivot);
        this._scarecrowWaveTimer = 0;

        this.scarecrowLabelEl = document.createElement("button");
        this.scarecrowLabelEl.type = "button";
        this.scarecrowLabelEl.className = "char3d-floating-label is-npc";
        this.scarecrowLabelEl.style.display = "none";
        this.scarecrowLabelEl.innerHTML = `<span class="char3d-name">麦田小稻草人</span><span class="char3d-sub">守护家门农田</span>`;
        this.scarecrowLabelEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.walkHeroToPoint(this._makeGroundedVec(-20.5, 43.2), () => {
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
        this.heroCat = new THREE.Group();
        this.elfHeroModel = new THREE.Group();
        this.cloudMentorModel = new THREE.Group();
        this.cloudMentorModel.visible = false;
        this.riderTigerMount = new THREE.Group();
        this.riderTigerMount.visible = false;

        // 1. Demon Hunter Triple-Jump & Glide Spectral Fel-Wings (y8b2k: 让人物可以三段跳，动作模仿魔兽世界的恶魔猎手)
        this.heroJumpStage = 0;
        this._dhFlipTimer = 0;
        this._dhFlipDuration = 0.46;
        this._dhWingFlapTimer = 0;
        this._dhAirBursts = [];
        this.dhSpectralWingsGroup = this._createDemonHunterWingsGroup();
        this.dhSpectralWingsGroup.visible = false;

        // 2. Classic WoW Auto-Walk (~ / · key) & Hearthstone Channeling Cast State + Ground Rune Swirl (85p69 + uvwve)
        this.isAutoWalking = false;
        this.hearthCastState = null;
        this.hearthCastVfxGroup = this._createHearthstoneCastVfxGroup();
        this.hearthCastVfxGroup.visible = false;

        this.heroCat.add(
            this.elfHeroModel,
            this.cloudMentorModel,
            this.riderTigerMount,
            this.dhSpectralWingsGroup,
            this.hearthCastVfxGroup
        );
        this.heroCat.position.copy(this.heroPos);
        this.scene.add(this.heroCat);

        this.heroLabelEl = document.createElement("div");
        this.heroLabelEl.className = "char3d-floating-label is-hero";
        this.heroNameSpan = document.createElement("span");
        this.heroNameSpan.className = "char3d-name";
        this.heroSubSpan = document.createElement("span");
        this.heroSubSpan.className = "char3d-sub";
        const heroHpBar = document.createElement("span");
        heroHpBar.className = "wow-nameplate-hpbar is-player-bar";
        this.heroLabelEl.append(this.heroNameSpan, this.heroSubSpan, heroHpBar);
        this.labelsLayer.appendChild(this.heroLabelEl);

        // Parked Frostsaber Mount on South-Bank Frostsaber Knoll (18.0, y, 40.0)
        const tigerY = getElwynnTerrainHeight(18.0, 40.0);
        this.yardTigerProp = new THREE.Group();
        this.yardTigerProp.position.set(18.0, tigerY, 40.0);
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

        // Plants vs. Zombies 3D Gatling Pea (机枪射手, og70m: 在我站的位置放一个机枪射手)!
        // Default placed right on the protagonist's exact standing coordinate (0.8, y, -2.8), or saved custom standing pose!
        this.gatlingPeaShots = [];
        this.gatlingPeaSplatPuffs = [];
        this.gatlingPeaGroup = this._createPvzGatlingPea3D();
        const initGp = this.initialGatlingPeaPose;
        const gpX = Number.isFinite(Number(initGp?.x)) ? Number(initGp.x) : 0.8;
        const gpZ = Number.isFinite(Number(initGp?.z)) ? Number(initGp.z) : -2.8;
        const gpY = Number.isFinite(Number(initGp?.y))
            ? Number(initGp.y)
            : this._getWalkSurfaceElevation(gpX, gpZ, false);
        const gpYaw = Number.isFinite(Number(initGp?.yaw)) ? Number(initGp.yaw) : -1.15;
        this.gatlingPeaZone = initGp?.zone || this._detectBuildingZone(gpX, gpZ);
        this.gatlingPeaGroup.position.set(gpX, gpY, gpZ);
        this.gatlingPeaGroup.rotation.y = gpYaw;
        this.yardGroup.add(this.gatlingPeaGroup);

        this.gatlingPeaLabelEl = document.createElement("button");
        this.gatlingPeaLabelEl.type = "button";
        this.gatlingPeaLabelEl.className = "char3d-floating-label is-npc has-turnin";
        this.gatlingPeaLabelEl.style.display = "none";
        this.gatlingPeaLabelEl.innerHTML = `<span class="char3d-name">机枪射手</span><span class="char3d-sub">&lt;四管豌豆卫士 · 点击齐射 / 按G移至脚下&gt;</span>`;
        this.gatlingPeaLabelEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.triggerGatlingPeaVolley(8, true);
        });
        this.labelsLayer.appendChild(this.gatlingPeaLabelEl);

        // NPC 1: Illidan Stormrage (伊利丹·怒风, solo without flanking soldiers — ra9e2) inside East Lion's Pride Inn Grand Hall (16.2, 0.44, -36.5)!
        const marshalGroup = new THREE.Group();
        marshalGroup.position.set(16.2, INN_FLOOR_Y, -36.5);
        marshalGroup.rotation.y = 0.38;
        const marshalMarker = buildQuestMarker3D();
        marshalMarker.position.set(0, 3.25, 0);
        marshalGroup.add(marshalMarker);
        this.yardGroup.add(marshalGroup);
        this._registerNpc3D("commander", "yard", marshalGroup, marshalMarker, new THREE.Vector3(18.2, INN_FLOOR_Y, -32.8));

        // NPC 2: Arthas wielding Frostmourne with Original-Game Dynamic Actions & Patrol (阿尔萨斯, 8679g) at Goldshire Central Crossroads (-3.8, y, -11.6)!
        const gx = -3.8;
        const gz = -11.6;
        const gy = getElwynnTerrainHeight(gx, gz);
        const guardGroup = new THREE.Group();
        guardGroup.position.set(gx, gy, gz);
        guardGroup.rotation.y = 0.42;
        const guardMarker = buildQuestMarker3D();
        guardMarker.position.set(0, 2.68, 0);
        guardGroup.add(guardMarker);
        this.yardGroup.add(guardGroup);
        this._registerNpc3D(
            "loremaster",
            "yard",
            guardGroup,
            guardMarker,
            new THREE.Vector3(-2.0, getElwynnTerrainHeight(-2.0, -9.6), -9.6)
        );

        // NPC 3: Priestess of the Moon Tyrande Whisperwind Riding Her White Tiger (骑着老虎的月之女祭司·泰兰德, mqqsp -> -17.0, y, -16.2)!
        const dx = -17.0;
        const dz = -16.2;
        const dy = getElwynnTerrainHeight(dx, dz);
        const dwarfGroup = new THREE.Group();
        dwarfGroup.position.set(dx, dy, dz);
        dwarfGroup.rotation.y = 0.62;
        const dwarfMarker = buildQuestMarker3D();
        dwarfMarker.position.set(0, 3.18, 0);
        dwarfMarker.userData.setMode("gift");
        dwarfGroup.add(dwarfMarker);
        this.yardGroup.add(dwarfGroup);
        this._registerNpc3D(
            "quartermaster",
            "yard",
            dwarfGroup,
            dwarfMarker,
            new THREE.Vector3(-14.8, getElwynnTerrainHeight(-14.8, -14.4), -14.4)
        );

        // All Additional Goldshire & Homestead First-Class Quest NPCs (hltcl: 导师和谁对话就是派发给谁 — zero redirection!)
        this._buildCanonicalGoldshireTownsfolkSlots();
    }

    _spawnFirstClassTownNpc(id, posVec3, rotY, approachVec3, { indoorZone = "", markerY = 2.38 } = {}) {
        const group = new THREE.Group();
        group.position.copy(posVec3);
        group.rotation.y = rotY;
        this.yardGroup.add(group);

        const marker = buildQuestMarker3D();
        marker.position.set(0, markerY, 0);
        group.add(marker);

        this._registerNpc3D(id, "yard", group, marker, approachVec3, indoorZone);
        return group;
    }

    _buildCanonicalGoldshireTownsfolkSlots() {
        // 4. Innkeeper Farley (旅店老板·法雷, id="innkeeper") relocated onto the open tavern floor right in front of the foyer/bar (nquoi)!
        this._townInnkeeperGroup = this._spawnFirstClassTownNpc(
            "innkeeper",
            new THREE.Vector3(24.5, INN_FLOOR_Y, -27.2),
            -0.25,
            new THREE.Vector3(24.2, INN_FLOOR_Y, -24.6),
            { indoorZone: "inn", markerY: 2.36 }
        );
        // 5. Corina Steele (科瑞娜·斯蒂利, id="weaponsmith") relocated out of Blacksmith wall onto the exact road-front spot from user screenshot (tevoa)!
        this._townWeaponsmithGroup = this._spawnFirstClassTownNpc(
            "weaponsmith",
            new THREE.Vector3(-19.8, getElwynnTerrainHeight(-19.8, -12.6), -12.6),
            0.42,
            new THREE.Vector3(-18.4, getElwynnTerrainHeight(-18.4, -11.2), -11.2),
            { markerY: 2.38 }
        );
        // 6. Stormwind Guard (暴风城卫兵, id="guard") standing watch at Goldshire Crossroads
        this._townCrossroadsGuardGroup = this._spawnFirstClassTownNpc(
            "guard",
            new THREE.Vector3(-6.4, getElwynnTerrainHeight(-6.4, -12.6), -12.6),
            0.35,
            new THREE.Vector3(-5.0, getElwynnTerrainHeight(-5.0, -10.8), -10.8),
            { markerY: 2.42 }
        );
        // NOTE (c8srw): Removed Remy ("去掉雷米") per user request!
        // 7. Steward Bodin (博丁, id="bodin") inside South-Bank Manor Home ("我的家")
        const bodinMarker = buildQuestMarker3D();
        bodinMarker.position.set(0, 2.36, 0);
        this.homeChronicleStallGroup.add(bodinMarker);
        this._registerNpc3D(
            "bodin",
            "home",
            this.homeChronicleStallGroup,
            bodinMarker,
            new THREE.Vector3(-20.0, HOME_FLOOR_Y, 64.2),
            "home"
        );
    }

    _registerNpc3D(id, sceneName, group, marker, approachPos, indoorZone = "") {
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "char3d-floating-label is-npc";
        wrap.dataset.npcId = id;

        const nameSpan = document.createElement("span");
        nameSpan.className = "char3d-name";
        const subSpan = document.createElement("span");
        subSpan.className = "char3d-sub";
        const hpBar = document.createElement("span");
        hpBar.className = "wow-nameplate-hpbar";
        wrap.append(nameSpan, subSpan, hpBar);

        wrap.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (this.isNpcInteractLocked?.()) return;
            this.walkToAndInteractNpc(id);
        });
        this.labelsLayer.appendChild(wrap);

        this.npcEntries.set(id, {
            id,
            scene: sceneName,
            indoorZone: indoorZone || (id === "commander" ? "inn" : ""),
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

        const yieldFrame = () => new Promise((resolve) => {
            if (typeof requestAnimationFrame === "function") {
                requestAnimationFrame(() => resolve());
            } else {
                setTimeout(resolve, 0);
            }
        });

        // STAGE 1: Critical Goldshire Crossroads Sightline — hydrate ONLY visible spawn hero, buildings & Crossroads NPCs first!
        await Promise.all([
            // 1. Protagonist Archmage + Aluneth Greatstaff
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
                        enablePointLight: false
                    });
                } catch (err) {
                    console.warn("[wow-models] hero-elf-mage load error:", err);
                }
            })(),

            // 2. Crossroads Wishing Well, Lion's Pride Inn, Blacksmith Forge & River Bridge
            safeLoad("wow-well", { deformable: false, castShadow: true, receiveShadow: true }, (well) => {
                if (this.crossroadsWellGroup) {
                    well.scale.setScalar(1.15);
                    this.crossroadsWellGroup.add(well);
                }
            }),
            safeLoad("goldshire-inn", { castShadow: true, receiveShadow: true }, (inn) => {
                this.innModelGroup = inn;
                this.cabinGroup.add(inn);
                this._applyZoneCutaway(this.activeBuildingZone);
            }),
            safeLoad("goldshire-blacksmith", { castShadow: true, receiveShadow: true }, (smithy) => {
                smithy.scale.set(0.77, 0.54, 0.77);
                smithy.position.set(-25.5, getElwynnTerrainHeight(-24.0, -22.0) - 0.52, -23.5);
                smithy.rotation.y = Math.PI * 0.28;
                this.yardGroup.add(smithy);
            }),
            safeLoad("elwynn-bridge", { castShadow: true, receiveShadow: true }, (bridge) => {
                bridge.scale.set(BRIDGE_SCALE_X, BRIDGE_SCALE_Y, BRIDGE_SCALE_Z);
                bridge.position.set(
                    BRIDGE_CENTER_X - 1.4485 * BRIDGE_SCALE_X,
                    BRIDGE_END_Y - 1.942 * BRIDGE_SCALE_Y,
                    BRIDGE_CENTER_Z + 0.49 * BRIDGE_SCALE_Z
                );
                this.yardGroup.add(bridge);
            }),

            // 3. Immediate Crossroads NPCs (Arthas, Stormwind Guard, Weaponsmith Corina Steele)
            (async () => {
                const entry = this.npcEntries.get("loremaster");
                if (!entry) return;
                try {
                    const arthas = await reg.instantiate("npc-arthas-lichking", { deformable: true });
                    arthas.scale.setScalar(1.08);
                    arthas.traverse((c) => {
                        if (c.isMesh) c.userData.npcId = "loremaster";
                    });
                    this.arthasNpcMesh = arthas;
                    this._arthasDirector = {
                        phaseIdx: 0,
                        timer: 3.2,
                        homeX: -3.6,
                        homeZ: -11.2,
                        patrolX: -4.4,
                        patrolZ: -8.6
                    };
                    entry.group.add(arthas);
                } catch (err) {
                    console.warn("[wow-models] arthas-lichking error:", err);
                }
            })(),
            safeLoad("npc-stormwind-guard", { deformable: false }, (m) => {
                if (this._townCrossroadsGuardGroup) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "guard"; });
                    this._townCrossroadsGuardGroup.add(m);
                }
            }),
            safeLoad("npc-female-guard-b", { deformable: false }, (m) => {
                if (this._townWeaponsmithGroup) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "weaponsmith"; });
                    this._townWeaponsmithGroup.add(m);
                }
            })
        ]);

        await yieldFrame();

        // STAGE 2A: Secondary Town NPCs, Cloud Mentor & Tiger Mounts
        await Promise.all([
            (async () => {
                const entry = this.npcEntries.get("quartermaster");
                if (!entry) return;
                try {
                    const [whiteTiger, tyrande] = await Promise.all([
                        reg.instantiate("king-bangalash", { deformable: true }),
                        reg.instantiate("npc-tyrande", { deformable: true })
                    ]);
                    whiteTiger.scale.setScalar(1.04);
                    whiteTiger.traverse((c) => {
                        if (c.isMesh) {
                            c.userData.npcId = "quartermaster";
                            if (c.material) {
                                c.material = c.material.clone();
                                c.material.emissive = new THREE.Color(0x475569);
                                c.material.emissiveIntensity = 0.36;
                            }
                        }
                    });
                    tyrande.scale.setScalar(0.96);
                    tyrande.traverse((c) => {
                        if (c.isMesh) c.userData.npcId = "quartermaster";
                    });

                    const riderHolder = new THREE.Group();
                    riderHolder.position.set(0, 1.24, -0.26);
                    riderHolder.add(tyrande);

                    entry.group.add(whiteTiger, riderHolder);
                    this.tyrandeTigerMesh = whiteTiger;
                    this.tyrandeNpcMesh = tyrande;
                    this.tyrandeRiderHolder = riderHolder;
                    this._tyrandeRoarTimer = 9.5;
                } catch (err) {
                    console.warn("[wow-models] tyrande riding tiger error:", err);
                }
            })(),
            safeLoad("wow-treasure-chest", { deformable: false, castShadow: false }, (chest) => {
                const entry = this.npcEntries.get("quartermaster");
                if (entry) {
                    chest.scale.setScalar(0.82);
                    chest.position.set(1.45, 0.0, 0.35);
                    chest.rotation.y = -0.35;
                    chest.traverse((c) => { if (c.isMesh) c.userData.npcId = "quartermaster"; });
                    entry.group.add(chest);
                }
            }),
            safeLoad("npc-merchant-bodin", { deformable: false }, (m) => {
                if (this._townInnkeeperGroup) {
                    m.traverse((c) => { if (c.isMesh) c.userData.npcId = "innkeeper"; });
                    this._townInnkeeperGroup.add(m);
                }
            }),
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
                        enablePointLight: false
                    });
                } catch (err) {
                    console.warn("[wow-models] mentor-archmage load error:", err);
                }
            })(),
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
            })
        ]);

        await yieldFrame();

        // STAGE 2B: Indoor Lion's Pride Inn Commander (Illidan), West Buildings & South-Bank Manor Home Interior
        await Promise.all([
            (async () => {
                const entry = this.npcEntries.get("commander");
                if (!entry) return;
                try {
                    const [illidan, glaiveR, glaiveL] = await Promise.all([
                        reg.instantiate("npc-illidan", { deformable: true }),
                        reg.instantiate("wow-illidan-glaive", { deformable: false, castShadow: false }),
                        reg.instantiate("wow-illidan-glaive", { deformable: false, castShadow: false })
                    ]);
                    illidan.scale.setScalar(0.56);

                    const styleAndMountGlaive = (glaiveMesh, socket, sideSign) => {
                        if (!glaiveMesh || !socket) return;
                        glaiveMesh.traverse((c) => {
                            if (c.isMesh && c.material) {
                                c.material = c.material.clone();
                                c.material.emissive = new THREE.Color(0x22c55e);
                                c.material.emissiveIntensity = 0.55;
                                c.material.roughness = 0.32;
                                c.material.metalness = 0.45;
                            }
                        });
                        const gripPivot = new THREE.Group();
                        glaiveMesh.position.set(0, -0.92, 0);
                        gripPivot.add(glaiveMesh);
                        gripPivot.scale.setScalar(1.18);
                        gripPivot.rotation.set(0.18, sideSign * 0.25, sideSign * 1.42);
                        socket.add(gripPivot);
                    };
                    styleAndMountGlaive(glaiveR, illidan.userData?.attachments?.handRight, 1);
                    styleAndMountGlaive(glaiveL, illidan.userData?.attachments?.handLeft, -1);

                    illidan.traverse((c) => {
                        if (c.isMesh) c.userData.npcId = "commander";
                    });
                    this.illidanNpcMesh = illidan;
                    this._illidanAnimState = { timer: 3.4, stepIdx: 0 };
                    entry.group.add(illidan);
                } catch (err) {
                    console.warn("[wow-models] commander illidan error:", err);
                }
            })(),
            safeLoad("human-twostory", { castShadow: true, receiveShadow: true }, (home) => {
                this.homeModelGroup = home;
                this.homeGroup.add(home);
                this._applyZoneCutaway(this.activeBuildingZone);
            }),
            safeLoad("human-twostory", { castShadow: false, receiveShadow: true }, (westHouse) => {
                westHouse.scale.set(0.82, 0.74, 0.82);
                westHouse.position.set(-68.0, getElwynnTerrainHeight(-60.0, -32.0) + 0.37, -36.0);
                westHouse.rotation.y = Math.PI / 2;
                this.yardGroup.add(westHouse);
            }),
            safeLoad("elwynn-guardtower", { castShadow: false, receiveShadow: true }, (tower) => {
                tower.scale.set(0.455, 0.32, 0.455);
                tower.position.set(-74.0, getElwynnTerrainHeight(-74.0, -66.0), -66.0);
                tower.rotation.y = 0.65;
                this.yardGroup.add(tower);
            }),
            safeLoad("npc-merchant-bodin", { deformable: false, castShadow: false }, (m) => {
                m.scale.setScalar(1.0);
                m.traverse((c) => { if (c.isMesh) c.userData.npcId = "bodin"; });
                this.homeChronicleStallGroup.add(m);
            }),
            safeLoad("wow-inn-table", { deformable: false, castShadow: false }, (tbl) => {
                tbl.scale.setScalar(0.62);
                tbl.position.set(0, 0, 1.05);
                tbl.traverse((c) => { if (c.isMesh) c.userData.npcId = "bodin"; });
                this.homeChronicleStallGroup.add(tbl);
            }),
            safeLoad("wow-bookshelf", { deformable: false, castShadow: false }, (shelf) => {
                shelf.scale.setScalar(0.95);
                shelf.position.set(-1.85, 0, -0.35);
                shelf.traverse((c) => { if (c.isMesh) c.userData.homeAction = "calendar"; });
                this.homeChronicleStallGroup.add(shelf);
            }),
            safeLoad("wow-inn-bed", { deformable: false, castShadow: false }, (bed) => {
                bed.scale.setScalar(0.76);
                bed.traverse((c) => { if (c.isMesh) c.userData.homeAction = "chair"; });
                this.homeChairGroup.add(bed);
            }),
            safeLoad("wow-noble-chair", { deformable: false, castShadow: false }, (chair) => {
                chair.scale.setScalar(0.70);
                chair.position.set(-1.95, 0, -0.45);
                chair.rotation.y = 0.42;
                chair.traverse((c) => { if (c.isMesh) c.userData.homeAction = "chair"; });
                this.homeChairGroup.add(chair);
            }),
            safeLoad("wow-rug-01", { deformable: false, castShadow: false, receiveShadow: false }, (rug) => {
                rug.scale.setScalar(0.95);
                rug.position.y = 0.015;
                rug.traverse((c) => { if (c.isMesh) c.userData.homeAction = "cat"; });
                this.homeCatGroup.add(rug);
            }),
            safeLoad("king-bangalash", { deformable: true, castShadow: false }, (tigerKing) => {
                tigerKing.scale.setScalar(0.96);
                tigerKing.position.y = 0.03;
                tigerKing.traverse((c) => {
                    if (c.isMesh) {
                        c.userData.homeAction = "cat";
                        if (c.material) {
                            c.material = c.material.clone();
                            c.material.emissive = new THREE.Color(0x525864);
                            c.material.emissiveIntensity = 0.42;
                            c.material.roughness = 0.65;
                        }
                    }
                });
                this.homeCatMesh = tigerKing;
                this.homeCatGroup.add(tigerKing);
            }),
            safeLoad("wow-mage-crystal", { deformable: false, castShadow: false }, (crystal) => {
                crystal.scale.setScalar(0.98);
                crystal.traverse((c) => { if (c.isMesh) c.userData.homeAction = "attributes"; });
                this.homeCrystalMesh = crystal;
                this.homeAltarGroup.add(crystal);
            }),
            safeLoad("wow-rug-01", { deformable: false, castShadow: false, receiveShadow: false }, (altarRug) => {
                altarRug.scale.setScalar(1.05);
                altarRug.position.y = 0.015;
                altarRug.traverse((c) => { if (c.isMesh) c.userData.homeAction = "attributes"; });
                this.homeAltarGroup.add(altarRug);
            })
        ]);

        await yieldFrame();

        // STAGE 2C: Farm Props, Roadside Lampposts/Fences & Distant Woodland Groves (lightweight shadow-free instances!)
        await Promise.all([
            this._populateFrontDoorFarmAndKidScarecrow(),
            this._populateAuthenticElwynnEnvironment()
        ]);
    }

    async _populateFrontDoorFarmAndKidScarecrow() {
        if (!this.frontFarmGroup || !this.modelRegistry) return;
        const reg = this.modelRegistry;

        try {
            const kidCrow = await reg.instantiate("wow-kid-scarecrow");
            kidCrow.scale.setScalar(0.38);
            kidCrow.traverse((c) => {
                if (c.isMesh) c.userData.isKidScarecrow = true;
            });
            this.kidScarecrowPivot.add(kidCrow);
        } catch (_) {}

        try {
            for (const [wx, wz, rot] of [[-2.1, -1.0, 0.1], [2.1, -0.9, -0.2], [-2.0, 1.3, 0.4], [2.0, 1.2, -0.3]]) {
                const wheat = await reg.instantiate("wow-wheat");
                wheat.scale.set(0.11, 0.32, 0.095);
                wheat.position.set(wx, 0.14, wz);
                wheat.rotation.y = rot;
                this.frontFarmGroup.add(wheat);
            }
        } catch (_) {}

        try {
            for (const [cx, cz, sc] of [
                [-3.9, -2.5, 0.54], [-2.6, -2.6, 0.58], [-1.2, -2.5, 0.52],
                [1.4, -2.6, 0.56], [2.9, -2.5, 0.54], [-4.0, -0.6, 0.52], [-3.9, 1.4, 0.56]
            ]) {
                const corn = await reg.instantiate("wow-corn");
                corn.scale.setScalar(sc);
                corn.position.set(cx, 0.14, cz);
                corn.rotation.y = cx * 0.8;
                this.frontFarmGroup.add(corn);
            }
        } catch (_) {}

        try {
            for (const [px, pz, sc] of [[-1.15, 1.15, 0.34], [1.25, 1.35, 0.38], [-2.85, 2.15, 0.32], [2.95, 2.05, 0.36]]) {
                const pmp = await reg.instantiate("wow-pumpkin");
                pmp.scale.setScalar(sc);
                pmp.position.set(px, 0.24, pz);
                pmp.rotation.y = px * 1.4;
                this.frontFarmGroup.add(pmp);
            }
        } catch (_) {}

        try {
            for (const [fx, fz, ry] of [[0.6, -3.65, 0.0], [-4.95, -0.1, Math.PI / 2]]) {
                const fenceSec = await this._instantiateCompleteFenceSection(reg, 1);
                fenceSec.scale.setScalar(1.06);
                fenceSec.position.set(fx, 0.0, fz);
                fenceSec.rotation.y = ry;
                this.frontFarmGroup.add(fenceSec);
            }
        } catch (_) {}
    }

    /**
     * Assembles a 100% Complete Multi-Post Blizzard Elwynn Wooden Fence Section (69slr: 修复栏杆只有一半缺尾柱的问题):
     * In Blizzard's `elwynn-fence.wmesh` (`elwynnfence01.m2`), `children[0]` is ONE vertical post at X=0 and
     * `children[1]` is the 3.00m double horizontal rails extending to X=-3.04m without an end post!
     * This helper snaps `numSpans` (1 or 2) spans flush at 3.00m pitch AND caps the open tail end with a cloned
     * Blizzard vertical post (`children[0]`), centered around local X=0 so EVERY fence section has full posts at BOTH ends!
     */
    async _instantiateCompleteFenceSection(reg, numSpans = 2) {
        const section = new THREE.Group();
        const totalLen = numSpans * 3.0;
        const startX = totalLen * 0.5;
        let postTemplate = null;

        for (let s = 0; s < numSpans; s++) {
            const seg = await reg.instantiate("elwynn-fence", { castShadow: false, receiveShadow: false });
            seg.position.x = startX - s * 3.0;
            if (!postTemplate && seg.children[0]) {
                postTemplate = seg.children[0];
            }
            section.add(seg);
        }
        // Cap the open -X rail end with a matching vertical Blizzard wooden post so zero rails ever dangle in thin air!
        if (postTemplate) {
            const endPost = postTemplate.clone();
            endPost.position.x = startX - totalLen;
            section.add(endPost);
        }
        section.userData.isCompleteFenceSection = true;
        section.userData.fenceSpans = numSpans;
        return section;
    }

    async _populateAuthenticElwynnEnvironment() {
        const reg = this.modelRegistry;

        try {
            const sign = await reg.instantiate("goldshire-sign");
            sign.scale.setScalar(2.6);
            sign.position.set(-0.6, getElwynnTerrainHeight(-0.6, -11.4) + 1.0, -11.4);
            const signPost = new THREE.Mesh(
                new THREE.CylinderGeometry(0.09, 0.11, 2.4, 10),
                new THREE.MeshStandardMaterial({ color: 0x4b2e16, roughness: 0.8 })
            );
            signPost.position.set(-0.6, getElwynnTerrainHeight(-0.6, -11.4) + 1.2, -11.4);
            this.yardGroup.add(signPost, sign);
        } catch (_) {}

        const isStrictlyOnDryLand = (px, pz, margin = 4.8) => {
            if (Math.abs(pz - getCrystalbrookCenterZ(px)) < getRiverHalfWidth(px) + margin) return false;
            if (Math.hypot((px - 106.0) / (30.0 + margin), (pz + 38.0) / (21.0 + margin)) < 1.05) return false;
            if (getElwynnTerrainHeight(px, pz) < WATER_SURFACE_Y + 0.65) return false;
            return true;
        };

        // Helper ensuring roadside lampposts & intermittent fences NEVER overlap road pavement, intersections, doorways, or NPCs!
        const isCleanRoadsideSpot = (px, pz, roadClearExtra = 0.55) => {
            if (!isStrictlyOnDryLand(px, pz, 2.2)) return false;
            // Keep Goldshire Central Crossroads & Wishing Well open
            if (Math.hypot(px - 0.5, pz + 9.8) < 9.2) return false;
            if (Math.hypot(px - 5.2, pz + 5.8) < 6.4) return false;
            // Keep Bridge approaches clear
            if (Math.abs(px - 2.0) < 7.0 && pz > -2.5 && pz < 34.5) return false;
            // Keep Building footprints & front doorways unobstructed
            if (px > 0.5 && px < 41.0 && pz > -78.0 && pz < -10.8) return false; // Lion's Pride Inn & North Porch
            if (Math.hypot(px - 25.0, pz + 12.5) < 6.5) return false; // Inn doorway approach
            if (px > -34.0 && px < -13.5 && pz > -32.0 && pz < -11.8) return false; // Blacksmith Forge & yard
            if (px > -77.0 && px < -46.5 && pz > -49.5 && pz < -15.5) return false; // West Goldshire Cottage
            if (px > -47.0 && px < -9.5 && pz > 34.5 && pz < 82.0) return false; // South-Bank Manor Home & Farm
            // Must not intrude onto ANY road pavement (including cross-roads at junctions!)
            for (const sp of this._roadSamplePoints || []) {
                if (Math.hypot(px - sp.pt.x, pz - sp.pt.z) < sp.halfW + roadClearExtra) {
                    return false;
                }
            }
            // Keep clear of all NPC standing positions
            for (const entry of this.npcEntries.values()) {
                if (Math.hypot(px - entry.group.position.x, pz - entry.group.position.z) < 3.4) {
                    return false;
                }
            }
            return true;
        };

        // 1. Roadside Streetlamps Along Both Sides of Goldshire & Elwynn Roads (d0hzg: 路灯放到道路两旁)!
        const placedLamps = [];
        try {
            for (let ri = 0; ri < (this._roadCurves || []).length; ri++) {
                const rc = this._roadCurves[ri];
                const maxD = Math.min(rc.totalLen - 4.0, 175.0);
                const stepD = 18.0;
                let pairIdx = 0;
                for (let d = 8.0; d <= maxD; d += stepD) {
                    const t = Math.max(0.01, Math.min(0.99, d / rc.totalLen));
                    const pt = rc.curve.getPoint(t);
                    if (Math.hypot(pt.x - 0.5, pt.z + 9.8) > 185.0) continue;
                    const tan = rc.curve.getTangent(t);
                    const perp = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

                    // Place lamps along both sides of the road (paired near town hub, alternating further out)
                    const sides = Math.hypot(pt.x - 0.5, pt.z + 9.8) < 78.0
                        ? [-1, 1]
                        : [pairIdx % 2 === 0 ? -1 : 1];
                    pairIdx++;

                    for (const side of sides) {
                        const off = rc.halfW + 0.92;
                        const lx = pt.x + perp.x * off * side;
                        const lz = pt.z + perp.z * off * side;
                        if (!isCleanRoadsideSpot(lx, lz, 0.48)) continue;
                        // Opposite-side paired lamps across the road are ~6.2m apart; keep >= 4.8m min spacing so both left & right sides light up!
                        if (placedLamps.some(([ox, oz]) => Math.hypot(lx - ox, lz - oz) < 4.8)) continue;

                        const lamp = await reg.instantiate("elwynn-lamppost", { castShadow: false, receiveShadow: false });
                        lamp.scale.setScalar(0.96);
                        const ly = getElwynnTerrainHeight(lx, lz);
                        lamp.position.set(lx, ly, lz);
                        // Orient local -X hanging lantern arm INWARD toward the road center!
                        const inX = -perp.x * side;
                        const inZ = -perp.z * side;
                        lamp.rotation.y = Math.atan2(inZ, -inX);
                        this.yardGroup.add(lamp);
                        placedLamps.push([lx, lz]);
                    }
                }
            }
        } catch (_) {}

        // 2. Complete Multi-Post Wooden Fence Sections Intermittently Along Both Sides of the Roads (pg5wd + 69slr)!
        // Each section is a COMPLETE 2-span (3-post, 6.0m) closed fence unit — NEVER a single-post half-fence!
        const placedFences = [];
        try {
            for (let ri = 0; ri < (this._roadCurves || []).length; ri++) {
                const rc = this._roadCurves[ri];
                const maxD = Math.min(rc.totalLen - 6.0, 210.0);
                // Step every 16m along each road so complete 6m 3-post fence sections alternate cleanly with 10m open meadow gaps!
                let secIdx = 0;
                for (let d = 12.0; d <= maxD; d += 16.0) {
                    secIdx++;
                    const t = Math.max(0.02, Math.min(0.98, d / rc.totalLen));
                    const pt = rc.curve.getPoint(t);
                    if (Math.hypot(pt.x - 0.5, pt.z + 9.8) > 215.0) continue;
                    const tan = rc.curve.getTangent(t);
                    const perp = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
                    const roadYaw = Math.atan2(-tan.z, tan.x);

                    for (const side of [-1, 1]) {
                        // Natural intermittent rhythm along both sides of the road
                        if ((secIdx + (side > 0 ? 1 : 0) + ri) % 3 === 2) continue;

                        const off = rc.halfW + 1.22;
                        const cx = pt.x + perp.x * off * side;
                        const cz = pt.z + perp.z * off * side;
                        const headX = cx + tan.x * 3.0;
                        const headZ = cz + tan.z * 3.0;
                        const tailX = cx - tan.x * 3.0;
                        const tailZ = cz - tan.z * 3.0;

                        if (
                            !isCleanRoadsideSpot(cx, cz, 0.65) ||
                            !isCleanRoadsideSpot(headX, headZ, 0.65) ||
                            !isCleanRoadsideSpot(tailX, tailZ, 0.65)
                        ) {
                            continue;
                        }
                        if (placedLamps.some(([lx, lz]) => Math.hypot(cx - lx, cz - lz) < 3.4 || Math.hypot(headX - lx, headZ - lz) < 1.6 || Math.hypot(tailX - lx, tailZ - lz) < 1.6)) {
                            continue;
                        }
                        if (placedFences.some(([ox, oz]) => Math.hypot(cx - ox, cz - oz) < 7.2)) {
                            continue;
                        }

                        const fenceSec = await this._instantiateCompleteFenceSection(reg, 2);
                        fenceSec.scale.setScalar(1.0);
                        const groundY = Math.min(
                            getElwynnTerrainHeight(cx, cz),
                            getElwynnTerrainHeight(headX, headZ),
                            getElwynnTerrainHeight(tailX, tailZ)
                        );
                        fenceSec.position.set(cx, groundY - 0.03, cz);
                        fenceSec.rotation.y = roadYaw;
                        this.yardGroup.add(fenceSec);
                        placedFences.push([cx, cz]);
                    }
                }
            }
        } catch (_) {}

        // Broadleaf Canopy Trees placed strictly on dry land outside Goldshire buildings, Crystal Lake & 5x River (5wr5f)!
        const oakSpots = [
            [-78.0, -28.0, 0.36, 0], [-74.0, -48.0, 0.38, 1], [-22.0, -56.0, 0.34, 1],
            [54.0, -54.0, 0.36, 1], [66.0, -20.0, 0.34, 0], [74.0, 56.0, 0.34, 1],
            [52.0, 56.0, 0.34, 0], [32.0, 68.0, 0.36, 1], [8.0, 74.0, 0.36, 0],
            [-74.0, 52.0, 0.38, 1], [-72.0, 82.0, 0.38, 0], [-26.0, 104.0, 0.38, 1],
            [22.0, 96.0, 0.38, 0]
        ];
        for (const [tx, tz, sc, variant] of oakSpots) {
            if (!isStrictlyOnDryLand(tx, tz, 5.2)) continue;
            try {
                const tree = await reg.instantiate(
                    variant === 0 ? "elwynn-tree-01" : "elwynn-tree-02",
                    { castShadow: false, receiveShadow: false }
                );
                tree.scale.setScalar(sc);
                tree.position.set(tx, getElwynnTerrainHeight(tx, tz) - 0.18, tz);
                tree.rotation.y = (tx * 0.7 + tz * 0.3) % (Math.PI * 2);
                this.yardGroup.add(tree);
            } catch (_) {}
        }

        // Fir Perimeter on West/North/South Ridges (100% dry land & leaving East ocean/mountain vista open!)
        for (let i = 0; i < 26; i++) {
            const ang = (i / 26) * Math.PI * 2;
            const r = 118 + (i % 3) * 10;
            const fx = Math.cos(ang) * r;
            const fz = Math.sin(ang) * r;
            if (fx > 76.0) continue; // Keep East Crystal Lake, Wetlands Ocean & Snow Mountain Vista 100% unobstructed!
            if (!isStrictlyOnDryLand(fx, fz, 6.0)) continue;
            if (fx > -72 && fx < 52 && fz > -136 && fz < 6) continue;
            try {
                const fir = await reg.instantiate("elwynn-fir-01", { castShadow: false, receiveShadow: false });
                const sc = 0.44 + (i % 3) * 0.08;
                fir.scale.setScalar(sc);
                fir.position.set(fx, getElwynnTerrainHeight(fx, fz) - 0.2, fz);
                fir.rotation.y = i * 1.1;
                this.yardGroup.add(fir);
            } catch (_) {}
        }

        const rockSpots = [
            [-14.5, 2.2, 0.28], [16.5, 2.0, 0.26], [-16.5, 31.0, 0.28], [19.5, 31.2, 0.26],
            [215.0, -24.0, 0.38], [220.0, 38.0, 0.40], [64.0, -32.0, 0.32], [62.0, -4.0, 0.30],
            [505.0, 28.0, 0.44], [538.0, 55.0, 0.42]
        ];
        for (const [rx, rz, sc] of rockSpots) {
            try {
                const rock = await reg.instantiate("elwynn-rock-01", { castShadow: false, receiveShadow: false });
                rock.scale.setScalar(sc);
                rock.position.set(rx, getElwynnTerrainHeight(rx, rz) - 0.12, rz);
                rock.rotation.y = rx * 0.9;
                this.yardGroup.add(rock);
            } catch (_) {}
        }

        // 10x Continental Woodland Groves & Wetlands Emerald Isle Trees (fast cloned instances across +-1350m!)
        try {
            const [oakProtoA, oakProtoB, firProto] = await Promise.all([
                reg.instantiate("elwynn-tree-01", { castShadow: false, receiveShadow: false }),
                reg.instantiate("elwynn-tree-02", { castShadow: false, receiveShadow: false }),
                reg.instantiate("elwynn-fir-01", { castShadow: false, receiveShadow: false })
            ]);
            // Walkable Wetlands Emerald Isle Grove at (520, 42)
            for (const [ix, iz, sc, isFir] of [
                [512, 36, 0.38, false], [528, 48, 0.40, false], [522, 26, 0.46, true], [506, 54, 0.44, true]
            ]) {
                const t = (isFir ? firProto : oakProtoA).clone();
                t.scale.setScalar(sc);
                t.position.set(ix, getElwynnTerrainHeight(ix, iz) - 0.18, iz);
                t.rotation.y = ix * 0.5;
                this.yardGroup.add(t);
            }
            // Scenic Woodland Clusters across Westfall, Northshire & Duskwood 10x Expanse
            const rings = this.isSoftwareWebGL ? [360, 920] : [240, 440, 720, 1050, 1340];
            let seed = 1;
            for (const rad of rings) {
                const count = this.isSoftwareWebGL ? 4 : 18;
                for (let k = 0; k < count; k++) {
                    seed = (seed * 48271) % 2147483647;
                    const ang = (k / count) * Math.PI * 2 + (seed % 100) * 0.004;
                    const wx = Math.cos(ang) * rad;
                    const wz = Math.sin(ang) * rad;
                    if (wx > getWetlandsCoastlineX(wz) - 32.0) continue; // Keep beach & ocean vista open!
                    if (!isStrictlyOnDryLand(wx, wz, 14.0)) continue;
                    if (Math.abs(wx) < 18.0 || Math.abs(wz + 12.0) < 18.0) continue; // Keep grand highways clear!
                    const proto = k % 3 === 0 ? firProto : (k % 2 === 0 ? oakProtoA : oakProtoB);
                    const t = proto.clone();
                    const sc = (k % 3 === 0 ? 0.52 : 0.42) + (k % 4) * 0.05;
                    t.scale.setScalar(sc);
                    t.position.set(wx, getElwynnTerrainHeight(wx, wz) - 0.20, wz);
                    t.rotation.y = (k * 1.7 + rad * 0.1) % (Math.PI * 2);
                    this.yardGroup.add(t);
                }
            }
        } catch (_) {}
    }

    _buildClickIndicator() {
        const ringGeo = new THREE.RingGeometry(0.24, 0.40, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0 });
        this.clickRing = new THREE.Mesh(ringGeo, ringMat);
        this.clickRing.rotation.x = -Math.PI / 2;
        this.scene.add(this.clickRing);
        this._clickRingAge = 99;
    }

    /* ================= World of Warcraft Druid Shapeshift VFX (德鲁伊变身特效) ================= */

    _triggerDruidShapeshiftVfx() {
        this._shapeshiftTimer = this._shapeshiftDuration;
        this.onShapeshift?.();

        const root = new THREE.Group();
        root.position.set(this.heroPos.x, this.heroPos.y + this.heroJumpY, this.heroPos.z);

        // 1. Rising Emerald Nature Cyclone Ring & Astral Gold Cyclone Ring
        const ringMatGreen = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const ringMatGold = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.88,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 10, 36), ringMatGreen);
        ring1.rotation.x = Math.PI / 2;
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.038, 10, 32), ringMatGold);
        ring2.rotation.x = Math.PI / 2 + 0.22;

        // 2. Central Astral Emerald Bloom Column Sprite
        const auraSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: getArcaneRadialGlowTexture(),
                color: 0x4ade80,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        auraSprite.position.y = 1.05;
        auraSprite.scale.set(2.8, 3.2, 2.8);

        // 3. 18 Swirling Druid Emerald Leaves & Golden Runes spiraling upward!
        const leaves = [];
        for (let i = 0; i < 18; i++) {
            const isLeaf = i % 2 === 0;
            const leafMat = new THREE.MeshBasicMaterial({
                color: isLeaf ? 0x22c55e : 0xfacc15,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const leafGeo = isLeaf
                ? new THREE.CircleGeometry(0.11, 4) // Diamond emerald leaf!
                : new THREE.OctahedronGeometry(0.068, 0);
            const leaf = new THREE.Mesh(leafGeo, leafMat);
            const baseAng = (i / 18) * Math.PI * 2;
            const baseR = 0.45 + (i % 3) * 0.24;
            const baseY = 0.15 + (i / 18) * 1.4;
            root.add(leaf);
            leaves.push({ mesh: leaf, baseAng, baseR, baseY, spinSpeed: 6.5 + (i % 4) * 1.4 });
        }

        const flashLight = new THREE.PointLight(0x4ade80, 3.6, 9.0, 1.3);
        flashLight.position.y = 1.2;

        root.add(ring1, ring2, auraSprite, flashLight);
        this.scene.add(root);

        this.shapeshiftEffects.push({
            root,
            ring1,
            ring2,
            auraSprite,
            leaves,
            flashLight,
            age: 0,
            maxAge: 0.85
        });
    }

    /* ================= 2x Building Spatial Zones, Coplanar Bridge & 5x River/Sea Swimming ================= */

    _isInsideInnWalkable(x, z) {
        if (x >= 23.50 && x <= 28.50 && z >= -28.0 && z <= -9.5) return true;   // Front Porch & North-South Entrance Vestibule
        if (x >= 18.75 && x <= 28.50 && z >= -28.05 && z <= -23.35) return true; // Inner Foyer West-Turn Archway
        if (x >= 3.05 && x <= 33.95 && z >= -65.9 && z <= -23.35) return true;   // Grand Tavern Common Room
        return false;
    }

    _isInsideHomeWalkable(x, z) {
        if (x >= -21.70 && x <= -18.30 && z >= 44.8 && z <= 52.0) return true;  // North Open Front Doorway Corridor
        if (x >= -27.20 && x <= -12.80 && z >= 49.35 && z <= 79.45) return true; // East Entry Hall & South Back Parlor
        if (x >= -43.30 && x <= -28.40 && z >= 49.35 && z <= 64.65) return true; // West Living Room (respecting X=-27.85 partition wall!)
        if (x >= -29.25 && x <= -26.45 && z >= 59.15 && z <= 63.45) return true; // Open Interior Archway at Z=59.2..63.5!
        return false;
    }

    _detectBuildingZone(x, z) {
        if (z <= -13.1 && this._isInsideInnWalkable(x, z)) {
            return "inn";
        }
        if (z >= 48.2 && this._isInsideHomeWalkable(x, z)) {
            return "home";
        }
        return "yard";
    }

    _isOnBridgeSpan(x, z) {
        return (
            Math.abs(x - BRIDGE_CENTER_X) <= BRIDGE_HALF_WALK_X &&
            z >= BRIDGE_CENTER_Z - BRIDGE_HALF_SPAN_Z &&
            z <= BRIDGE_CENTER_Z + BRIDGE_HALF_SPAN_Z
        );
    }

    _getBridgeDeckElevation(z) {
        const norm = Math.max(-1, Math.min(1, (z - BRIDGE_CENTER_Z) / BRIDGE_HALF_SPAN_Z));
        return BRIDGE_END_Y + Math.cos(norm * (Math.PI / 2)) * BRIDGE_ARCH_RISE;
    }

    _getWalkSurfaceElevation(x, z, allowUnderBridge = false) {
        // 1. Inside 2x Lion's Pride Inn (floor Y = 0.88m, smooth porch step ramp z = -10.4..-14.0)
        if (this._isInsideInnWalkable(x, z) && z <= -10.4) {
            if (z > -14.0) {
                const t = (-10.4 - z) / 3.6;
                return t * INN_FLOOR_Y;
            }
            return INN_FLOOR_Y;
        }
        // 2. Inside 2x South-Bank Two-Story Manor Home (floor Y = 0.76m)
        if (this._isInsideHomeWalkable(x, z) && z >= 47.2) {
            return HOME_FLOOR_Y;
        }
        // 3. Across Coplanar 3D Stone & Plank Bridge (unless currently swimming underneath the bridge arches!)
        if (!allowUnderBridge && this._isOnBridgeSpan(x, z)) {
            return this._getBridgeDeckElevation(z);
        }
        // 4. Continuous 3D Rolling Terrain (including -2.85m riverbed & -3.15m Great Sea seabed for swimming!)
        return getElwynnTerrainHeight(x, z);
    }

    _applyZoneCutaway(zone) {
        // NOTE (8rgu1): Keep 100% of ALL building walls, windows, ceilings, rafters & floors intact (visible = true)
        // just like the real World of Warcraft client — never rip off upper walls/roofs into jagged half-walls!
        // Our 3D Spring-Arm Camera Raycaster automatically pulls the camera inside the building rooms with zero wall clipping!
        const inInn = zone === "inn";
        const inHome = zone === "home";
        if (this.innHearthLight) this.innHearthLight.visible = inInn;
        if (this.innHallLight) this.innHallLight.visible = inInn;
        if (this.homeHallLight) this.homeHallLight.visible = inHome;
        if (this.innModelGroup) {
            for (const m of this.innModelGroup.userData.allMeshes || []) {
                m.visible = true;
            }
        }
        if (this.homeModelGroup) {
            for (const m of this.homeModelGroup.userData.allMeshes || []) {
                m.visible = true;
            }
        }
    }

    _updateDynamicWallCutaway(_zone, _focusX, _focusY, _focusZ) {
        // Intentionally keep all interior roomwall_* groups visible so rooms never vanish when stepping across doorways (8rgu1)!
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
        // 10x Expanded Walkable & Swimmable Continent Bounds: 3000m x 2900m (-1450..+1550m, 10x linear / 100x area)!
        let nx = Math.max(-1450.0, Math.min(1550.0, x));
        let nz = Math.max(-1450.0, Math.min(1450.0, z));

        // Canonical East Goldshire 2x-Area Lion's Pride Inn Hollow Walk-In Rectangles (true L-turn from Foyer -> Main Tavern Hall!)
        const innRects = [
            [23.55, 28.45, -27.9, -9.6],  // 2x-Area Front Porch & North-South Entrance Vestibule (stops cleanly before north foyer wall Z=-28.8!)
            [18.80, 28.45, -28.0, -23.4], // 2x-Area Inner Foyer West-Turn Archway into Main Tavern Hall
            [3.10, 33.90, -65.8, -23.4]   // 2x-Area Main Tavern Common Room (matches exact WMO interior walls!)
        ];
        const homeRects = [
            [-21.65, -18.35, 44.8, 52.0],   // 2x-Area North Open Front Doorway Corridor (center X = -20.0)
            [-27.15, -12.85, 49.4, 79.4],   // 2x-Area East Entry Hall & South Back Parlor
            [-43.25, -28.45, 49.4, 64.6],   // 2x-Area West Living Room
            [-29.20, -26.50, 59.2, 63.4]    // 2x-Area Open Interior Doorway Arch between Entry Hall & West Living Room!
        ];

        // 1. Hollow Walk-In Collision for East Goldshire 2x-Area Lion's Pride Inn
        const inInnOuterBox = nx > 1.2 && nx < 38.2 && nz > -95.0 && nz < -11.6;
        const wasInsideInn = this._isInsideInnWalkable(this.heroPos.x, this.heroPos.z) && this.heroPos.z < -12.2;
        if (wasInsideInn && !this._isInsideInnWalkable(nx, nz)) {
            if (!(nx >= 23.4 && nx <= 28.6 && nz >= -12.2)) {
                [nx, nz] = this._clampPointToRectList(nx, nz, innRects);
            }
        } else if (!wasInsideInn && inInnOuterBox && !this._isInsideInnWalkable(nx, nz)) {
            if (fromClick) {
                nx = 18.2;
                nz = -32.8;
            } else {
                if (this.heroPos.z >= -11.8) nz = -11.55;
                else if (this.heroPos.x <= 1.4) nx = 1.15;
                else nx = 38.25;
            }
        }

        // 1b. Exterior Wall Collision for Northwest Blacksmith Furnace & West Goldshire Tradesman Cottage (X = -75..-48.5, Z = -48..-17!)
        if (nx > -32.5 && nx < -20.8 && nz > -29.5 && nz < -19.2) {
            if (this.heroPos.x >= -21.0) nx = -20.75;
            else if (this.heroPos.z >= -19.4) nz = -19.15;
            else nx = -32.55;
        }
        if (nx > -75.2 && nx < -48.4 && nz > -47.8 && nz < -17.2) {
            if (this.heroPos.x >= -48.6) nx = -48.35;
            else if (this.heroPos.z >= -17.4) nz = -17.15;
            else if (this.heroPos.z <= -47.6) nz = -47.85;
            else nx = -75.25;
        }

        // 2. Hollow Walk-In Collision for 2x-Area South-Bank Manor Home
        const inHomeOuterBox = nx > -44.8 && nx < -11.5 && nz > 47.6 && nz < 80.5;
        const wasInsideHome = this._isInsideHomeWalkable(this.heroPos.x, this.heroPos.z) && this.heroPos.z > 48.2;
        if (wasInsideHome && !this._isInsideHomeWalkable(nx, nz)) {
            if (!(nx >= -21.75 && nx <= -18.25 && nz <= 48.2)) {
                [nx, nz] = this._clampPointToRectList(nx, nz, homeRects);
            }
        } else if (!wasInsideHome && inHomeOuterBox && !this._isInsideHomeWalkable(nx, nz)) {
            if (fromClick) {
                nx = -20.0;
                nz = 54.0;
            } else {
                if (this.heroPos.z <= 47.8) nz = 47.55;
                else if (this.heroPos.x >= -11.7) nx = -11.45;
                else nx = -44.85;
            }
        }

        // 3. Bridge Side Parapet Railings (if walking on top of bridge, keep off thin side rail posts unless jumping off!)
        const wasOnBridgeTop = !this.isHeroSwimming && this._isOnBridgeSpan(this.heroPos.x, this.heroPos.z);
        if (wasOnBridgeTop && !fromClick && this.heroJumpY < 0.25) {
            if (nz > BRIDGE_CENTER_Z - BRIDGE_HALF_SPAN_Z + 0.6 && nz < BRIDGE_CENTER_Z + BRIDGE_HALF_SPAN_Z - 0.6) {
                nx = Math.max(BRIDGE_CENTER_X - BRIDGE_HALF_WALK_X, Math.min(BRIDGE_CENTER_X + BRIDGE_HALF_WALK_X, nx));
            }
        }
        // NOTE: NO river barrier anymore! Walking down the riverbank or jumping off the bridge enters the 5x Swimmable River & Great Sea!

        // 4. Slide smoothly around Goldshire Crossroads Stone Wishing Well (5.2, -5.8)
        const dxWell = nx - 5.2;
        const dzWell = nz + 5.8;
        const dWell = Math.hypot(dxWell, dzWell);
        if (dWell < 1.55 && dWell > 0.001) {
            nx = 5.2 + (dxWell / dWell) * 1.55;
            nz = -5.8 + (dzWell / dWell) * 1.55;
        }

        const ny = this._getWalkSurfaceElevation(nx, nz, this.isHeroSwimming);
        return new THREE.Vector3(nx, ny, nz);
    }

    /* ================= Controls, Raycasting & Unified Pathfinding ================= */

    _createDemonHunterWingsGroup() {
        const root = new THREE.Group();
        root.position.set(0, 1.46, -0.14);

        const boneMat = new THREE.MeshStandardMaterial({
            color: 0x2e1065,
            emissive: 0x22c55e,
            emissiveIntensity: 0.45,
            roughness: 0.38,
            metalness: 0.30
        });
        const membraneMat = new THREE.MeshStandardMaterial({
            color: 0x14532d,
            emissive: 0x4ade80,
            emissiveIntensity: 0.85,
            transparent: true,
            opacity: 0.82,
            side: THREE.DoubleSide,
            roughness: 0.35
        });

        const buildOneWing = (sideSign) => {
            const pivot = new THREE.Group();
            pivot.position.set(sideSign * 0.14, 0, 0);

            // Sculpted curved Demon Hunter bat-wing membrane shape
            const shape = new THREE.Shape();
            shape.moveTo(0, 0);
            shape.quadraticCurveTo(sideSign * 0.72, 0.88, sideSign * 1.95, 1.05);
            shape.quadraticCurveTo(sideSign * 1.55, 0.32, sideSign * 1.72, -0.25);
            shape.quadraticCurveTo(sideSign * 1.22, 0.08, sideSign * 1.15, -0.58);
            shape.quadraticCurveTo(sideSign * 0.68, -0.15, sideSign * 0.56, -0.72);
            shape.quadraticCurveTo(sideSign * 0.25, -0.32, 0, -0.18);
            const wingGeo = new THREE.ShapeGeometry(shape, 12);
            const wingMesh = new THREE.Mesh(wingGeo, membraneMat);
            wingMesh.rotation.y = -sideSign * 0.24;
            pivot.add(wingMesh);

            // Upper fel-horned wing spar & connected knuckle claw hook
            const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.042, 1.95, 8), boneMat);
            spar.position.set(sideSign * 0.88, 0.48, -0.04);
            spar.rotation.z = -sideSign * 1.08;
            spar.rotation.y = -sideSign * 0.24;
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 6), boneMat);
            claw.position.set(sideSign * 0.88, 0.60, -0.04);
            claw.rotation.z = -sideSign * 0.18;
            pivot.add(spar, claw);

            return pivot;
        };

        const wingL = buildOneWing(1);
        const wingR = buildOneWing(-1);
        root.add(wingL, wingR);
        root.userData.wingL = wingL;
        root.userData.wingR = wingR;
        return root;
    }

    _createHearthstoneCastVfxGroup() {
        const g = new THREE.Group();
        g.position.set(0, 0.04, 0);

        const outerMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.82,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const innerMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const ringOuter = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 32), outerMat);
        ringOuter.rotation.x = -Math.PI / 2;
        const ringInner = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.62, 6), innerMat);
        ringInner.rotation.x = -Math.PI / 2;
        g.add(ringOuter, ringInner);

        const motes = [];
        const moteGeo = new THREE.SphereGeometry(0.055, 8, 8);
        for (let i = 0; i < 10; i++) {
            const m = new THREE.Mesh(moteGeo, i % 2 === 0 ? outerMat : innerMat);
            g.add(m);
            motes.push({ mesh: m, phase: (i / 10) * Math.PI * 2 });
        }

        const castOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), innerMat);
        castOrb.position.set(0, 1.32, 0.42);
        const castLight = new THREE.PointLight(0x34d399, 1.6, 5.5, 1.4);
        castLight.position.set(0, 1.25, 0.35);
        g.add(castOrb, castLight);

        g.userData = { ringOuter, ringInner, motes, castOrb, castLight };
        return g;
    }

    _spawnDemonHunterAirBurst(hexColor = 0x22c55e, maxScale = 1.4) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.56, 28),
            new THREE.MeshBasicMaterial({
                color: hexColor,
                transparent: true,
                opacity: 0.88,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(this.heroPos.x, this.heroPos.y + this.heroJumpY + 0.08, this.heroPos.z);
        this.scene.add(ring);
        this._dhAirBursts.push({ mesh: ring, age: 0, maxAge: 0.48, maxScale });
    }

    /**
     * Builds an Iconic 3D Plants vs. Zombies Gatling Pea (机枪射手 — og70m):
     * - 4 lush emerald base leaves, S-curved flexible green stem, glossy lime pea head + back leaf sprout
     * - Fierce determined PvZ eyes + angled dark eyebrows under an olive-drab steel Brodie/M1 military combat helmet + chinstrap
     * - Flared trumpet snout housing a 4-barrel rotating gunmetal Gatling cannon that fires rapid 4-pea volleys!
     */
    _createPvzGatlingPea3D() {
        const root = new THREE.Group();

        const leafMat = new THREE.MeshStandardMaterial({ color: 0x35a81c, roughness: 0.48, side: THREE.DoubleSide });
        const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x1f6e0f, roughness: 0.55 });
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x45b822, roughness: 0.42 });
        const headMat = new THREE.MeshStandardMaterial({ color: 0x6ce026, roughness: 0.30, metalness: 0.04 });
        const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3f5232, roughness: 0.40, metalness: 0.48 });
        const strapMat = new THREE.MeshStandardMaterial({ color: 0x2a1c11, roughness: 0.78 });
        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.24, metalness: 0.85 });
        const boreMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
        const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const flashMat = new THREE.MeshBasicMaterial({
            color: 0xbef264,
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        // 1. Four Lush Base Leaves
        const leafRing = new THREE.Group();
        leafRing.position.y = 0.04;
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.24, 0.18, 0.0, 0.58);
        leafShape.quadraticCurveTo(-0.24, 0.18, 0, 0);
        const leafGeo = new THREE.ShapeGeometry(leafShape, 10);
        leafGeo.rotateX(-Math.PI / 2);
        const leaves = [];
        for (let i = 0; i < 4; i++) {
            const lp = new THREE.Group();
            lp.rotation.y = (i * Math.PI) / 2 + 0.38;
            const lm = new THREE.Mesh(leafGeo, leafMat);
            lm.rotation.x = -0.18;
            lm.castShadow = true;
            const vein = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 0.48), darkGreenMat);
            vein.position.set(0, 0.05, 0.24);
            vein.rotation.x = 0.18;
            lp.add(lm, vein);
            leafRing.add(lp);
            leaves.push(lp);
        }
        root.add(leafRing);

        // 2. Flexible S-Curved Stem Pivot
        const stemPivot = new THREE.Group();
        const stemCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.0, 0.0),
            new THREE.Vector3(0, 0.34, -0.09),
            new THREE.Vector3(0, 0.70, 0.04),
            new THREE.Vector3(0, 1.00, 0.0)
        ]);
        const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 18, 0.088, 12, false), stemMat);
        stemMesh.castShadow = true;
        const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.12, 14), darkGreenMat);
        neckCollar.position.set(0, 0.98, 0);
        stemPivot.add(stemMesh, neckCollar);
        root.add(stemPivot);

        // 3. Head + Military Helmet + 4-Barrel Gatling Snout
        const headPivot = new THREE.Group();
        headPivot.position.set(0, 1.24, 0.02);
        stemPivot.add(headPivot);

        const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 20), headMat);
        headSphere.scale.set(0.96, 0.94, 1.08);
        headSphere.castShadow = true;
        headPivot.add(headSphere);

        // Back-of-head curved leaf sprout
        const backLeaf = new THREE.Mesh(leafGeo, leafMat);
        backLeaf.scale.setScalar(0.55);
        backLeaf.position.set(0, -0.02, -0.35);
        backLeaf.rotation.set(-0.45, Math.PI, 0);
        headPivot.add(backLeaf);

        // Fierce Determined PvZ Eyes + Furrowed Combat Eyebrows
        for (const side of [-1, 1]) {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), boreMat);
            eye.scale.set(0.88, 1.12, 0.65);
            eye.position.set(side * 0.145, 0.045, 0.325);
            const highlight = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeWhiteMat);
            highlight.position.set(side * 0.132, 0.072, 0.365);
            const brow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.036, 0.055), strapMat);
            brow.position.set(side * 0.145, 0.132, 0.34);
            brow.rotation.z = -side * 0.28;
            headPivot.add(eye, highlight, brow);
        }

        // Military Olive-Steel Combat Helmet + Flared Brim + Leather Chinstrap
        const helmetGroup = new THREE.Group();
        helmetGroup.position.set(0, 0.07, -0.01);
        helmetGroup.rotation.x = -0.10;
        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(0.395, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
            helmetMat
        );
        dome.scale.set(1.03, 0.90, 1.10);
        dome.castShadow = true;
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.485, 0.042, 24), helmetMat);
        brim.position.y = 0.03;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.408, 0.048, 24), strapMat);
        band.position.y = 0.07;
        helmetGroup.add(dome, brim, band);
        headPivot.add(helmetGroup);

        const chinStrap = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.020, 8, 20, Math.PI), strapMat);
        chinStrap.rotation.z = Math.PI;
        chinStrap.rotation.x = 0.15;
        chinStrap.position.set(0, 0.02, 0.02);
        headPivot.add(chinStrap);

        // Flared Green Trumpet Snout + Mouth Cavity
        const snoutTube = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.15, 0.27, 20), headMat);
        snoutTube.rotation.x = Math.PI / 2;
        snoutTube.position.set(0, -0.05, 0.40);
        snoutTube.castShadow = true;
        const snoutLip = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.046, 12, 24), headMat);
        snoutLip.position.set(0, -0.05, 0.52);
        const mouthHole = new THREE.Mesh(new THREE.CircleGeometry(0.165, 20), boreMat);
        mouthHole.position.set(0, -0.05, 0.522);
        headPivot.add(snoutTube, snoutLip, mouthHole);

        // 4-Barrel Spinning Gunmetal Gatling Rotor Assembly!
        const gatlingRotor = new THREE.Group();
        gatlingRotor.position.set(0, -0.05, 0.53);
        const centerAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 10), barrelMat);
        centerAxle.rotation.x = Math.PI / 2;
        centerAxle.position.z = 0.20;
        const clampBack = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.038, 18), barrelMat);
        clampBack.rotation.x = Math.PI / 2;
        clampBack.position.z = 0.10;
        const clampFront = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.042, 18), barrelMat);
        clampFront.rotation.x = Math.PI / 2;
        clampFront.position.z = 0.33;
        gatlingRotor.add(centerAxle, clampBack, clampFront);

        const offsets = [
            [0.058, 0.058],
            [-0.058, 0.058],
            [-0.058, -0.058],
            [0.058, -0.058]
        ];
        for (const [bx, by] of offsets) {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 12), barrelMat);
            barrel.rotation.x = Math.PI / 2;
            barrel.position.set(bx, by, 0.21);
            barrel.castShadow = true;
            const tipRing = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 12), barrelMat);
            tipRing.position.set(bx, by, 0.44);
            const bore = new THREE.Mesh(new THREE.CircleGeometry(0.026, 10), boreMat);
            bore.position.set(bx, by, 0.443);
            gatlingRotor.add(barrel, tipRing, bore);
        }

        const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), flashMat);
        muzzleFlash.scale.set(1.0, 1.0, 1.45);
        muzzleFlash.position.set(0, 0, 0.48);
        gatlingRotor.add(muzzleFlash);
        headPivot.add(gatlingRotor);

        root.traverse((c) => {
            if (c.isMesh) c.userData.isGatlingPea = true;
        });

        root.userData = {
            isGatlingPeaRoot: true,
            leaves,
            stemPivot,
            headPivot,
            gatlingRotor,
            muzzleFlash,
            burstQueue: 4,
            shotCooldown: 0.15,
            nextVolleyTimer: 2.6,
            recoil: 0,
            flashAlpha: 0,
            barrelIdx: 0
        };
        return root;
    }

    triggerGatlingPeaVolley(numShots = 4, notifyUser = false) {
        if (!this.gatlingPeaGroup?.userData) return false;
        const ud = this.gatlingPeaGroup.userData;
        ud.burstQueue = Math.min(12, Math.max(ud.burstQueue, numShots));
        ud.shotCooldown = 0.01;
        ud.nextVolleyTimer = 2.9;
        if (notifyUser) {
            this.onGatlingPeaFire?.({ shots: numShots, manual: true });
        }
        return true;
    }

    deployGatlingPeaAtHeroPosition() {
        if (!this.gatlingPeaGroup) return null;
        const gx = Number(this.heroPos.x.toFixed(3));
        const gz = Number(this.heroPos.z.toFixed(3));
        const gy = Number((this.isHeroSwimming ? WATER_SURFACE_Y : this.heroPos.y).toFixed(3));
        const yaw = Number(this.heroFacingYaw.toFixed(3));
        const zone = this.activeBuildingZone || this._detectBuildingZone(gx, gz);

        this.gatlingPeaZone = zone;
        this.gatlingPeaGroup.position.set(gx, gy, gz);
        this.gatlingPeaGroup.rotation.y = yaw;
        this._spawnDemonHunterAirBurst(0x6ce026, 1.55);
        this.triggerGatlingPeaVolley(4, false);
        return { x: gx, y: gy, z: gz, yaw, zone };
    }

    _spawnGatlingPeaProjectile() {
        if (!this.gatlingPeaGroup) return;
        if (!this._peaProjGeo) {
            this._peaProjGeo = new THREE.SphereGeometry(0.108, 12, 10);
            this._peaProjMat = new THREE.MeshStandardMaterial({
                color: 0x7ef52c,
                emissive: 0x3eb800,
                emissiveIntensity: 0.65,
                roughness: 0.22
            });
        }
        const ud = this.gatlingPeaGroup.userData;
        const barrelAngles = [0.25 * Math.PI, 0.75 * Math.PI, 1.25 * Math.PI, 1.75 * Math.PI];
        const ang = barrelAngles[(ud.barrelIdx++) % 4] + ud.gatlingRotor.rotation.z;
        const localMuzzle = new THREE.Vector3(
            Math.cos(ang) * 0.06,
            1.19 + Math.sin(ang) * 0.06,
            0.98
        );
        this.gatlingPeaGroup.updateMatrixWorld(true);
        const worldMuzzle = localMuzzle.applyMatrix4(this.gatlingPeaGroup.matrixWorld);
        const yaw = this.gatlingPeaGroup.rotation.y;
        const speed = 19.5;
        const pea = new THREE.Mesh(this._peaProjGeo, this._peaProjMat);
        pea.position.copy(worldMuzzle);
        this.scene.add(pea);
        this.gatlingPeaShots.push({
            mesh: pea,
            vx: Math.sin(yaw) * speed,
            vy: 0.08,
            vz: Math.cos(yaw) * speed,
            age: 0,
            maxAge: 0.92
        });
    }

    _spawnPeaSplatDroplets(originPos) {
        if (!this._peaDropGeo) {
            this._peaDropGeo = new THREE.SphereGeometry(0.048, 8, 8);
        }
        for (let i = 0; i < 3; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0x9ef01a,
                transparent: true,
                opacity: 0.9
            });
            const drop = new THREE.Mesh(this._peaDropGeo, mat);
            drop.position.copy(originPos);
            this.scene.add(drop);
            const a = (i / 3) * Math.PI * 2 + Math.random() * 0.6;
            this.gatlingPeaSplatPuffs.push({
                mesh: drop,
                vx: Math.cos(a) * 1.9,
                vy: 2.2 + Math.random() * 1.1,
                vz: Math.sin(a) * 1.9,
                age: 0,
                maxAge: 0.36
            });
        }
    }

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
            if (k === "w" || k === "s") {
                this.isAutoWalking = false;
            }
            if (k === "w" || k === "a" || k === "s" || k === "d") {
                if (this.isHeroLyingOnChair) this.standUpFromChair();
                if (this.hearthCastState) this.cancelHearthstoneCast("moved");
                this.heroTarget = null;
                this.heroWaypointQueue = [];
                this.heroArriveCallback = null;
            }
        } else {
            this.pressedMoveKeys.delete(k);
        }
    }

    clearMoveKeys({ stopAutoWalk = false } = {}) {
        this.pressedMoveKeys.clear();
        if (stopAutoWalk) {
            this.isAutoWalking = false;
        }
        this.virtualJoyX = 0;
        this.virtualJoyY = 0;
        this.keyVelX = 0;
        this.keyVelZ = 0;
    }

    toggleAutoWalk(forceState = null) {
        const next = forceState === null ? !this.isAutoWalking : Boolean(forceState);
        this.isAutoWalking = next;
        if (next) {
            if (this.isHeroLyingOnChair) this.standUpFromChair();
            if (this.hearthCastState) this.cancelHearthstoneCast("moved");
            this.heroTarget = null;
            this.heroWaypointQueue = [];
            this.heroArriveCallback = null;
        }
        return this.isAutoWalking;
    }

    startHearthstoneCast({ duration = 3.2, onProgress = null, onInterrupt = null, onComplete = null } = {}) {
        if (this.isHeroLyingOnChair) this.standUpFromChair();
        this.clearMoveKeys({ stopAutoWalk: true });
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        this.hearthCastState = {
            elapsed: 0,
            duration: Math.max(0.5, Number(duration) || 3.2),
            onProgress,
            onInterrupt,
            onComplete
        };
        if (this.hearthCastVfxGroup) {
            this.hearthCastVfxGroup.visible = true;
        }
        onProgress?.(0, this.hearthCastState.duration);
        return true;
    }

    cancelHearthstoneCast(reason = "interrupted") {
        const st = this.hearthCastState;
        if (!st) return false;
        this.hearthCastState = null;
        if (this.hearthCastVfxGroup) {
            this.hearthCastVfxGroup.visible = false;
        }
        st.onInterrupt?.(reason);
        return true;
    }

    setVirtualJoystickVector(jx, jy) {
        const x = Number(jx) || 0;
        const y = Number(jy) || 0;
        this.virtualJoyX = Math.max(-1, Math.min(1, x));
        this.virtualJoyY = Math.max(-1, Math.min(1, y));
        if (Math.hypot(this.virtualJoyX, this.virtualJoyY) > 0.08) {
            this.isAutoWalking = false;
            if (this.isHeroLyingOnChair) this.standUpFromChair();
            if (this.hearthCastState) this.cancelHearthstoneCast("moved");
            this.heroTarget = null;
            this.heroWaypointQueue = [];
            this.heroArriveCallback = null;
        }
    }

    isRunModeActive() {
        return Boolean(this.isRunToggled || this.isRunHeld || this.isShiftSprint);
    }

    setRunModeState({ toggled = null, held = null, shift = null } = {}) {
        if (toggled !== null) this.isRunToggled = Boolean(toggled);
        if (held !== null) this.isRunHeld = Boolean(held);
        if (shift !== null) this.isShiftSprint = Boolean(shift);
        return this.isRunModeActive();
    }

    getActiveMoveSpeed() {
        // Exact 2.0x speed when Run ("跑") is active vs Walk ("走")! (s95te)
        const mult = this.isRunModeActive() ? 2.0 : 1.0;
        const dhGlideBoost = (!this.isHeroSwimming && !this.isHeroMountedOnTiger && this.heroJumpStage === 3 && this.heroJumpY > 0.12)
            ? 1.28
            : 1.0;
        if (this.isHeroSwimming) {
            return 3.8 * mult; // Walk-swim 3.8 m/s -> Run-swim 7.6 m/s (2.0x)
        }
        if (this.isHeroMountedOnTiger) {
            return 8.5 * mult; // Mounted trot 8.5 m/s -> Gallop 17.0 m/s (2.0x)
        }
        return this.walkBaseSpeed * mult * dhGlideBoost; // Walk 5.2 m/s -> Run 10.4 m/s (exact 2.0x on ground!)
    }

    triggerHeroJump() {
        if (this.isHeroLyingOnChair) this.standUpFromChair();
        if (this.hearthCastState) this.cancelHearthstoneCast("moved");
        if (this.isHeroSwimming) {
            // In WoW swimming, Spacebar bobs/breaches upward at the water surface with a splash ripple!
            this.heroJumpY = 0.02;
            this.heroJumpVel = 3.8;
            this._spawnSwimRipple(this.heroPos.x, this.heroPos.z, 1.35);
            return true;
        }

        // Authentic World of Warcraft Demon Hunter 3-Stage Triple Jump! (y8b2k: 让人物可以三段跳，动作模仿魔兽世界的恶魔猎手)
        if (this.heroJumpY <= 0.08 && this.heroJumpStage === 0) {
            // Stage 1: Crisp Ground Jump
            this.heroJumpStage = 1;
            this.heroJumpY = Math.max(0.02, this.heroJumpY);
            this.heroJumpVel = this.isHeroMountedOnTiger ? 8.6 : 7.8;
            this._dhFlipTimer = 0;
            this._jumpJustTriggered = true;
            if (this.clickRing) {
                this.clickRing.position.set(this.heroPos.x, this.heroPos.y + 0.05, this.heroPos.z);
                this._clickRingAge = 0;
            }
            return true;
        }
        if (this.heroJumpStage === 1) {
            // Stage 2: Demon Hunter Mid-Air 360° Front Somersault Flip + Fel Shockwave Ring!
            this.heroJumpStage = 2;
            this.heroJumpVel = this.isHeroMountedOnTiger ? 9.0 : 8.4;
            this._dhFlipTimer = this._dhFlipDuration;
            this._jumpJustTriggered = true;
            this._spawnDemonHunterAirBurst(0x22c55e, 1.38);
            return true;
        }
        if (this.heroJumpStage === 2) {
            // Stage 3: Demon Hunter Spectral Fel-Wings Unfurl, Upward Wingbeat Surge & Glide!
            this.heroJumpStage = 3;
            this.heroJumpVel = this.isHeroMountedOnTiger ? 9.4 : 8.8;
            this._dhFlipTimer = 0;
            this._dhWingFlapTimer = 0.55;
            this._jumpJustTriggered = true;
            this._spawnDemonHunterAirBurst(0x4ade80, 1.85);
            return true;
        }
        return false;
    }

    handleKeyStep(dx, dz) {
        if (this.isHeroLyingOnChair) this.standUpFromChair();
        this.heroTarget = null;
        this.heroWaypointQueue = [];
        this.heroArriveCallback = null;
        const speed = this.isHeroMountedOnTiger ? 0.72 : 0.48;
        const next = this._clampHeroPosition(this.heroPos.x + dx * speed, this.heroPos.z + dz * speed, false);
        if (Math.hypot(next.x - this.heroPos.x, next.z - this.heroPos.z) > 0.001) {
            this.heroFacingYaw = Math.atan2(next.x - this.heroPos.x, next.z - this.heroPos.z);
            this.heroPos.copy(next);
            this._manualWalkPulse = 0.22;
        }
    }

    _bindInteractions() {
        this.raycaster = new THREE.Raycaster();
        this.pointerNdc = new THREE.Vector2();

        const dom = this.renderer.domElement;
        let dragPointerId = null;
        let hasMoved = false;
        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastY = 0;

        dom.addEventListener("pointerdown", (ev) => {
            if (ev.button !== 0 && ev.button !== 2) return;
            if (dragPointerId !== null) return; // Isolate camera drag to its own finger pointerId for true multi-touch!
            dragPointerId = ev.pointerId;
            hasMoved = false;
            startX = lastX = ev.clientX;
            startY = lastY = ev.clientY;
        });

        window.addEventListener("pointermove", (ev) => {
            if (dragPointerId === null || ev.pointerId !== dragPointerId) return;
            const dx = ev.clientX - lastX;
            const dy = ev.clientY - lastY;
            if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 5) {
                hasMoved = true;
            }
            lastX = ev.clientX;
            lastY = ev.clientY;
            this.cameraYaw -= dx * 0.0068;
            // Full Unbounded 360° Vertical Camera Pitch Freedom (e91q2: 镜头俯仰角度为360度)!
            let nextPitch = this.cameraPitch + dy * 0.0056;
            while (nextPitch > Math.PI) nextPitch -= Math.PI * 2;
            while (nextPitch <= -Math.PI) nextPitch += Math.PI * 2;
            this.cameraPitch = nextPitch;
        });

        const endCameraDrag = (ev) => {
            if (dragPointerId === null || ev.pointerId !== dragPointerId) return;
            dragPointerId = null;
            if (ev.type === "pointerup" && !hasMoved && ev.target === dom && ev.button === 0) {
                this._handleCanvasClick(ev);
            }
        };
        window.addEventListener("pointerup", endCameraDrag);
        window.addEventListener("pointercancel", endCameraDrag);

        dom.addEventListener("contextmenu", (ev) => ev.preventDefault());
        dom.addEventListener(
            "wheel",
            (ev) => {
                ev.preventDefault();
                this.cameraDist = Math.max(3.2, Math.min(32.0, this.cameraDist + ev.deltaY * 0.012));
            },
            { passive: false }
        );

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
                if (obj.userData?.isGatlingPea) {
                    this.triggerGatlingPeaVolley(8, true);
                    return;
                }
                if (obj.userData?.isKidScarecrow) {
                    this.walkHeroToPoint(this._makeGroundedVec(-20.5, 43.2), () => {
                        this._scarecrowWaveTimer = 1.6;
                    });
                    return;
                }
                // ONLY explicit click on NPC opens the Quest Panel (svo16), with 3-second anti-misfire lock (veacp)!
                if (obj.userData?.npcId) {
                    if (this.isNpcInteractLocked?.()) {
                        return;
                    }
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

        // Ground / Floor / River Water / Ocean click-to-walk-or-swim!
        for (const h of hits) {
            if (!h.object.visible) continue;
            if (h.face && h.face.normal) {
                const pt = h.point;
                if (this.isHeroLyingOnChair) this.standUpFromChair();
                // Clicking directly on water surface (river, Crystal Lake, or Great Sea) walks/swims straight in!
                const clickedWater = h.object === this.waterMesh || h.object === this.crystalLakeMesh || h.object === this.seaMesh;
                const clamped = this._clampHeroPosition(pt.x, pt.z, true);
                const ringY = clickedWater ? (WATER_SURFACE_Y + 0.05) : (clamped.y + 0.05);
                this.clickRing.position.set(clamped.x, ringY, clamped.z);
                this._clickRingAge = 0;
                if (clickedWater) {
                    // Direct swim target without rerouting over bridge!
                    this.heroWaypointQueue = [];
                    this.heroTarget = new THREE.Vector3(clamped.x, clamped.y, clamped.z);
                    this.heroArriveCallback = null;
                } else {
                    this.walkHeroToPoint(clamped, null);
                }
                return;
            }
        }
    }

    _makeGroundedVec(x, z) {
        return new THREE.Vector3(x, this._getWalkSurfaceElevation(x, z), z);
    }

    walkHeroToWorldXZ(wx, wz) {
        const clamped = this._clampHeroPosition(wx, wz, true);
        if (this.clickRing) {
            this.clickRing.position.set(clamped.x, Math.max(WATER_SURFACE_Y, clamped.y) + 0.05, clamped.z);
            this._clickRingAge = 0;
        }
        const terrainH = getElwynnTerrainHeight(clamped.x, clamped.z);
        if (WATER_SURFACE_Y - terrainH > 1.0 && !this._isOnBridgeSpan(clamped.x, clamped.z)) {
            this.heroWaypointQueue = [];
            this.heroTarget = clamped;
            this.heroArriveCallback = null;
        } else {
            this.walkHeroToPoint(clamped, null);
        }
    }

    walkHeroToPoint(targetVec3, onArrive = null) {
        this.isAutoWalking = false;
        if (this.hearthCastState) this.cancelHearthstoneCast("moved");
        if (this.isHeroLyingOnChair) {
            this.standUpFromChair();
        }
        const finalTarget = this._clampHeroPosition(targetVec3.x, targetVec3.z, true);
        const queue = [];

        const startZone = this._detectBuildingZone(this.heroPos.x, this.heroPos.z);
        const endZone = this._detectBuildingZone(finalTarget.x, finalTarget.z);

        // 1. Route cleanly out of East Goldshire 2x-Area Lion's Pride Inn or South-Bank 2x-Area Manor Home
        if (startZone === "inn" && endZone !== "inn") {
            if (this.heroPos.x < 23.2) queue.push(this._makeGroundedVec(19.6, -25.6));
            queue.push(this._makeGroundedVec(26.0, -25.6), this._makeGroundedVec(26.0, -10.4));
        } else if (startZone === "home" && endZone !== "home") {
            if (this.heroPos.x < -27.8) {
                queue.push(this._makeGroundedVec(-29.0, 61.2), this._makeGroundedVec(-25.5, 61.2));
            }
            queue.push(this._makeGroundedVec(-20.0, 51.5), this._makeGroundedVec(-20.0, 44.5));
        }

        // 2. Route across the Coplanar Bridge (x = 2.0, z = 0.58 <-> 31.42) when walking between North & South land targets
        const curPos = queue.length > 0 ? queue[queue.length - 1] : this.heroPos;
        const entryOutside = endZone === "inn"
            ? new THREE.Vector3(26.0, 0, -10.4)
            : (endZone === "home" ? new THREE.Vector3(-20.0, 0, 44.5) : finalTarget);

        const targetIsLand = WATER_SURFACE_Y - getElwynnTerrainHeight(entryOutside.x, entryOutside.z) < 0.85;
        if (!this.isHeroSwimming && targetIsLand) {
            const curNorth = curPos.z < BRIDGE_CENTER_Z;
            const destNorth = entryOutside.z < BRIDGE_CENTER_Z;
            if (curNorth && !destNorth) {
                queue.push(this._makeGroundedVec(BRIDGE_CENTER_X, 0.58), this._makeGroundedVec(BRIDGE_CENTER_X, 31.42));
            } else if (!curNorth && destNorth) {
                queue.push(this._makeGroundedVec(BRIDGE_CENTER_X, 31.42), this._makeGroundedVec(BRIDGE_CENTER_X, 0.58));
            }
        }

        // 3. Route cleanly through open front doorway into East Goldshire 2x-Area Lion's Pride Inn or South-Bank 2x-Area Manor Home
        if (endZone === "inn" && startZone !== "inn") {
            queue.push(this._makeGroundedVec(26.0, -10.4), this._makeGroundedVec(26.0, -25.6));
            if (finalTarget.x < 23.2 || finalTarget.z < -27.8) queue.push(this._makeGroundedVec(19.6, -25.6));
        } else if (endZone === "inn" && startZone === "inn") {
            if (this.heroPos.x > 23.2 && this.heroPos.z > -28.0 && (finalTarget.x < 23.0 || finalTarget.z < -28.0)) {
                queue.push(this._makeGroundedVec(26.0, -25.6), this._makeGroundedVec(19.6, -25.6));
            } else if ((this.heroPos.x < 23.0 || this.heroPos.z < -28.0) && finalTarget.x > 23.2 && finalTarget.z > -28.0) {
                queue.push(this._makeGroundedVec(19.6, -25.6), this._makeGroundedVec(26.0, -25.6));
            }
        } else if (endZone === "home" && startZone !== "home") {
            queue.push(this._makeGroundedVec(-20.0, 44.5), this._makeGroundedVec(-20.0, 51.5));
            if (finalTarget.x < -27.8) {
                queue.push(this._makeGroundedVec(-25.5, 61.2), this._makeGroundedVec(-29.0, 61.2));
            }
        } else if (endZone === "home" && startZone === "home") {
            if ((this.heroPos.x > -27.5 && finalTarget.x < -28.2) || (this.heroPos.x < -28.2 && finalTarget.x > -27.5)) {
                queue.push(this._makeGroundedVec(-26.5, 61.2), this._makeGroundedVec(-29.0, 61.2));
            }
        }

        queue.push(finalTarget);
        this.heroWaypointQueue = queue;
        this.heroTarget = this.heroWaypointQueue.shift() || null;
        this.heroArriveCallback = onArrive;
    }

    walkAcrossBridgeToggle() {
        if (this.heroPos.z < BRIDGE_CENTER_Z) {
            this.walkHeroToPoint(this._makeGroundedVec(BRIDGE_CENTER_X, 32.8));
        } else {
            this.walkHeroToPoint(this._makeGroundedVec(BRIDGE_CENTER_X, -0.8));
        }
    }

    walkToSouthBankHomeDoorAndEnter() {
        this.walkHeroToPoint(new THREE.Vector3(-20.0, HOME_FLOOR_Y, 55.5));
    }

    walkToAndMountTiger() {
        if (!this.ownsTigerMount) return;
        if (this.isHeroMountedOnTiger) {
            this.setTigerMountState({ owned: true, mounted: false });
            this.onToggleTigerMount?.(false);
            return;
        }
        this.walkHeroToPoint(this._makeGroundedVec(16.4, 39.6), () => {
            this.setTigerMountState({ owned: true, mounted: true });
            this.onToggleTigerMount?.(true);
        });
    }

    setTigerMountState({ owned = false, mounted = false } = {}) {
        this.ownsTigerMount = Boolean(owned);
        const canMountNow = this.ownsTigerMount && Boolean(mounted) && this.activeBuildingZone === "yard" && !this.isHeroSwimming;
        this.isHeroMountedOnTiger = canMountNow;
        if (this.riderTigerMount) {
            this.riderTigerMount.visible = canMountNow;
        }
        if (this.yardTigerProp) {
            this.yardTigerProp.visible = this.ownsTigerMount && !canMountNow;
        }
    }

    walkToAndInteractNpc(npcId) {
        if (this.isNpcInteractLocked?.()) return;
        const entry = this.npcEntries.get(npcId);
        if (!entry) return;
        const finish = () => {
            if (this.isNpcInteractLocked?.()) return;
            this.heroFacingYaw = Math.atan2(
                entry.group.position.x - this.heroPos.x,
                entry.group.position.z - this.heroPos.z
            );
            this.onSelectNpc?.(npcId);
        };
        const dist = Math.hypot(this.heroPos.x - entry.approachPos.x, this.heroPos.z - entry.approachPos.z);
        if (dist <= 1.25) {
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
        if (dist <= 1.2) {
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
            this.heroCat.rotation.order = "XYZ";
            this.heroCat.rotation.set(0, -0.5, 0);
            this.heroPos.set(-16.6, HOME_FLOOR_Y, 57.2);
            this.heroFacingYaw = -0.5;
        }
        const chairEntry = this.homeInteractables.get("chair");
        if (chairEntry) {
            chairEntry.subSpan.textContent = this.isHeroLyingOnChair ? "<休憩中>" : "";
            chairEntry.subSpan.classList.toggle("is-hidden", !this.isHeroLyingOnChair);
            chairEntry.labelWrap.classList.toggle("has-turnin", this.isHeroLyingOnChair);
        }
    }

    standUpFromChair() {
        if (!this.isHeroLyingOnChair) return;
        this.setChairLyingState(false);
    }

    triggerPetCatFeedback({ bubbleText = "吼嗷——！！🐅", isRare = false, subStatusText = "" } = {}) {
        this._catPetIsRare = Boolean(isRare);
        this._catPetAnimTimer = isRare ? 1.75 : 1.15;
        this._catPetRoarTrigger = true;

        if (this.catSpeechEl) {
            this.catSpeechEl.textContent = bubbleText;
            this.catSpeechEl.classList.toggle("is-rare", isRare);
            this.catSpeechEl.classList.remove("is-hidden");
            this._catSpeechHideTimer = isRare ? 3.8 : 2.3;
        }

        const catEntry = this.homeInteractables.get("cat");
        if (catEntry && subStatusText) {
            catEntry.subSpan.textContent = subStatusText;
            catEntry.subSpan.classList.remove("is-hidden");
        }

        if (this.homePropsGroup && this.homeCatGroup) {
            const count = isRare ? 8 : 4;
            for (let i = 0; i < count; i++) {
                const orb = new THREE.Mesh(
                    new THREE.OctahedronGeometry(isRare ? 0.11 : 0.08, 0),
                    new THREE.MeshBasicMaterial({
                        color: isRare ? (i % 2 === 0 ? 0xfacc15 : 0x38bdf8) : 0xfbbf24,
                        transparent: true,
                        opacity: 0.95
                    })
                );
                orb.position.set(
                    this.homeCatGroup.position.x + (Math.random() - 0.5) * 0.95,
                    this.homeCatGroup.position.y + 1.25 + Math.random() * 0.35,
                    this.homeCatGroup.position.z + (Math.random() - 0.5) * 0.85
                );
                this.homePropsGroup.add(orb);
                this.catHeartPuffs.push({
                    mesh: orb,
                    age: 0,
                    maxAge: isRare ? 1.55 : 1.05,
                    vx: (Math.random() - 0.5) * 0.65,
                    vy: 0.95 + Math.random() * 0.55
                });
            }
        }
    }

    _spawnSwimRipple(wx, wz, maxScale = 1.1) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.28, 0.38, 24),
            new THREE.MeshBasicMaterial({
                color: 0xe0f2fe,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.78,
                depthWrite: false
            })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(wx, WATER_SURFACE_Y + 0.035, wz);
        this.scene.add(ring);
        this.swimRipples.push({ mesh: ring, age: 0, maxAge: 1.15, maxScale });
    }

    setScene(sceneName, { spawnAtDoor = false, spawnFromBridge = false, walkSmooth = false } = {}) {
        this.standUpFromChair();
        this.clearMoveKeys();
        this.heroJumpY = 0;
        this.heroJumpVel = 0;
        this.isHeroSwimming = false;

        let dest;
        let facing = 0.0;
        if (sceneName === "cabin") {
            dest = new THREE.Vector3(18.2, INN_FLOOR_Y, -32.8);
            facing = -2.65;
        } else if (sceneName === "home") {
            dest = new THREE.Vector3(-20.0, HOME_FLOOR_Y, 54.0);
            facing = 0.0;
        } else if (spawnFromBridge) {
            dest = this._makeGroundedVec(-20.0, 43.5);
            facing = 0.35;
        } else if (spawnAtDoor) {
            dest = this._makeGroundedVec(26.0, -9.8);
            facing = -0.35;
        } else {
            dest = this._makeGroundedVec(0.8, -2.8);
            facing = 3.08;
        }

        if (walkSmooth && Math.hypot(dest.x - this.heroPos.x, dest.z - this.heroPos.z) < 42.0) {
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
            this.heroCat.rotation.order = "XYZ";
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
            if (changed) {
                this._triggerDruidShapeshiftVfx();
            }
        }
        if (this.heroLabelEl) {
            this.heroLabelEl.classList.toggle("is-mentor", nextRole === "mentor");
        }
    }

    syncState({ heroTitleText, heroGuildText = "", activeRole = "hero", npcStatusList, ownsTigerMount = false }) {
        this.setProtagonistRole(activeRole);
        if (this.heroNameSpan) {
            this.heroNameSpan.textContent = heroTitleText;
            const gTxt = String(heroGuildText || "").trim();
            const fmtG = gTxt ? (gTxt.startsWith("<") ? gTxt : `<${gTxt}>`) : "";
            this.heroSubSpan.textContent = fmtG;
            this.heroSubSpan.classList.toggle("is-hidden", !fmtG);
        } else if (this.heroLabelEl) {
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
            const rawSub = String(item.subStatus || "").trim();
            const wowSub = rawSub
                ? (rawSub.startsWith("<") ? rawSub : `<${rawSub}>`)
                : "";
            entry.subSpan.textContent = wowSub;
            entry.subSpan.classList.toggle("is-hidden", !wowSub);
            entry.markerMode = item.markerMode;
            entry.marker.userData.setMode(item.markerMode);
            entry.labelWrap.classList.toggle("has-turnin", item.markerMode === "turnin");
        }
    }

    getMinimapSnapshot() {
        const npcs = [];
        for (const entry of this.npcEntries.values()) {
            npcs.push({
                id: entry.id,
                x: entry.group.position.x,
                z: entry.group.position.z,
                mode: entry.markerMode || entry.marker?.userData?.getMode?.() || "none"
            });
        }
        let zoneLabel = "闪金镇";
        if (this.activeBuildingZone === "inn") zoneLabel = "狮王之傲旅馆";
        else if (this.activeBuildingZone === "home") zoneLabel = "闪金镇·南岸农庄";
        else if (Math.hypot(this.heroPos.x - 106.0, this.heroPos.z + 38.0) < 38.0) zoneLabel = "水晶湖";
        else if (Math.hypot(this.heroPos.x - 520.0, this.heroPos.z - 42.0) < 88.0) zoneLabel = "湿地海湾仙岛";
        else if (this.isHeroSwimming) zoneLabel = this.heroPos.x > 220 ? "湿地海岸·无尽之海" : "艾尔文河湾";
        else if (this.heroPos.x > 195) zoneLabel = "湿地海岸";
        else if (this.heroPos.x < -140 && this.heroPos.z < -90) zoneLabel = "暴风城大道";
        else if (this.heroPos.x < -160) zoneLabel = "西部荒野大道";
        else if (this.heroPos.z < -150) zoneLabel = "北郡山谷林道";
        else if (this.heroPos.z > 150) zoneLabel = "玉石矿洞与南境大道";
        else if (Math.abs(this.heroPos.x) > 75 || this.heroPos.z > 35) zoneLabel = "艾尔文森林";

        return {
            heroX: this.heroPos.x,
            heroZ: this.heroPos.z,
            heroYaw: this.heroFacingYaw,
            cameraYaw: this.cameraYaw,
            isSwimming: this.isHeroSwimming,
            zone: this.activeBuildingZone,
            zoneLabel,
            npcs
        };
    }

    cycleCameraZoomPreset() {
        const presets = [
            { dist: 10.4, pitch: 0.23, shortLabel: "视角: 标准", desc: "已切换至【标准清晰视角】" },
            { dist: 4.2, pitch: 0.14, shortLabel: "视角: 特写", desc: "已拉近至【魔兽原版人物超清特写】：近距离观赏大法师与发光法杖！" },
            { dist: 21.0, pitch: 0.30, shortLabel: "视角: 全景", desc: "已拉远至【山海全景视野】：饱览双倍宏伟建筑、5倍宽阔晶溪大河与湿地海岸雪山！" }
        ];
        this._zoomPresetIdx = ((this._zoomPresetIdx || 0) + 1) % presets.length;
        const p = presets[this._zoomPresetIdx];
        this.cameraDist = p.dist;
        this.cameraPitch = p.pitch;
        return p;
    }

    _detectFootstepSurface(x, z) {
        if (this.isHeroSwimming) {
            return "water";
        }
        if (this._detectBuildingZone(x, z) !== "yard") {
            return "wood";
        }
        if (this._isOnBridgeSpan(x, z)) {
            return "wood";
        }
        if (Math.hypot(x - 5.2, z + 5.8) <= 5.3) {
            return "stone";
        }
        for (let i = 0; i < this._roadSamplePoints.length; i += 2) {
            const s = this._roadSamplePoints[i];
            const dx = x - s.pt.x;
            const dz = z - s.pt.z;
            if (dx * dx + dz * dz <= (s.halfW + 0.25) ** 2) {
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

        this._updateProtagonistMovementAndDeform(dt, elapsed);
        this._updateNpcsAndEnvironment(dt, elapsed);
        this._updateCameraAndZones(dt);

        this.renderer.render(this.scene, this.camera);
        this._projectFloatingLabels();
    }

    _updateProtagonistMovementAndDeform(dt, elapsed) {
        if (!this.heroCat) return;

        const rotInput = (this.pressedMoveKeys.has("q") ? 1 : 0) - (this.pressedMoveKeys.has("e") ? 1 : 0);
        if (rotInput !== 0) {
            this.cameraYaw += rotInput * 2.15 * dt;
        }

        const isMentor = this.activeProtagonistRole === "mentor";
        const activeHumanMesh = isMentor ? this.cloudMentorMesh : this.elfHeroMesh;
        const activeHumanModel = isMentor ? this.cloudMentorModel : this.elfHeroModel;

        // Druid Shapeshift Elastic Morph Scale Pulse
        if (this._shapeshiftTimer > 0) {
            this._shapeshiftTimer = Math.max(0, this._shapeshiftTimer - dt);
            const p = 1 - this._shapeshiftTimer / this._shapeshiftDuration;
            const morphScale = p < 0.35
                ? (0.48 + (p / 0.35) * 0.64)
                : (1.12 - ((p - 0.35) / 0.65) * 0.12);
            this.heroCat.scale.setScalar(morphScale);
        } else {
            this.heroCat.scale.setScalar(1.0);
        }

        // Hide back-sheathed staff while lying flat on bed so it never pokes into the mattress!
        if (this.heroBackStaff?.userData?.updateStaffGlow) {
            this.heroBackStaff.userData.updateStaffGlow(elapsed, !isMentor && !this.isHeroLyingOnChair);
        }
        if (this.mentorBackStaff?.userData?.updateStaffGlow) {
            this.mentorBackStaff.userData.updateStaffGlow(elapsed, isMentor && !this.isHeroLyingOnChair);
        }

        // 100% Straight, Centered Sleeping Pose on 1:1 Human-Proportion Carved Oak Bed (-14.6, HOME_FLOOR_Y, 57.5)
        if (this.isHeroLyingOnChair) {
            const breath = Math.sin(elapsed * 1.85) * 0.012;
            const mattressTopY = HOME_FLOOR_Y + 0.76 * 0.88 + 0.14;
            this.heroCat.position.set(-14.60, mattressTopY + breath, 56.62);
            this.heroCat.rotation.order = "YXZ";
            this.heroCat.rotation.set(-Math.PI / 2, Math.PI, 0);
            if (activeHumanModel) activeHumanModel.position.set(0, 0, 0);
            if (activeHumanMesh) {
                animateWowHumanoidDeform(activeHumanMesh, {
                    isRunning: false,
                    moveSpeed: 0,
                    isAirborne: false,
                    isSwimming: false,
                    isMounted: false,
                    dt
                });
            }
            return;
        }

        this.heroCat.rotation.order = "XYZ";
        this.heroCat.rotation.x = 0;

        // Continuous Camera-Relative WASD + Auto-Walk (~ / ·) + 360° On-Screen Virtual Joystick Movement (iqzte + uvwve)
        const keyFwd = (this.pressedMoveKeys.has("w") ? 1 : 0) - (this.pressedMoveKeys.has("s") ? 1 : 0);
        const keyRight = (this.pressedMoveKeys.has("d") ? 1 : 0) - (this.pressedMoveKeys.has("a") ? 1 : 0);
        const rawFwd = Math.abs(this.virtualJoyY) > 0.06 ? -this.virtualJoyY : keyFwd;
        const fwdInput = (rawFwd === 0 && this.isAutoWalking) ? 1 : rawFwd;
        const rightInput = Math.abs(this.virtualJoyX) > 0.06 ? this.virtualJoyX : keyRight;

        let targetVx = 0;
        let targetVz = 0;
        if (fwdInput !== 0 || rightInput !== 0) {
            const sinY = Math.sin(this.cameraYaw);
            const cosY = Math.cos(this.cameraYaw);
            let dirX = -sinY * fwdInput + cosY * rightInput;
            let dirZ = -cosY * fwdInput - sinY * rightInput;
            const mag = Math.min(1.0, Math.hypot(fwdInput, rightInput));
            const len = Math.hypot(dirX, dirZ) || 1;
            dirX /= len;
            dirZ /= len;
            const maxSpeed = this.getActiveMoveSpeed();
            targetVx = dirX * maxSpeed * mag;
            targetVz = dirZ * maxSpeed * mag;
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
                if (dist < 0.18) {
                    this.heroPos.x = this.heroTarget.x;
                    this.heroPos.z = this.heroTarget.z;
                    this.heroPos.y = this._getWalkSurfaceElevation(this.heroPos.x, this.heroPos.z, this.isHeroSwimming);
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
                    const moveSpeed = this.getActiveMoveSpeed();
                    actualMoveSpeed = moveSpeed;
                    const step = Math.min(dist, moveSpeed * dt);
                    const ux = dx / dist;
                    const uz = dz / dist;
                    this.heroPos.x += ux * step;
                    this.heroPos.z += uz * step;
                    this.heroPos.y = this._getWalkSurfaceElevation(this.heroPos.x, this.heroPos.z, this.isHeroSwimming);
                    this.heroFacingYaw = Math.atan2(ux, uz);
                }
            } else if (this._manualWalkPulse > 0) {
                isRunning = true;
                actualMoveSpeed = this.isHeroSwimming ? 6.0 : (this.isHeroMountedOnTiger ? 12.0 : 7.5);
                this._manualWalkPulse -= dt;
            }
        }

        // Detect Authentic WoW Deep-Water Swimming State (in 5x Wider River or Wetlands Great Sea!)
        const rawGroundY = getElwynnTerrainHeight(this.heroPos.x, this.heroPos.z);
        const onBridgeDeckNow = !this.isHeroSwimming && this._isOnBridgeSpan(this.heroPos.x, this.heroPos.z);
        const waterDepth = WATER_SURFACE_Y - rawGroundY;

        if (!onBridgeDeckNow && this._detectBuildingZone(this.heroPos.x, this.heroPos.z) === "yard" && waterDepth > 1.05) {
            this.isHeroSwimming = true;
            if (this.isHeroMountedOnTiger) {
                this.setTigerMountState({ owned: this.ownsTigerMount, mounted: false });
                this.onToggleTigerMount?.(false);
            }
        } else if (this.isHeroSwimming && waterDepth < 0.78) {
            this.isHeroSwimming = false;
            this.heroPos.y = this._getWalkSurfaceElevation(this.heroPos.x, this.heroPos.z, false);
        }

        if (this.isHeroSwimming && !this._wasSwimming) {
            this.onSwimSplash?.();
            this._spawnSwimRipple(this.heroPos.x, this.heroPos.z, 1.5);
        }
        this._wasSwimming = this.isHeroSwimming;

        // Jump / Buoyancy / Demon Hunter Triple-Jump & Glide Physics (y8b2k)
        const jumpTriggered = Boolean(this._jumpJustTriggered);
        this._jumpJustTriggered = false;
        if (this._dhFlipTimer > 0) {
            this._dhFlipTimer = Math.max(0, this._dhFlipTimer - dt);
        }
        if (this._dhWingFlapTimer > 0) {
            this._dhWingFlapTimer = Math.max(0, this._dhWingFlapTimer - dt);
        }
        if (this.heroJumpY > 0 || this.heroJumpVel !== 0) {
            this.heroJumpY += this.heroJumpVel * dt;
            // In Stage 3 (Demon Hunter Fel-Wings Glide) while descending, gravity eases to 9.4 m/s^2 for smooth Demon Hunter gliding!
            const isDhGlidingDescent = !this.isHeroSwimming && this.heroJumpStage === 3 && this.heroJumpVel < 0;
            const grav = this.isHeroSwimming ? 14.0 : (isDhGlidingDescent ? 9.4 : 19.2);
            this.heroJumpVel -= grav * dt;
            if (isDhGlidingDescent && this.heroJumpVel < -4.2) {
                this.heroJumpVel = -4.2; // Terminal Demon Hunter glide sink rate
            }
            if (this.heroJumpY <= 0) {
                this.heroJumpY = 0;
                this.heroJumpVel = 0;
                this.heroJumpStage = 0;
                this._dhFlipTimer = 0;
                this._dhWingFlapTimer = 0;
            }
        } else if (this.heroJumpStage !== 0 && !jumpTriggered) {
            this.heroJumpStage = 0;
        }

        // Update Demon Hunter Spectral Fel-Wings visibility & wingbeat flap (Stage 3 Airborne Glide)
        const showDhWings = !this.isHeroSwimming && !this.isHeroMountedOnTiger && this.heroJumpStage === 3 && this.heroJumpY > 0.04;
        if (this.dhSpectralWingsGroup) {
            this.dhSpectralWingsGroup.visible = showDhWings;
            if (showDhWings) {
                const { wingL, wingR } = this.dhSpectralWingsGroup.userData;
                const flapBurst = this._dhWingFlapTimer > 0
                    ? Math.sin((1 - this._dhWingFlapTimer / 0.55) * Math.PI) * 0.68
                    : Math.sin(elapsed * 5.2) * 0.08;
                if (wingL) wingL.rotation.y = -0.22 + flapBurst;
                if (wingR) wingR.rotation.y = 0.22 - flapBurst;
            }
        }

        // Update Demon Hunter mid-air fel shockwave burst rings
        for (let i = this._dhAirBursts.length - 1; i >= 0; i--) {
            const b = this._dhAirBursts[i];
            b.age += dt;
            if (b.age >= b.maxAge) {
                b.mesh.parent?.remove(b.mesh);
                this._dhAirBursts.splice(i, 1);
                continue;
            }
            const u = b.age / b.maxAge;
            const sc = (0.55 + u * 2.1) * b.maxScale;
            b.mesh.scale.set(sc, sc, 1);
            b.mesh.material.opacity = 0.88 * (1 - u);
        }

        // Update Classic World of Warcraft Hearthstone Channeling Cast & Ground Rune Circle! (85p69)
        if (this.hearthCastState) {
            if (isRunning || this.heroJumpY > 0.06) {
                this.cancelHearthstoneCast("moved");
            } else {
                const st = this.hearthCastState;
                st.elapsed += dt;
                const vfx = this.hearthCastVfxGroup?.userData;
                if (vfx) {
                    const p = Math.min(1, st.elapsed / st.duration);
                    vfx.ringOuter.rotation.z = elapsed * 2.2;
                    vfx.ringInner.rotation.z = -elapsed * 3.4;
                    const pulseSc = 0.92 + Math.sin(elapsed * 7.0) * 0.08 + p * 0.18;
                    vfx.ringOuter.scale.setScalar(pulseSc);
                    vfx.castOrb.position.y = 1.28 + Math.sin(elapsed * 6.5) * 0.08 + p * 0.25;
                    vfx.castOrb.rotation.y = elapsed * 4.5;
                    vfx.castOrb.scale.setScalar(0.85 + p * 0.75);
                    vfx.castLight.intensity = 1.4 + p * 1.6;
                    for (let mi = 0; mi < vfx.motes.length; mi++) {
                        const m = vfx.motes[mi];
                        const hFrac = ((elapsed * 0.85 + mi * 0.1) % 1.0);
                        const ang = elapsed * 3.4 + m.phase;
                        const rad = 0.85 * (1 - hFrac * 0.45);
                        m.mesh.position.set(Math.cos(ang) * rad, 0.12 + hFrac * 2.05, Math.sin(ang) * rad);
                    }
                }
                st.onProgress?.(Math.min(st.duration, st.elapsed), st.duration);
                if (st.elapsed >= st.duration) {
                    const doneCb = st.onComplete;
                    this.hearthCastState = null;
                    if (this.hearthCastVfxGroup) this.hearthCastVfxGroup.visible = false;
                    // Teleport cleanly to Goldshire Central Crossroads (0.5, -9.8) with celebratory emerald burst!
                    this.isHeroSwimming = false;
                    this.isHeroLyingOnChair = false;
                    this.heroPos.set(0.5, this._getWalkSurfaceElevation(0.5, -9.8, false), -9.8);
                    this._spawnDemonHunterAirBurst(0x34d399, 2.2);
                    doneCb?.();
                }
            }
        }

        const isAirborne = !this.isHeroSwimming && (this.heroJumpY > 0.035 || jumpTriggered);
        if (this._wasAirborne && !isAirborne) {
            this.onFootstep?.({
                surface: this._detectFootstepSurface(this.heroPos.x, this.heroPos.z),
                isMounted: Boolean(this.isHeroMountedOnTiger)
            });
        }
        this._wasAirborne = isAirborne;

        // Buoyant water surface floating height when swimming vs grounded terrain/bridge height
        // NOTE: Blizzard's M2 swim (animId=42) clip ALREADY pitches the root skeleton horizontally forward,
        // so keeping activeHumanModel.rotation.x = 0 and lifting displayY to WATER_SURFACE_Y - 0.88 when swimming forward
        // keeps the head, shoulders & breaststroke arms gliding cleanly on top of the water surface!
        let displayY;
        if (this.isHeroSwimming) {
            const swimBob = Math.sin(elapsed * 2.8) * 0.05;
            const targetSubmerge = isRunning ? 0.86 : 1.16;
            this._swimSubmergeDepth = (this._swimSubmergeDepth || 1.16) + (targetSubmerge - (this._swimSubmergeDepth || 1.16)) * Math.min(1, dt * 7.5);
            displayY = WATER_SURFACE_Y - this._swimSubmergeDepth + swimBob + this.heroJumpY;
            this._swimRippleTimer -= dt * (isRunning ? 2.8 : 1.0);
            if (this._swimRippleTimer <= 0) {
                this._swimRippleTimer = 0.65;
                this._spawnSwimRipple(this.heroPos.x, this.heroPos.z, isRunning ? 1.25 : 0.85);
            }
        } else {
            displayY = this.heroPos.y + this.heroJumpY;
        }
        this.heroCat.position.set(this.heroPos.x, displayY, this.heroPos.z);

        let angleDiff = this.heroFacingYaw - this.heroCat.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.heroCat.rotation.y += angleDiff * Math.min(1, dt * 16);
        const targetBankZ = isRunning ? Math.max(-0.048, Math.min(0.048, -angleDiff * 0.085)) : 0;
        this.heroCat.rotation.z += (targetBankZ - this.heroCat.rotation.z) * Math.min(1, dt * 12);

        // Sync Authentic WoW Footsteps / Swim Strokes & GPU M2 Skeletal Animations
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
                    isSwimming: false,
                    isMounted: true,
                    jumpTriggered,
                    dt
                });
            }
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
                if (this.isHeroSwimming) {
                    // Blizzard's M2 swim clip already pitches the body horizontally; just add gentle breaststroke glide surge!
                    const strokeSurge = isRunning ? Math.sin(this._walkCycle * 0.9) * 0.05 : 0;
                    activeHumanModel.position.set(0, strokeSurge, 0);
                    activeHumanModel.rotation.set(
                        0,
                        isRunning ? Math.sin(this._walkCycle * 0.5) * 0.05 : 0,
                        isRunning ? Math.cos(this._walkCycle * 0.5) * 0.04 : 0
                    );
                } else if (!this.isHeroSwimming && this._dhFlipTimer > 0) {
                    // Stage 2 Demon Hunter 360° Mid-Air Front Somersault Flip around waist center-of-mass (Y = 1.02m)! (y8b2k)
                    const flipU = 1.0 - this._dhFlipTimer / this._dhFlipDuration;
                    const flipAngle = flipU * Math.PI * 2;
                    const pivotY = 1.02;
                    activeHumanModel.rotation.set(flipAngle, 0, 0);
                    activeHumanModel.position.set(
                        0,
                        pivotY * (1 - Math.cos(flipAngle)),
                        -pivotY * Math.sin(flipAngle)
                    );
                } else if (showDhWings) {
                    // Stage 3 Demon Hunter Winged Glide Forward Lean
                    activeHumanModel.position.set(0, 0, 0);
                    activeHumanModel.rotation.set(0.24, 0, 0);
                } else {
                    const strideBounce = (isRunning && !isAirborne) ? Math.abs(Math.sin(this._walkCycle)) * 0.088 : 0.0;
                    const strideLeanX = (isRunning && !isAirborne) ? 0.10 : 0.0;
                    const strideTwistY = (isRunning && !isAirborne) ? Math.sin(this._walkCycle) * 0.115 : 0.0;
                    const strideSwayZ = (isRunning && !isAirborne) ? Math.cos(this._walkCycle) * 0.038 : 0.0;
                    activeHumanModel.position.set(0, strideBounce, 0);
                    activeHumanModel.rotation.set(strideLeanX, strideTwistY, strideSwayZ);
                }
            }
            if (isRunning && !isAirborne) {
                const cadence = this.isHeroSwimming ? 6.4 : Math.max(8.5, actualMoveSpeed * 1.52);
                this._walkCycle += dt * cadence;
                const strideDiv = this.isHeroSwimming ? (Math.PI * 2.4) : Math.PI;
                const strideIdx = Math.floor(this._walkCycle / strideDiv);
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
                    isSwimming: this.isHeroSwimming,
                    isMounted: false,
                    isCastingHearthstone: Boolean(this.hearthCastState),
                    isDemonHunterGliding: showDhWings,
                    jumpTriggered,
                    dt
                });
            }
        }
    }

    _updateNpcsAndEnvironment(dt, elapsed) {
        for (const entry of this.npcEntries.values()) {
            const baseMarkerY = entry.id === "quartermaster"
                ? 3.18
                : (entry.id === "commander" ? 3.25 : (entry.id === "loremaster" ? 2.68 : 2.45));
            entry.marker.rotation.y = elapsed * 1.9;
            entry.marker.position.y = baseMarkerY + Math.sin(elapsed * 3.1) * 0.08;
        }

        // 1. Illidan Stormrage (commander) — keeps Demon Wings majestically spread open in authentic Blizzard stand & battle-roar poses (ra9e2)
        if (this.illidanNpcMesh?.userData?.animator) {
            const anim = this.illidanNpcMesh.userData.animator;
            const st = this._illidanAnimState || (this._illidanAnimState = { timer: 4.8, stepIdx: 0 });
            const seq = [
                ["stand", 5.5],
                ["roar", 1.6]
            ];
            st.timer -= dt;
            if (st.timer <= 0) {
                st.stepIdx = (st.stepIdx + 1) % seq.length;
                st.timer = seq[st.stepIdx][1];
                anim.playDirectClip(seq[st.stepIdx][0], dt, { fadeDuration: 0.30, restart: true });
            } else {
                anim.playDirectClip(seq[st.stepIdx][0], dt, { fadeDuration: 0.30 });
            }
        }

        // 2. Priestess of the Moon Tyrande Whisperwind Riding Her White Tiger (quartermaster — mqqsp)
        if (this.tyrandeTigerMesh) {
            this._tyrandeRoarTimer = (this._tyrandeRoarTimer ?? 9.5) - dt;
            const doRoar = this._tyrandeRoarTimer <= 0;
            if (doRoar) this._tyrandeRoarTimer = 14.0;
            animateWowQuadrupedDeform(this.tyrandeTigerMesh, {
                isRunning: false,
                isAirborne: false,
                roarTriggered: doRoar,
                dt
            });
        }
        if (this.tyrandeNpcMesh?.userData?.animator) {
            this.tyrandeNpcMesh.userData.animator.playDirectClip("mount", dt, { fadeDuration: 0.20 });
            const qmEntry = this.npcEntries.get("quartermaster");
            if (qmEntry && this.tyrandeRiderHolder && this.tyrandeTigerMesh?.userData?.attachments?.mountSeat) {
                qmEntry.group.updateMatrixWorld(true);
                const seatWorld = new THREE.Vector3();
                this.tyrandeTigerMesh.userData.attachments.mountSeat.getWorldPosition(seatWorld);
                qmEntry.group.worldToLocal(seatWorld);
                this.tyrandeRiderHolder.position.copy(seatWorld);
            }
        }

        // 3. Arthas Wielding Frostmourne (loremaster) — Original-Game Dynamic Actions & Crossroads Patrol! (8679g)
        if (this.arthasNpcMesh?.userData?.animator && this._arthasDirector) {
            const anim = this.arthasNpcMesh.userData.animator;
            const dir = this._arthasDirector;
            const entry = this.npcEntries.get("loremaster");
            // Original Wrath of the Lich King animation & patrol script:
            // stand -> stand1 (survey & shift Frostmourne) -> walk patrol to East Crossroads -> stand3 (channel Frostmourne runes) -> roar/castOmni -> walk back -> stand2 -> salute
            const script = [
                { clip: "stand", dur: 3.0, move: null, yaw: 0.42 },
                { clip: "stand1", dur: 7.2, move: null, yaw: 0.42 },
                { clip: "walk", dur: 1.65, move: "toPatrol", yaw: 1.22 },
                { clip: "stand3", dur: 6.4, move: null, yaw: 0.65 },
                { clip: "roar", dur: 1.48, move: null, yaw: 0.55 },
                { clip: "stand2", dur: 4.2, move: null, yaw: 0.55 },
                { clip: "walk", dur: 1.65, move: "toHome", yaw: -1.92 },
                { clip: "salute", dur: 4.8, move: null, yaw: 0.42 }
            ];
            dir.timer -= dt;
            let restartClip = false;
            if (dir.timer <= 0) {
                dir.phaseIdx = (dir.phaseIdx + 1) % script.length;
                dir.timer = script[dir.phaseIdx].dur;
                restartClip = true;
            }
            const cur = script[dir.phaseIdx];
            anim.playDirectClip(cur.clip, dt, {
                fadeDuration: 0.25,
                timeScale: cur.clip === "walk" ? 0.96 : 1.0,
                restart: restartClip
            });

            if (entry) {
                const g = entry.group;
                if (cur.move === "toPatrol" || cur.move === "toHome") {
                    const tx = cur.move === "toPatrol" ? dir.patrolX : dir.homeX;
                    const tz = cur.move === "toPatrol" ? dir.patrolZ : dir.homeZ;
                    const progress = 1.0 - Math.max(0, Math.min(1, dir.timer / cur.dur));
                    const sx = cur.move === "toPatrol" ? dir.homeX : dir.patrolX;
                    const sz = cur.move === "toPatrol" ? dir.homeZ : dir.patrolZ;
                    const nx = sx + (tx - sx) * progress;
                    const nz = sz + (tz - sz) * progress;
                    g.position.set(nx, getElwynnTerrainHeight(nx, nz), nz);
                }
                // Smoothly turn Arthas toward target yaw
                let dYaw = cur.yaw - g.rotation.y;
                while (dYaw > Math.PI) dYaw -= Math.PI * 2;
                while (dYaw < -Math.PI) dYaw += Math.PI * 2;
                g.rotation.y += dYaw * Math.min(1, dt * 5.2);

                // Keep click-to-talk approach position smoothly in front of Arthas
                const apX = g.position.x + Math.sin(0.42) * 2.0;
                const apZ = g.position.z + Math.cos(0.42) * 2.0;
                entry.approachPos.set(apX, getElwynnTerrainHeight(apX, apZ), apZ);
            }
            if (this.arthasFrostLight) {
                const boost = (cur.clip === "stand3" || cur.clip === "roar" || cur.clip === "salute") ? 2.15 : 1.35;
                this.arthasFrostLight.intensity = boost + Math.sin(elapsed * 4.5) * 0.25;
            }
        }

        // 4. Plants vs. Zombies 3D Gatling Pea Idle Bounce, 4-Barrel Rotor Spin & Rapid Pea-Volley Projectiles! (og70m)
        if (this.gatlingPeaGroup?.userData) {
            const ud = this.gatlingPeaGroup.userData;
            // Classic PvZ rhythmic bounce & leaf wave
            const bounce = Math.sin(elapsed * 4.6) * 0.045;
            const sway = Math.cos(elapsed * 2.3) * 0.045;
            ud.stemPivot.scale.y = 1.0 + bounce * 0.85;
            ud.stemPivot.rotation.z = sway;
            for (let i = 0; i < ud.leaves.length; i++) {
                ud.leaves[i].rotation.x = Math.sin(elapsed * 4.6 + i * 1.2) * 0.08;
            }

            // Barrel rotor spin (fast spin during active 4-pea burst, steady idle cruise spin otherwise)
            const spinRate = ud.burstQueue > 0 ? 22.0 : 3.2;
            ud.gatlingRotor.rotation.z += dt * spinRate;

            if (ud.burstQueue > 0) {
                ud.shotCooldown -= dt;
                if (ud.shotCooldown <= 0) {
                    ud.burstQueue -= 1;
                    ud.shotCooldown = 0.092;
                    ud.recoil = 0.11;
                    ud.flashAlpha = 0.92;
                    this._spawnGatlingPeaProjectile();
                }
            } else {
                ud.nextVolleyTimer -= dt;
                if (ud.nextVolleyTimer <= 0) {
                    ud.nextVolleyTimer = 2.85;
                    ud.burstQueue = 4;
                    ud.shotCooldown = 0.02;
                }
            }

            ud.recoil = Math.max(0, ud.recoil - dt * 0.85);
            ud.flashAlpha = Math.max(0, ud.flashAlpha - dt * 9.5);
            ud.headPivot.position.z = 0.02 - ud.recoil;
            ud.headPivot.rotation.x = -ud.recoil * 0.65;
            ud.muzzleFlash.material.opacity = ud.flashAlpha;
            ud.muzzleFlash.visible = ud.flashAlpha > 0.02;
        }

        // Update flying Green Pea projectiles & pea-splat droplets
        for (let i = (this.gatlingPeaShots?.length || 0) - 1; i >= 0; i--) {
            const p = this.gatlingPeaShots[i];
            p.age += dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
            if (p.age >= p.maxAge) {
                this._spawnPeaSplatDroplets(p.mesh.position);
                p.mesh.parent?.remove(p.mesh);
                this.gatlingPeaShots.splice(i, 1);
            }
        }
        for (let i = (this.gatlingPeaSplatPuffs?.length || 0) - 1; i >= 0; i--) {
            const sp = this.gatlingPeaSplatPuffs[i];
            sp.age += dt;
            if (sp.age >= sp.maxAge) {
                sp.mesh.parent?.remove(sp.mesh);
                this.gatlingPeaSplatPuffs.splice(i, 1);
                continue;
            }
            sp.mesh.position.x += sp.vx * dt;
            sp.mesh.position.y += sp.vy * dt;
            sp.mesh.position.z += sp.vz * dt;
            sp.vy -= 9.8 * dt;
            sp.mesh.material.opacity = Math.max(0, 1 - sp.age / sp.maxAge);
        }

        if (this.waterMesh) {
            this.waterMesh.position.y = Math.sin(elapsed * 2.0) * 0.022;
        }
        if (this.waterTex) {
            this.waterTex.offset.x = -(elapsed * 0.038) % 1; // Flows eastward toward the Great Sea!
        }
        if (this.seaTex) {
            this.seaTex.offset.x = Math.sin(elapsed * 0.35) * 0.08;
            this.seaTex.offset.y = (elapsed * 0.015) % 1;
        }
        for (const sf of this.surfFoamStrips) {
            const wave = Math.sin(elapsed * 1.8 + sf.phase);
            sf.mesh.position.x = sf.baseX - wave * 1.65;
            sf.mesh.material.opacity = 0.28 + Math.max(0, wave) * 0.42;
            sf.mesh.scale.x = 0.75 + Math.abs(wave) * 0.65;
        }

        // Update Swimming Water Ripples
        for (let i = this.swimRipples.length - 1; i >= 0; i--) {
            const rp = this.swimRipples[i];
            rp.age += dt;
            if (rp.age >= rp.maxAge) {
                rp.mesh.parent?.remove(rp.mesh);
                this.swimRipples.splice(i, 1);
                continue;
            }
            const u = rp.age / rp.maxAge;
            const sc = (0.45 + u * 2.2) * rp.maxScale;
            rp.mesh.scale.set(sc, sc, 1);
            rp.mesh.material.opacity = 0.75 * (1 - u);
        }

        // Update Druid Shapeshift Cyclone VFX
        for (let i = this.shapeshiftEffects.length - 1; i >= 0; i--) {
            const fx = this.shapeshiftEffects[i];
            fx.age += dt;
            if (fx.age >= fx.maxAge) {
                fx.root.parent?.remove(fx.root);
                this.shapeshiftEffects.splice(i, 1);
                continue;
            }
            const u = fx.age / fx.maxAge;
            const fade = 1 - u;
            fx.root.position.set(this.heroPos.x, this.heroPos.y + this.heroJumpY, this.heroPos.z);
            fx.ring1.position.y = 0.15 + u * 2.15;
            fx.ring1.scale.setScalar(0.65 + u * 1.25);
            fx.ring1.rotation.z = fx.age * 11.0;
            fx.ring1.material.opacity = fade * 0.92;

            fx.ring2.position.y = 1.95 - u * 1.45;
            fx.ring2.scale.setScalar(0.75 + u * 0.95);
            fx.ring2.rotation.z = -fx.age * 13.0;
            fx.ring2.material.opacity = fade * 0.85;

            fx.auraSprite.material.opacity = Math.sin(u * Math.PI) * 0.92;
            const as = 2.2 + Math.sin(u * Math.PI) * 1.3;
            fx.auraSprite.scale.set(as, as * 1.15, as);
            fx.flashLight.intensity = fade * 3.8;

            for (const lf of fx.leaves) {
                const ang = lf.baseAng + fx.age * lf.spinSpeed;
                const rad = lf.baseR + u * 1.05;
                lf.mesh.position.set(Math.cos(ang) * rad, lf.baseY + u * 1.45, Math.sin(ang) * rad);
                lf.mesh.rotation.y = -ang;
                lf.mesh.rotation.z = fx.age * 8.0;
                lf.mesh.material.opacity = fade * 0.95;
            }
        }

        for (const f of this.koiFish) {
            const t = elapsed * f.speed + f.phase;
            const nx = f.centerX + Math.sin(t) * f.radiusX;
            const nz = getCrystalbrookCenterZ(nx) + Math.cos(t * 0.82) * 3.2;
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
            this.innHearthLight.intensity = 3.8 + Math.sin(elapsed * 11) * 0.55;
        }
        for (const sp of this.smokePuffs) {
            const cycle = (elapsed * 0.28 + sp.offset) % 1;
            sp.mesh.position.y = 18.5 + cycle * 4.8;
            sp.mesh.position.x = 2.6 + Math.sin(cycle * 5) * 0.45;
            const s = 0.7 + cycle * 1.3;
            sp.mesh.scale.set(s, s, s);
            sp.mesh.material.opacity = (1 - cycle) * 0.48;
        }

        if (this.homeFloorRuneRing) {
            this.homeFloorRuneRing.rotation.y = elapsed * 0.28;
        }
        if (this.homeCrystalMesh) {
            this.homeCrystalMesh.rotation.y = elapsed * 0.85;
            this.homeCrystalMesh.position.y = Math.sin(elapsed * 2.1) * 0.08;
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

        // Rigged White Tiger King Bangalash (虎王邦加拉什): Stand breathing + authentic WoW skeletal Roar (animId=16)!
        if (this.homeCatMesh) {
            const roarTrig = Boolean(this._catPetRoarTrigger);
            this._catPetRoarTrigger = false;
            animateWowQuadrupedDeform(this.homeCatMesh, {
                isRunning: false,
                isAirborne: false,
                roarTriggered: roarTrig,
                dt
            });
            if (this._catPetAnimTimer > 0) {
                this._catPetAnimTimer -= dt;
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
        const focusX = this.isHeroLyingOnChair ? -14.60 : this.heroPos.x;
        const focusZ = this.isHeroLyingOnChair ? 57.50 : this.heroPos.z;
        const baseY = this.isHeroLyingOnChair
            ? (HOME_FLOOR_Y + 0.95)
            : (this.isHeroSwimming ? (WATER_SURFACE_Y - 0.85) : this.heroPos.y);
        const focusY = baseY + 1.28 + this.heroJumpY * 0.35;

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
        const portraitBoost = aspect < 1.15 ? (1.15 - aspect) * 6.5 : 0;
        const isIndoors = zone === "inn" || zone === "home";
        // Full 360° Vertical Camera Pitch Orbit (-PI .. +PI) without gimbal lock (e91q2: 镜头俯仰角度为360度)!
        const effPitch = this.cameraPitch;
        let effDist = isIndoors ? Math.min(5.2, this.cameraDist * 0.50 + portraitBoost * 0.25) : (this.cameraDist + portraitBoost);

        const sinY = Math.sin(this.cameraYaw);
        const cosY = Math.cos(this.cameraYaw);
        const cosP = Math.cos(effPitch);
        const sinP = Math.sin(effPitch);
        this.camera.up.set(0, cosP >= 0 ? 1 : -1, 0);

        let horizDist = cosP * effDist;
        let camX = focusX + sinY * horizDist;
        let camZ = focusZ + cosY * horizDist;
        const minSurfaceY = Math.max(WATER_SURFACE_Y + 0.38, getElwynnTerrainHeight(camX, camZ) + 0.42);
        const groundAtCam = zone === "yard" ? minSurfaceY : (baseY + 0.42);
        const rawCamY = focusY + sinP * effDist;
        let camY = Math.max(groundAtCam, rawCamY);
        // When the lower half of the 360° vertical pitch sphere dips below terrain/floor, keep camera safely above ground
        // while elevating lookY continuously so the player's view angle rotates smoothly through all 360° (sky zenith & full loop)!
        const groundLiftOffset = camY - rawCamY;

        // Authentic World of Warcraft 3D Spring-Arm Camera Collision (8rgu1):
        // Raycasts from hero head/shoulders OUTWARD against ALL intact building walls & ceilings (tested double-sided)
        // so the camera NEVER clips outside any wall or roof while preserving 100% intact ceilings, rafters, windows & interiors!
        if (isIndoors) {
            const activeModel = zone === "inn" ? this.innModelGroup : this.homeModelGroup;
            if (activeModel) {
                if (!this._indoorCamRay) this._indoorCamRay = new THREE.Raycaster();
                const focusVec = new THREE.Vector3(focusX, focusY + 0.14, focusZ);
                const camVec = new THREE.Vector3(camX, camY, camZ);
                const toCam = camVec.clone().sub(focusVec);
                const fullDist = toCam.length();
                if (fullDist > 0.35) {
                    const dirToCam = toCam.clone().divideScalar(fullDist);
                    this._indoorCamRay.set(focusVec, dirToCam);
                    this._indoorCamRay.near = 0.20;
                    this._indoorCamRay.far = fullDist + 0.25;
                    const allMeshes = activeModel.userData.allMeshes || [];
                    const prevSides = allMeshes.map((m) => m.material.side);
                    for (const m of allMeshes) m.material.side = THREE.DoubleSide;
                    const hits = allMeshes.length ? this._indoorCamRay.intersectObjects(allMeshes, false) : [];
                    for (let i = 0; i < allMeshes.length; i++) allMeshes[i].material.side = prevSides[i];

                    if (hits.length > 0 && hits[0].distance < fullDist) {
                        const safeDist = Math.max(1.35, hits[0].distance - 0.34);
                        camX = focusX + dirToCam.x * safeDist;
                        camY = Math.max(groundAtCam, focusY + 0.14 + dirToCam.y * safeDist);
                        camZ = focusZ + dirToCam.z * safeDist;
                    }
                }
            }
        }

        this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * (isIndoors ? 22.0 : 14.0)));
        if (groundLiftOffset > 0.001) {
            // Preserve exact 360° pitch direction (-sinY*cosP, -sinP, -cosY*cosP) from the ground-clamped camera!
            this.camera.lookAt(
                this.camera.position.x - sinY * cosP * effDist,
                this.camera.position.y - sinP * effDist,
                this.camera.position.z - cosY * cosP * effDist
            );
        } else {
            this.camera.lookAt(focusX, focusY, focusZ);
        }
        if (this.skyDome) {
            this.skyDome.position.set(focusX, 0, focusZ);
        }
        this._updateDynamicWallCutaway(zone, focusX, focusY, focusZ);

        if (this.heroKeyLight) {
            this.heroKeyLight.position.set(focusX + sinY * 2.4 + 0.8, focusY + 1.5, focusZ + cosY * 2.4);
        }
        this._updateCelestialAndWeather(dt, this.clock.elapsedTime, focusX, focusY, focusZ);
    }

    _projectFloatingLabels() {
        if (!this.labelsLayer || !this.container) return;
        const W = this.container.clientWidth;
        const H = this.container.clientHeight;
        if (W <= 0 || H <= 0) return;

        const projectOne = (el, worldVec3) => {
            if (!el) return;
            const p = worldVec3.clone().project(this.camera);
            if (p.z > 1 || p.z < -1) {
                el.style.display = "none";
                return;
            }
            const sx = (p.x * 0.5 + 0.5) * W;
            const sy = (-p.y * 0.5 + 0.5) * H;
            if (sx < -90 || sx > W + 90 || sy < -60 || sy > H + 60) {
                el.style.display = "none";
                return;
            }
            el.style.display = "";
            el.style.left = `${sx}px`;
            el.style.top = `${sy}px`;
        };

        // Hide protagonist's own overhead nameplate per Classic WoW immersion (hlqp5)
        if (this.heroLabelEl) {
            this.heroLabelEl.style.display = "none";
        }

        for (const entry of this.npcEntries.values()) {
            // Occlude indoor building NPC overhead nameplates behind closed walls when player is outside that building!
            if (entry.indoorZone && this.activeBuildingZone !== entry.indoorZone) {
                entry.labelWrap.style.display = "none";
                continue;
            }
            const dist = Math.hypot(this.heroPos.x - entry.group.position.x, this.heroPos.z - entry.group.position.z);
            if (dist > 64.0) {
                entry.labelWrap.style.display = "none";
                continue;
            }
            const labelH = entry.id === "quartermaster"
                ? 3.72
                : (entry.id === "commander" ? 3.75 : (entry.id === "loremaster" ? 3.42 : 2.88));
            projectOne(
                entry.labelWrap,
                new THREE.Vector3(entry.group.position.x, entry.group.position.y + labelH, entry.group.position.z)
            );
        }

        if (this.yardTigerLabelEl && this.yardTigerProp) {
            if (this.yardTigerProp.visible && Math.hypot(this.heroPos.x - 18.0, this.heroPos.z - 40.0) < 42.0) {
                projectOne(
                    this.yardTigerLabelEl,
                    new THREE.Vector3(18.0, this.yardTigerProp.position.y + 1.95, 40.0)
                );
            } else {
                this.yardTigerLabelEl.style.display = "none";
            }
        }

        if (this.gatlingPeaLabelEl && this.gatlingPeaGroup) {
            const gpPos = this.gatlingPeaGroup.position;
            const sameZone = !this.gatlingPeaZone || this.gatlingPeaZone === "yard"
                ? this.activeBuildingZone === "yard"
                : this.activeBuildingZone === this.gatlingPeaZone;
            if (sameZone && Math.hypot(this.heroPos.x - gpPos.x, this.heroPos.z - gpPos.z) < 48.0) {
                projectOne(
                    this.gatlingPeaLabelEl,
                    new THREE.Vector3(gpPos.x, gpPos.y + 2.05, gpPos.z)
                );
            } else {
                this.gatlingPeaLabelEl.style.display = "none";
            }
        }

        if (this.scarecrowLabelEl && this.frontFarmGroup) {
            const dCrow = Math.hypot(this.heroPos.x + 24.2, this.heroPos.z - 39.2);
            if (dCrow < 34.0 && this.activeBuildingZone === "yard") {
                projectOne(this.scarecrowLabelEl, new THREE.Vector3(-24.1, 0.36 + 1.72, 39.2));
            } else {
                this.scarecrowLabelEl.style.display = "none";
            }
        }

        for (const item of this.homeInteractables.values()) {
            const dist = Math.hypot(this.heroPos.x - item.labelWorldPos.x, this.heroPos.z - item.labelWorldPos.z);
            if (this.activeBuildingZone === "home" || dist < 24.0) {
                projectOne(item.labelWrap, item.labelWorldPos);
            } else {
                item.labelWrap.style.display = "none";
            }
        }

        if (this.catSpeechEl && !this.catSpeechEl.classList.contains("is-hidden") && this.homeCatGroup) {
            projectOne(
                this.catSpeechEl,
                new THREE.Vector3(
                    this.homeCatGroup.position.x,
                    this.homeCatGroup.position.y + 2.38,
                    this.homeCatGroup.position.z
                )
            );
        } else if (this.catSpeechEl) {
            this.catSpeechEl.style.display = "none";
        }
    }
}
