/**
 * wow_models.js - Authentic World of Warcraft WMO / Rigged M2 Binary Mesh & Skeleton Loader (.wmesh),
 * GPU THREE.SkinnedMesh + THREE.AnimationMixer (Stand / Walk / Run / 3-Stage Jump / SwimIdle / Swim / Roar / Mount),
 * High-Luminosity Back-Sheathed Arcane Mage Greatstaff, and 340m x 340m 2x-Scale World + 5x River + Wetlands Coast Terrain
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";

const MODELS_BASE = "/apps/wow-quest-log/assets/models";
const MODEL_TEX_BASE = "/apps/wow-quest-log/assets/models/tex";
const ASSET_CACHE_VER = "7.1.0";

export const WATER_SURFACE_Y = -0.22;

function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

function rectFlatWeight(x, z, minX, maxX, minZ, maxZ, margin = 6.0) {
    const dx = x < minX ? (minX - x) : (x > maxX ? (x - maxX) : 0);
    const dz = z < minZ ? (minZ - z) : (z > maxZ ? (z - maxZ) : 0);
    const dist = Math.hypot(dx, dz);
    return 1.0 - smoothstep(0.0, margin, dist);
}

function circleFlatWeight(x, z, cx, cz, innerR, outerR) {
    const d = Math.hypot(x - cx, z - cz);
    return 1.0 - smoothstep(innerR, outerR, d);
}

export function getCrystalbrookCenterZ(x) {
    if (Math.abs(x - 2.0) < 11.0) return 16.0;
    const blend = smoothstep(11.0, 24.0, Math.abs(x - 2.0));
    return 16.0 + (Math.sin(x * 0.018) * 9.5 + Math.sin(x * 0.045) * 2.4) * blend;
}

export function getRiverHalfWidth(x) {
    // 5x wider navigable river (26.0m+ total width = 13.0m+ half-width), widening into a grand estuary at the East Wetlands Coast!
    const westMeander = x < -120.0 ? Math.sin(x * 0.011) * 2.2 : 0.0;
    const estuaryBoost = x > 175.0 ? smoothstep(175.0, 255.0, x) * 22.0 : 0.0;
    return 13.0 + westMeander + estuaryBoost;
}

export function getWetlandsCoastlineX(z) {
    return 240.0 + Math.sin(z * 0.0065) * 44.0 + Math.cos(z * 0.019) * 14.0;
}

/**
 * 10x Expanded (3200m x 3200m mesh, 3000m x 2900m walkable/swimmable) Continuous 3D Rolling Elwynn,
 * Westfall Highlands, Northshire Valley, Duskwood Meadows & East Wetlands Great Sea Terrain Heightfield:
 * - Preserves 1.3m sub-meter precision around Goldshire's 2x buildings, coplanar bridge & 5x river;
 * - Extends walkable meadows, rolling hills, grand highways, 1850m river & swimmable Great Sea + Coastal Island 10x!
 */
export function getElwynnTerrainHeight(x, z) {
    // 1. Local & 10x Continental Multi-Octave Rolling Hills (bounded smoothly across +-1600m!)
    const wave1 = Math.sin(x * 0.045 + 0.55) * Math.cos(z * 0.042 - 0.35) * 1.75;
    const wave2 = Math.sin((x * 0.8 + z * 1.1) * 0.032 + 1.15) * 1.20;
    const wave3 = Math.cos(x * 0.095 - z * 0.085) * 0.42;

    // Smooth bounded macro rolling hills across the 10x outer continent (West/North/South meadows & highlands)
    const distFromHub = Math.hypot(Math.min(x, 150.0) - 5.0, z - 16.0);
    const outerBlend = x < 210.0 ? smoothstep(75.0, 420.0, distFromHub) : 0.0;
    const macroContinentHills = outerBlend * (
        5.8 +
        4.6 * Math.sin(x * 0.0062 + 0.4) * Math.cos(z * 0.0058 - 0.3) +
        2.8 * Math.sin((x * 0.7 - z * 0.9) * 0.011 + 0.8)
    );

    // Scenic hill landmarks for Authentic World of Warcraft Goldshire Village Layout (r2arr + 5wr5f + bv286)
    const watchtowerHill = 2.25 * Math.exp(-((x + 64.0) ** 2 + (z + 62.0) ** 2) / 280.0);
    const smithyKnoll = 0.18 * Math.exp(-((x + 24.0) ** 2 + (z + 22.0) ** 2) / 220.0);
    const frostsaberKnoll = 1.15 * Math.exp(-((x - 18.0) ** 2 + (z - 40.0) ** 2) / 180.0);

    let h = 0.48 + wave1 * 0.62 + wave2 * 0.52 + wave3 * 0.40 + macroContinentHills + watchtowerHill + smithyKnoll + frostsaberKnoll;

    // 2. Smooth architectural terraces & exact L-shaped sub-floor depressions so native WMO floors/foundations sit 100% coplanar with terrain!
    const wPlaza = circleFlatWeight(x, z, 0.5, -9.8, 9.5, 18.0);
    h = h * (1 - wPlaza) + 0.36 * wPlaza;

    // East of Goldshire Crossroads: 2x-Area Lion's Pride Inn (exact L-shaped interior footprint so no grass pokes inside & no exterior trench!)
    const wInn = rectFlatWeight(x, z, -1.0, 40.5, -97.0, -10.0, 6.0);
    h = h * (1 - wInn) + 0.12 * wInn;
    const wInnFoyerSub = rectFlatWeight(x, z, 18.8, 28.8, -28.8, -14.2, 0.8);
    const wInnHallSub = rectFlatWeight(x, z, 2.1, 36.6, -94.6, -23.0, 0.9);
    const wInnSub = Math.max(wInnFoyerSub, wInnHallSub);
    h = h * (1 - wInnSub) + (-1.05) * wInnSub;

    // Northwest Stormwind Highway Entrance: Stone Guard Tower (-74, -66)
    const wTower = circleFlatWeight(x, z, -74.0, -66.0, 7.5, 15.0);
    h = h * (1 - wTower) + 2.60 * wTower;

    // Northwest of Goldshire Crossroads: Goldshire Blacksmith Forge (-24, -22)
    const wSmith = circleFlatWeight(x, z, -24.0, -22.0, 9.0, 15.0);
    h = h * (1 - wSmith) + 0.38 * wSmith;

    // West Goldshire Town Green (cleanly separated from NW Blacksmith & 20m+ north of river!): Goldshire Tradesman Cottage (-75..-48.5, -48..-17)
    const wWestHouse = rectFlatWeight(x, z, -76.0, -47.5, -49.0, -16.5, 4.5);
    h = h * (1 - wWestHouse) + 0.40 * wWestHouse;

    // South-Bank Manor Home ("我的家"): exact L-shaped interior sub-floor depression so native WMO floor is 100% coplanar & clean!
    const wHome = rectFlatWeight(x, z, -49.0, -7.0, 36.0, 84.0, 5.5);
    h = h * (1 - wHome) + 0.36 * wHome;
    const wHomeNorthSub = rectFlatWeight(x, z, -43.7, -12.5, 49.1, 65.0, 0.7);
    const wHomeSouthSub = rectFlatWeight(x, z, -31.9, -12.5, 64.4, 79.9, 0.7);
    const wHomeSub = Math.max(wHomeNorthSub, wHomeSouthSub);
    h = h * (1 - wHomeSub) + (-0.65) * wHomeSub;

    const wBridgeN = circleFlatWeight(x, z, 2.0, -0.4, 4.8, 10.5);
    h = h * (1 - wBridgeN) + 0.36 * wBridgeN;
    const wBridgeS = circleFlatWeight(x, z, 2.0, 32.4, 4.8, 10.5);
    h = h * (1 - wBridgeS) + 0.36 * wBridgeS;

    // 2b. Carve Swimmable Crystal Lake (水晶湖) directly East of Goldshire & Lion's Pride Inn (X ~ 106, Z ~ -38)!
    const clNorm = Math.hypot((x - 106.0) / 30.0, (z + 38.0) / 21.0);
    if (clNorm < 1.18) {
        const wLake = 1.0 - smoothstep(0.76, 1.16, clNorm);
        h = h * (1 - wLake) + (-2.75) * wLake;
    }

    // 3. Carve 5x Wider Navigable & Swimmable Crystalbrook River Channel across the entire 10x Continent!
    const coastLineX = getWetlandsCoastlineX(z);
    if (x < coastLineX + 25.0) {
        const riverCenterZ = getCrystalbrookCenterZ(x);
        const halfW = getRiverHalfWidth(x);
        const distRiver = Math.abs(z - riverCenterZ);
        if (distRiver < halfW + 3.2) {
            const wRiver = 1.0 - smoothstep(halfW - 3.6, halfW + 3.2, distRiver);
            h = h * (1 - wRiver) + (-2.85) * wRiver;
        }
    }

    // 4. Carve 3km Winding East Wetlands Sandy Beach & Vast Swimmable Great Sea + Walkable Coastal Emerald Island!
    if (x > coastLineX - 18.0) {
        const wSea = smoothstep(coastLineX - 18.0, coastLineX + 20.0, x);
        h = h * (1 - wSea) + (-3.25) * wSea;
    }

    // Scenic Walkable Wetlands Emerald Isle out in the Great Sea at (520, 42), radius ~72m!
    const distIsle = Math.hypot(x - 520.0, z - 42.0);
    if (distIsle < 92.0) {
        const wIsle = 1.0 - smoothstep(46.0, 92.0, distIsle);
        const isleCrown = 4.2 * Math.cos(Math.min(1, distIsle / 76.0) * Math.PI * 0.5);
        h = h * (1 - wIsle) + isleCrown * wIsle;
    }

    return h;
}

export function buildRollingElwynnTerrainMesh(grassTex, { segs = 216 } = {}) {
    // Nonlinear single-mesh coordinate warper spanning 3200m x 3200m (-1600m .. +1600m):
    // Concentrates ~1.35m high vertex density around Goldshire/River/Buildings while seamlessly covering 10x continent!
    const halfWorld = 1600.0;
    const geo = new THREE.PlaneGeometry(2.0, 2.0, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const colors = new Float32Array(pos.count * 3);

    const warpCoord = (u) => halfWorld * (0.095 * u + 0.905 * u * u * u);

    for (let i = 0; i < pos.count; i++) {
        const ux = Math.max(-1, Math.min(1, pos.getX(i)));
        const uz = Math.max(-1, Math.min(1, pos.getZ(i)));
        const vx = warpCoord(ux);
        const vz = warpCoord(uz);
        const vy = getElwynnTerrainHeight(vx, vz);
        pos.setXYZ(i, vx, vy, vz);

        // Constant world-meter grass UV density (1 tile every 7.5m across all 3200m x 3200m — zero outer stretching & zero horizon moire!)
        uv.setXY(i, vx / 7.5, vz / 7.5);

        let r = 0.95;
        let g = 1.00;
        let b = 0.91;
        const coastX = getWetlandsCoastlineX(vz);
        if (vy < 0.28) {
            const t = Math.min(1, (0.28 - vy) / 1.55);
            if (vx > coastX - 24.0) {
                // Warm golden Wetlands coastal & island beach sand
                r = 0.95 * (1 - t) + 0.94 * t;
                g = 1.00 * (1 - t) + 0.85 * t;
                b = 0.91 * (1 - t) + 0.63 * t;
            } else {
                r = 0.95 * (1 - t) + 0.62 * t;
                g = 1.00 * (1 - t) + 0.66 * t;
                b = 0.91 * (1 - t) + 0.50 * t;
            }
        } else if (vy > 1.5) {
            const t = Math.min(1, (vy - 1.5) / 9.5);
            r = 0.95 + t * 0.08;
            g = 1.00 + t * 0.03;
            b = 0.91 - t * 0.05;
        }
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(1, 1);

    const mat = new THREE.MeshStandardMaterial({
        map: grassTex,
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.02
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
}

/**
 * Authentic World of Warcraft Skeletal Animation State Machine (THREE.AnimationMixer):
 *   - stand (0), walk (4), run (5)
 *   - 3-stage Jump: jumpStart (37) -> jump (38) -> jumpEnd (39)
 *   - Swimming: swimIdle (41) & swim (42)
 *   - Tiger Roar: roar (16)
 *   - Mounted Riding: mount (91)
 */
export class WowSkeletalAnimator {
    constructor(rootGroup, clips, limbBones = null) {
        this.rootGroup = rootGroup;
        this.mixer = new THREE.AnimationMixer(rootGroup);
        this.actions = new Map();
        this.limbBones = limbBones; // { armL, armR, thighL, thighR, kneeL, kneeR, chest }
        this._locoPhase = 0;
        this._tmpQ = new THREE.Quaternion();
        this._tmpEuler = new THREE.Euler();

        for (const clip of clips) {
            const action = this.mixer.clipAction(clip);
            if (clip.name === "jumpStart" || clip.name === "jumpEnd" || clip.name === "roar") {
                action.setLoop(THREE.LoopOnce, 1);
                action.clampWhenFinished = true;
            } else {
                action.setLoop(THREE.LoopRepeat, Infinity);
            }
            this.actions.set(clip.name, action);
        }

        this.currentName = "";
        this._wasAirborne = false;
        this._landingTimer = 0;
        this._roarTimer = 0;

        if (this.actions.has("stand")) {
            this.play("stand", 0.0);
        }
    }

    play(name, fadeDuration = 0.14, { restart = false, timeScale = 1.0 } = {}) {
        let targetName = name;
        if (!this.actions.has(targetName)) {
            if (targetName === "swim" && this.actions.has("run")) targetName = "run";
            else if (targetName === "swimIdle" && this.actions.has("stand")) targetName = "stand";
            else if (targetName === "roar" && this.actions.has("jumpStart")) targetName = "jumpStart";
            else if (targetName === "walk" && this.actions.has("run")) targetName = "run";
            else if (targetName === "jumpStart" && this.actions.has("jump")) targetName = "jump";
            else if (targetName === "jumpEnd" && this.actions.has("stand")) targetName = "stand";
            else if (this.actions.has("stand")) targetName = "stand";
            else return;
        }

        const nextAction = this.actions.get(targetName);
        nextAction.timeScale = timeScale;

        if (this.currentName === targetName && !restart) {
            return;
        }

        const prevAction = this.currentName ? this.actions.get(this.currentName) : null;
        if (restart || targetName === "jumpStart" || targetName === "jumpEnd" || targetName === "roar") {
            nextAction.reset();
        }
        nextAction.enabled = true;
        nextAction.setEffectiveWeight(1.0);
        nextAction.play();

        if (prevAction && prevAction !== nextAction) {
            if (fadeDuration <= 0.001) {
                prevAction.stop();
            } else {
                prevAction.crossFadeTo(nextAction, fadeDuration, false);
            }
        }
        this.currentName = targetName;
    }

    triggerRoar(duration = 1.05) {
        this._roarTimer = duration;
        this.play("roar", 0.08, { restart: true, timeScale: 0.95 });
    }

    playDirectClip(clipName, dt, { fadeDuration = 0.24, timeScale = 1.0, restart = false } = {}) {
        if (!this.actions.has(clipName)) {
            if (this.actions.has("stand")) clipName = "stand";
            else return;
        }
        this.play(clipName, fadeDuration, { restart, timeScale });
        this.mixer.update(dt);
    }

    update(dt, {
        isRunning = false,
        moveSpeed = 0,
        baseRunSpeed = 8.6,
        isAirborne = false,
        isSwimming = false,
        isMounted = false,
        isCastingHearthstone = false,
        isDemonHunterGliding = false,
        jumpTriggered = false,
        roarTriggered = false
    } = {}) {
        if (isCastingHearthstone) {
            this._wasAirborne = false;
            this._landingTimer = 0;
            this.play("stand", 0.14, { timeScale: 1.0 });
            this.mixer.update(dt);
            this._applyLimbBoost(dt, "hearthCast", 1.0);
            return;
        }
        if (roarTriggered) {
            this.triggerRoar(1.1);
        }
        if (this._roarTimer > 0) {
            this._roarTimer -= dt;
            if (this._roarTimer > 0) {
                this.mixer.update(dt);
                return;
            }
        }

        // 1. Authentic World of Warcraft Swimming (swimIdle=41 & swim=42)
        if (isSwimming) {
            this._wasAirborne = false;
            this._landingTimer = 0;
            if (isRunning) {
                const swimRate = moveSpeed > 0.2 ? Math.max(1.08, Math.min(1.52, moveSpeed / 5.4)) : 1.25;
                this.play("swim", 0.16, { timeScale: swimRate });
                this.mixer.update(dt);
                this._applyLimbBoost(dt, "swim", swimRate);
            } else {
                this.play("swimIdle", 0.18, { timeScale: 1.18 });
                this.mixer.update(dt);
                this._applyLimbBoost(dt, "swimIdle", 1.0);
            }
            return;
        }

        // 2. Seated astride mount (animId = 91)
        if (isMounted && this.actions.has("mount")) {
            this._wasAirborne = false;
            this._landingTimer = 0;
            this.play("mount", 0.12, { timeScale: 1.0 });
            this.mixer.update(dt);
            return;
        }

        // 3. Crisp WoW 3-Stage Jump State Machine (jumpStart -> jump -> jumpEnd / sprint-resume)
        if (jumpTriggered || (isAirborne && !this._wasAirborne)) {
            this._landingTimer = 0;
            this.play("jumpStart", 0.05, { restart: true, timeScale: 1.32 });
        } else if (isAirborne) {
            if (this.currentName === "jumpStart") {
                const js = this.actions.get("jumpStart");
                const dur = js ? js.getClip().duration : 0.8;
                if (js && js.time >= dur * 0.68 && this.actions.has("jump")) {
                    this.play("jump", 0.14, { restart: true, timeScale: 1.0 });
                }
            } else if (this.currentName !== "jump") {
                this.play("jump", 0.10, { timeScale: 1.0 });
            }
        } else if (this._wasAirborne && !isAirborne) {
            if (isRunning) {
                this._landingTimer = 0;
                const runRate = moveSpeed > 0.2 ? Math.max(1.05, Math.min(1.48, moveSpeed / (baseRunSpeed * 0.82))) : 1.22;
                this.play("run", 0.11, { timeScale: runRate });
            } else if (this.actions.has("jumpEnd")) {
                this._landingTimer = 0.42;
                this.play("jumpEnd", 0.06, { restart: true, timeScale: 1.45 });
            } else {
                this.play("stand", 0.14);
            }
        } else {
            if (isRunning) {
                this._landingTimer = 0;
                if (moveSpeed > 0.15 && moveSpeed < 6.8 && this.actions.has("walk")) {
                    const walkRate = Math.max(0.95, Math.min(1.45, moveSpeed / 4.2));
                    this.play("walk", 0.14, { timeScale: walkRate });
                } else {
                    const runRate = moveSpeed > 0.2 ? Math.max(1.08, Math.min(1.52, moveSpeed / (baseRunSpeed * 0.80))) : 1.24;
                    this.play("run", 0.12, { timeScale: runRate });
                }
            } else if (this._landingTimer > 0) {
                this._landingTimer -= dt;
                if (this._landingTimer <= 0) {
                    this.play("stand", 0.18, { timeScale: 1.0 });
                }
            } else {
                this.play("stand", 0.16, { timeScale: 1.0 });
            }
        }

        this._wasAirborne = isAirborne;
        this.mixer.update(dt);

        if (isRunning && !isAirborne) {
            this._applyLimbBoost(dt, moveSpeed < 3.4 ? "walk" : "run", Math.max(0.9, moveSpeed / 8.2));
        } else if (isAirborne && isDemonHunterGliding) {
            this._applyLimbBoost(dt, "dhGlide", 1.0);
        }
    }

    _applyLimbBoost(dt, mode, rate = 1.0) {
        const lb = this.limbBones;
        if (!lb) return;
        const mul = (boxBone, rx, ry, rz) => {
            if (!boxBone) return;
            this._tmpEuler.set(rx, ry, rz, "XYZ");
            this._tmpQ.setFromEuler(this._tmpEuler);
            boxBone.quaternion.multiply(this._tmpQ);
        };

        if (mode === "run" || mode === "walk") {
            const amp = mode === "walk" ? 0.72 : 1.0;
            this._locoPhase += dt * (mode === "walk" ? 7.6 : 11.4) * Math.min(1.35, rate);
            const s = Math.sin(this._locoPhase);
            const c = Math.cos(this._locoPhase);
            // Expressive opposing arm swing & lower-robe leg stride so robed Archmages show crisp, vigorous walking/running strides!
            mul(lb.armL, s * 0.48 * amp, 0, 0.06 * amp);
            mul(lb.armR, -s * 0.48 * amp, 0, -0.06 * amp);
            mul(lb.thighL, -s * 0.46 * amp, 0, 0);
            mul(lb.thighR, s * 0.46 * amp, 0, 0);
            mul(lb.kneeL, Math.max(0, c) * 0.34 * amp, 0, 0);
            mul(lb.kneeR, Math.max(0, -c) * 0.34 * amp, 0, 0);
            mul(lb.chest, 0.05 * amp, s * 0.12 * amp, c * 0.035 * amp);
        } else if (mode === "swim") {
            // Vigorous synchronized breaststroke wide arm sweep + frog/flutter leg kick while gliding horizontally!
            this._locoPhase += dt * 7.2 * Math.min(1.35, rate);
            const stroke = Math.sin(this._locoPhase);
            const sweepOut = Math.cos(this._locoPhase);
            mul(lb.armL, -0.35 + stroke * 0.55, sweepOut * 0.48, 0.32 + Math.max(0, sweepOut) * 0.36);
            mul(lb.armR, -0.35 + stroke * 0.55, -sweepOut * 0.48, -0.32 - Math.max(0, sweepOut) * 0.36);
            mul(lb.thighL, Math.sin(this._locoPhase * 1.5) * 0.44, 0, 0.08);
            mul(lb.thighR, -Math.sin(this._locoPhase * 1.5) * 0.44, 0, -0.08);
            mul(lb.kneeL, Math.max(0, Math.cos(this._locoPhase * 1.5)) * 0.42, 0, 0);
            mul(lb.kneeR, Math.max(0, -Math.cos(this._locoPhase * 1.5)) * 0.42, 0, 0);
        } else if (mode === "swimIdle") {
            // Gentle treading-water horizontal sculling arms & leg kicks
            this._locoPhase += dt * 4.0;
            const s = Math.sin(this._locoPhase);
            mul(lb.armL, s * 0.22, Math.cos(this._locoPhase) * 0.28, 0.24);
            mul(lb.armR, -s * 0.22, -Math.cos(this._locoPhase) * 0.28, -0.24);
            mul(lb.thighL, s * 0.24, 0, 0);
            mul(lb.thighR, -s * 0.24, 0, 0);
        } else if (mode === "hearthCast") {
            // Classic World of Warcraft Two-Handed Hearthstone Spell Channeling Gesture! (85p69)
            this._locoPhase += dt * 5.4;
            const weave = Math.sin(this._locoPhase);
            const pulse = Math.cos(this._locoPhase * 2.0);
            mul(lb.armL, -0.92 + weave * 0.14, -0.36 + pulse * 0.08, 0.22);
            mul(lb.armR, -0.92 - weave * 0.14, 0.36 - pulse * 0.08, -0.22);
            mul(lb.chest, -0.06 + pulse * 0.035, weave * 0.06, 0);
        } else if (mode === "dhGlide") {
            // World of Warcraft Demon Hunter Winged Glide Posture — arms swept wide & knees tucked! (y8b2k)
            this._locoPhase += dt * 4.5;
            const hover = Math.sin(this._locoPhase) * 0.05;
            mul(lb.armL, -0.22 + hover, 0.18, 0.72);
            mul(lb.armR, -0.22 + hover, -0.18, -0.72);
            mul(lb.thighL, -0.28, 0, 0.06);
            mul(lb.thighR, -0.28, 0, -0.06);
            mul(lb.kneeL, 0.42, 0, 0);
            mul(lb.kneeR, 0.42, 0, 0);
            mul(lb.chest, 0.16, 0, 0);
        }
    }
}

let _cachedArcaneGlowTex = null;
export function getArcaneRadialGlowTexture() {
    if (_cachedArcaneGlowTex) return _cachedArcaneGlowTex;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.18, "rgba(165, 243, 252, 0.92)");
    g.addColorStop(0.45, "rgba(56, 189, 248, 0.48)");
    g.addColorStop(0.75, "rgba(168, 85, 247, 0.18)");
    g.addColorStop(1.0, "rgba(15, 23, 42, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    _cachedArcaneGlowTex = tex;
    return tex;
}

export function attachGlowingMageBackStaff(mageMeshGroup, staffModelGroup, {
    headOffsetZ = 1.18,
    scale = 0.72,
    tiltZ = -0.40,
    primaryHex = 0x38bdf8,
    accentHex = 0xc084fc,
    lightHex = 0x67e8f9,
    enablePointLight = true
} = {}) {
    const attachments = mageMeshGroup?.userData?.attachments;
    const sheathSocket = attachments?.sheathCenterBack || attachments?.sheathStaff || mageMeshGroup;

    const holder = new THREE.Group();
    holder.name = "mageBackGlowingStaff";
    if (sheathSocket !== mageMeshGroup) {
        holder.position.set(0.03, -0.06, -0.098);
    } else {
        holder.position.set(0.03, 1.38, -0.37);
    }
    holder.rotation.set(-Math.PI / 2, -tiltZ, 0.0);

    staffModelGroup.scale.setScalar(scale);
    staffModelGroup.traverse((child) => {
        if (child.isMesh && child.material) {
            const mat = child.material.clone();
            if (child.userData.wmoTag === "emissive_crystal") {
                mat.emissive = new THREE.Color(primaryHex);
                mat.emissiveMap = mat.map || null;
                mat.emissiveIntensity = 2.85;
                mat.roughness = 0.10;
                mat.metalness = 0.20;
            } else {
                mat.emissive = new THREE.Color(0x1e3a8a);
                mat.emissiveIntensity = 0.28;
                mat.roughness = 0.32;
                mat.metalness = 0.62;
            }
            child.material = mat;
        }
    });
    holder.add(staffModelGroup);

    const crown = new THREE.Group();
    crown.position.set(0, 0, headOffsetZ * scale);

    const innerStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 1),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const outerCrystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.135, 1),
        new THREE.MeshBasicMaterial({
            color: primaryHex,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    const ringMat1 = new THREE.MeshBasicMaterial({
        color: primaryHex,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const ringMat2 = new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.76,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const runeRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.013, 8, 32), ringMat1);
    const runeRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.010, 8, 36), ringMat2);
    runeRing2.rotation.x = Math.PI / 3;

    const motesPivot = new THREE.Group();
    for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const mote = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.032, 0),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe0f2fe : 0xfef08a })
        );
        mote.position.set(Math.cos(ang) * 0.24, Math.sin(ang) * 0.24, 0);
        motesPivot.add(mote);
    }

    const haloSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: getArcaneRadialGlowTexture(),
            color: primaryHex,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );
    haloSprite.scale.set(0.95, 0.95, 0.95);

    crown.add(innerStar, outerCrystal, runeRing1, runeRing2, motesPivot, haloSprite);

    let staffLight = null;
    if (enablePointLight) {
        staffLight = new THREE.PointLight(lightHex, 1.55, 6.2, 1.35);
        crown.add(staffLight);
    }

    holder.add(crown);
    sheathSocket.add(holder);

    holder.userData.updateStaffGlow = (elapsed, isVisible = true) => {
        holder.visible = isVisible;
        if (!isVisible) {
            if (staffLight) staffLight.visible = false;
            return;
        }
        const pulse = 0.92 + Math.sin(elapsed * 4.2) * 0.14;
        innerStar.rotation.y = elapsed * 2.4;
        innerStar.rotation.z = elapsed * 1.7;
        outerCrystal.rotation.y = -elapsed * 1.8;
        outerCrystal.scale.setScalar(pulse);
        runeRing1.rotation.x = elapsed * 1.9;
        runeRing1.rotation.y = elapsed * 1.3;
        runeRing2.rotation.y = -elapsed * 2.1;
        runeRing2.rotation.z = elapsed * 1.4;
        motesPivot.rotation.z = elapsed * 2.8;
        motesPivot.rotation.x = Math.sin(elapsed * 1.6) * 0.45;
        const haloScale = 0.90 + Math.sin(elapsed * 3.6) * 0.12;
        haloSprite.scale.set(haloScale, haloScale, haloScale);
        if (staffLight) {
            staffLight.visible = true;
            staffLight.intensity = 1.42 + Math.sin(elapsed * 4.2) * 0.28;
        }
    };

    return holder;
}

export class WowBinaryModelRegistry {
    constructor(renderer, { isSoftwareWebGL = false } = {}) {
        this.renderer = renderer;
        this.texLoader = new THREE.TextureLoader();
        this.texCache = new Map();
        this.modelPromiseCache = new Map();
        this.maxAniso = isSoftwareWebGL
            ? 1
            : (renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4) : 4);
    }

    getTexture(texFilename) {
        if (!texFilename) return null;
        if (this.texCache.has(texFilename)) {
            return this.texCache.get(texFilename);
        }
        const tex = this.texLoader.load(`${MODEL_TEX_BASE}/${texFilename}?v=${ASSET_CACHE_VER}`, (loaded) => {
            loaded.colorSpace = THREE.SRGBColorSpace;
            loaded.anisotropy = this.maxAniso;
            loaded.needsUpdate = true;
        });
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.maxAniso;
        this.texCache.set(texFilename, tex);
        return tex;
    }

    async loadParsedModel(modelName) {
        if (this.modelPromiseCache.has(modelName)) {
            return this.modelPromiseCache.get(modelName);
        }
        const p = (async () => {
            const resp = await fetch(`${MODELS_BASE}/${modelName}.wmesh?v=${ASSET_CACHE_VER}`);
            if (!resp.ok) throw new Error(`Failed to fetch ${modelName}.wmesh: ${resp.status}`);
            const buf = await resp.arrayBuffer();
            const magic = new TextDecoder().decode(new Uint8Array(buf, 0, 4));
            if (magic !== "WM01") throw new Error(`Invalid wmesh magic in ${modelName}`);
            const view = new DataView(buf);
            const jsonLen = view.getUint32(4, true);
            const jsonText = new TextDecoder().decode(new Uint8Array(buf, 8, jsonLen));
            const meta = JSON.parse(jsonText);

            let byteOff = 8 + jsonLen;
            const V = meta.totalVerts;
            const I = meta.totalIndices;

            const positions = new Float32Array(buf, byteOff, V * 3);
            byteOff += V * 3 * 4;
            const normals = new Float32Array(buf, byteOff, V * 3);
            byteOff += V * 3 * 4;
            const uvs = new Float32Array(buf, byteOff, V * 2);
            byteOff += V * 2 * 4;
            const indices = new Uint32Array(buf, byteOff, I);
            byteOff += I * 4;

            let skinIndices = null;
            let skinWeights = null;
            let animationClips = [];

            if (meta.skinned) {
                skinIndices = new Uint16Array(buf, byteOff, V * 4);
                byteOff += V * 4 * 2;
                skinWeights = new Float32Array(buf, byteOff, V * 4);
                byteOff += V * 4 * 4;

                const nAnimFloats = meta.animFloats || 0;
                const animPool = nAnimFloats > 0 ? new Float32Array(buf, byteOff, nAnimFloats) : null;

                if (animPool && Array.isArray(meta.clips)) {
                    for (const clipDef of meta.clips) {
                        const tracks = [];
                        for (const trk of clipDef.tracks) {
                            const times = animPool.slice(trk.tOff, trk.tOff + trk.tCnt);
                            const vals = animPool.slice(trk.vOff, trk.vOff + trk.vCnt);
                            const boneName = `b${trk.b}`;
                            if (trk.k === "p") {
                                tracks.push(new THREE.VectorKeyframeTrack(`${boneName}.position`, times, vals));
                            } else if (trk.k === "q") {
                                tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, vals));
                            } else if (trk.k === "s") {
                                tracks.push(new THREE.VectorKeyframeTrack(`${boneName}.scale`, times, vals));
                            }
                        }
                        animationClips.push(new THREE.AnimationClip(clipDef.name, clipDef.duration, tracks));
                    }
                }
            }

            const parts = [];
            for (const sub of meta.submeshes) {
                const subPos = positions.slice(sub.vStart * 3, (sub.vStart + sub.vCount) * 3);
                const subNorm = normals.slice(sub.vStart * 3, (sub.vStart + sub.vCount) * 3);
                const subUv = uvs.slice(sub.vStart * 2, (sub.vStart + sub.vCount) * 2);
                const rawIdx = indices.slice(sub.iStart, sub.iStart + sub.iCount);
                const localIdx = new Uint32Array(rawIdx.length);
                for (let k = 0; k < rawIdx.length; k++) {
                    localIdx[k] = rawIdx[k] - sub.vStart;
                }

                const geo = new THREE.BufferGeometry();
                geo.setAttribute("position", new THREE.BufferAttribute(subPos, 3));
                geo.setAttribute("normal", new THREE.BufferAttribute(subNorm, 3));
                geo.setAttribute("uv", new THREE.BufferAttribute(subUv, 2));
                if (meta.skinned && skinIndices && skinWeights) {
                    const subSi = skinIndices.slice(sub.vStart * 4, (sub.vStart + sub.vCount) * 4);
                    const subSw = skinWeights.slice(sub.vStart * 4, (sub.vStart + sub.vCount) * 4);
                    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(subSi, 4));
                    geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(subSw, 4));
                }
                geo.setIndex(new THREE.BufferAttribute(localIdx, 1));
                geo.computeBoundingSphere();

                const map = this.getTexture(sub.tex);
                const isEmissiveCrystal = sub.tag === "emissive_crystal";
                const forceDouble = sub.doubleSide || sub.tag === "cutaway_top" || sub.tag === "interior_floor" || sub.tag === "exterior" || isEmissiveCrystal;
                const matOpts = {
                    map,
                    alphaTest: sub.alphaTest > 0 ? sub.alphaTest : 0,
                    side: forceDouble ? THREE.DoubleSide : THREE.FrontSide,
                    roughness: isEmissiveCrystal ? 0.14 : 0.72,
                    metalness: isEmissiveCrystal ? 0.22 : 0.06
                };
                if (isEmissiveCrystal) {
                    matOpts.emissive = new THREE.Color(0x7dd3fc);
                    matOpts.emissiveMap = map;
                    matOpts.emissiveIntensity = 1.95;
                }
                const mat = new THREE.MeshStandardMaterial(matOpts);

                parts.push({ geo, mat, sub, basePositions: subPos });
            }
            return { meta, parts, animationClips };
        })();
        this.modelPromiseCache.set(modelName, p);
        return p;
    }

    async instantiate(modelName, { deformable = false, castShadow = true, receiveShadow = true } = {}) {
        const parsed = await this.loadParsedModel(modelName);
        const group = new THREE.Group();
        const cutawayMeshes = [];
        const allMeshes = [];

        if (parsed.meta.skinned && Array.isArray(parsed.meta.bones) && parsed.meta.bones.length > 0) {
            const bonesMeta = parsed.meta.bones;
            const bones = new Array(bonesMeta.length);
            const boneInverses = new Array(bonesMeta.length);

            for (let bi = 0; bi < bonesMeta.length; bi++) {
                const b = bonesMeta[bi];
                const bone = new THREE.Bone();
                bone.name = `b${bi}`;
                bone.position.set(b.pos[0], b.pos[1], b.pos[2]);
                bones[bi] = bone;
                boneInverses[bi] = new THREE.Matrix4().makeTranslation(-b.piv[0], -b.piv[1], -b.piv[2]);
            }
            for (let bi = 0; bi < bonesMeta.length; bi++) {
                const pIdx = bonesMeta[bi].p;
                if (pIdx >= 0 && pIdx < bones.length) {
                    bones[pIdx].add(bones[bi]);
                } else {
                    group.add(bones[bi]);
                }
            }

            const attachments = {};
            if (parsed.meta.attachments) {
                for (const [attName, att] of Object.entries(parsed.meta.attachments)) {
                    if (att.bone >= 0 && att.bone < bones.length) {
                        const socket = new THREE.Group();
                        socket.name = `att_${attName}`;
                        socket.position.set(att.offset[0], att.offset[1], att.offset[2]);
                        bones[att.bone].add(socket);
                        attachments[attName] = socket;
                    }
                }
            }

            const skeleton = new THREE.Skeleton(bones, boneInverses);
            group.updateMatrixWorld(true);

            for (const p of parsed.parts) {
                const skMesh = new THREE.SkinnedMesh(p.geo, p.mat);
                skMesh.castShadow = castShadow;
                skMesh.receiveShadow = receiveShadow;
                skMesh.frustumCulled = false;
                skMesh.userData.wmoTag = p.sub.tag || "main";
                group.add(skMesh);
                skMesh.bind(skeleton);
                allMeshes.push(skMesh);
            }

            // Auto-detect humanoid limb bones by M2 pivot geometry for expressive robed stride & prone breaststroke swimming!
            let limbBones = null;
            if (bonesMeta.length >= 40) {
                const findBoneNear = (tx, ty, tz, tol = 0.08) => {
                    let best = null;
                    let bestD = tol;
                    for (let bi = 0; bi < bonesMeta.length; bi++) {
                        const pv = bonesMeta[bi].piv;
                        const d = Math.hypot(pv[0] - tx, pv[1] - ty, pv[2] - tz);
                        if (d < bestD) {
                            bestD = d;
                            best = bones[bi];
                        }
                    }
                    return best;
                };
                const armL = findBoneNear(0.259, 1.633, -0.048, 0.11);
                const armR = findBoneNear(-0.259, 1.633, -0.048, 0.11);
                const thighL = findBoneNear(0.122, 1.04, 0.031, 0.09);
                const thighR = findBoneNear(-0.121, 1.04, 0.031, 0.09);
                const kneeL = findBoneNear(0.166, 0.602, 0.003, 0.09);
                const kneeR = findBoneNear(-0.165, 0.602, 0.003, 0.09);
                const chest = findBoneNear(0.0, 1.429, 0.016, 0.09);
                if (armL && armR) {
                    limbBones = { armL, armR, thighL, thighR, kneeL, kneeR, chest };
                }
            }

            group.userData.isSkinned = true;
            group.userData.skeleton = skeleton;
            group.userData.attachments = attachments;
            group.userData.animator = new WowSkeletalAnimator(group, parsed.animationClips, limbBones);
        } else {
            for (const p of parsed.parts) {
                const mesh = new THREE.Mesh(p.geo, p.mat);
                mesh.castShadow = castShadow;
                mesh.receiveShadow = receiveShadow;
                mesh.userData.wmoTag = p.sub.tag || "main";
                group.add(mesh);
                allMeshes.push(mesh);
                if (p.sub.tag === "upstairs" || p.sub.tag === "roof") {
                    cutawayMeshes.push(mesh);
                }
            }
        }

        group.userData.wmoMeta = parsed.meta;
        group.userData.cutawayMeshes = cutawayMeshes;
        group.userData.allMeshes = allMeshes;
        return group;
    }
}

export function animateWowHumanoidDeform(group, {
    isRunning = false,
    moveSpeed = 0,
    isAirborne = false,
    isSwimming = false,
    isMounted = false,
    isCastingHearthstone = false,
    isDemonHunterGliding = false,
    jumpTriggered = false,
    dt = 0.016
} = {}) {
    const animator = group?.userData?.animator;
    if (!animator) return;
    animator.update(dt, {
        isRunning,
        moveSpeed,
        baseRunSpeed: 8.6,
        isAirborne,
        isSwimming,
        isMounted,
        isCastingHearthstone,
        isDemonHunterGliding,
        jumpTriggered
    });
}

export function animateWowQuadrupedDeform(group, {
    isRunning = false,
    moveSpeed = 0,
    isAirborne = false,
    isSwimming = false,
    jumpTriggered = false,
    roarTriggered = false,
    dt = 0.016
} = {}) {
    const animator = group?.userData?.animator;
    if (!animator) return;
    animator.update(dt, {
        isRunning,
        moveSpeed,
        baseRunSpeed: 14.5,
        isAirborne,
        isSwimming,
        isMounted: false,
        jumpTriggered,
        roarTriggered
    });
}
