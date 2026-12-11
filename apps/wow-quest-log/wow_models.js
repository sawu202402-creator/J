/**
 * wow_models.js - Authentic World of Warcraft WMO / Rigged M2 Binary Mesh & Skeleton Loader (.wmesh),
 * GPU THREE.SkinnedMesh + THREE.AnimationMixer WoW Movement/Jump State Machine,
 * High-Luminosity Back-Sheathed Arcane Mage Greatstaff, and Continuous 3D Rolling Elwynn Terrain
 */
import * as THREE from "/apps/wow-quest-log/vendor/three.module.min.js";

const MODELS_BASE = "/apps/wow-quest-log/assets/models";
const MODEL_TEX_BASE = "/apps/wow-quest-log/assets/models/tex";

function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

function rectFlatWeight(x, z, minX, maxX, minZ, maxZ, margin = 5.0) {
    const dx = x < minX ? (minX - x) : (x > maxX ? (x - maxX) : 0);
    const dz = z < minZ ? (minZ - z) : (z > maxZ ? (z - maxZ) : 0);
    const dist = Math.hypot(dx, dz);
    return 1.0 - smoothstep(0.0, margin, dist);
}

function circleFlatWeight(x, z, cx, cz, innerR, outerR) {
    const d = Math.hypot(x - cx, z - cz);
    return 1.0 - smoothstep(innerR, outerR, d);
}

/**
 * Continuous 3D Rolling Elwynn Forest Terrain Heightfield
 */
export function getElwynnTerrainHeight(x, z) {
    const wave1 = Math.sin(x * 0.068 + 0.55) * Math.cos(z * 0.060 - 0.35) * 1.55;
    const wave2 = Math.sin((x * 0.8 + z * 1.1) * 0.046 + 1.15) * 1.10;
    const wave3 = Math.cos(x * 0.135 - z * 0.115) * 0.42;
    const valleyRim = Math.pow(Math.max(0, (Math.hypot(x, z - 6.0) - 28.0) / 36.0), 1.45) * 3.4;

    const watchtowerHill = 2.25 * Math.exp(-((x - 19.5) ** 2 + (z + 15.5) ** 2) / 115.0);
    const smithyKnoll = 0.92 * Math.exp(-((x - 23.0) ** 2 + (z - 3.0) ** 2) / 90.0);
    const frostsaberKnoll = 1.28 * Math.exp(-((x - 11.5) ** 2 + (z - 22.5) ** 2) / 85.0);
    const westWoodRidge = 2.10 * Math.exp(-((x + 42.0) ** 2 + (z - 2.0) ** 2) / 160.0);

    let h = 0.42 + wave1 * 0.65 + wave2 * 0.55 + wave3 * 0.45 + valleyRim + watchtowerHill + smithyKnoll + frostsaberKnoll + westWoodRidge;

    // Crossroads Wishing Well Plaza around (1.2, -3.4) -> y = 0.24m
    const wPlaza = circleFlatWeight(x, z, 1.2, -3.4, 4.6, 10.5);
    h = h * (1 - wPlaza) + 0.24 * wPlaza;

    // Authentic Goldshire Lion's Pride Inn pad: Inn root at (-18.0, 0.0, -30.0)
    const wInn = rectFlatWeight(x, z, -36.5, -4.0, -66.0, -8.2, 6.2);
    h = h * (1 - wInn) + 0.00 * wInn;
    const wInnSub = rectFlatWeight(x, z, -36.0, -5.0, -65.0, -10.2, 1.2);
    h = h * (1 - wInnSub) + (-0.45) * wInnSub;

    // Watchtower hilltop crown pad around (19.5, -15.5) -> y = 2.35m
    const wTower = circleFlatWeight(x, z, 19.5, -15.5, 4.2, 8.8);
    h = h * (1 - wTower) + 2.35 * wTower;

    // Blacksmith forge pad around (23.0, 3.2) -> y = 0.95m
    const wSmith = circleFlatWeight(x, z, 23.0, 3.2, 4.8, 9.2);
    h = h * (1 - wSmith) + 0.95 * wSmith;

    // South-Bank Two-Story Manor Home & Front-Door Farmland pad
    const wHome = rectFlatWeight(x, z, -39.0, -2.5, 16.4, 56.0, 4.5);
    h = h * (1 - wHome) + 0.72 * wHome;
    const wHomeSub = rectFlatWeight(x, z, -37.0, -8.5, 24.4, 48.0, 1.0);
    h = h * (1 - wHomeSub) + 0.25 * wHomeSub;

    // North & South Stone Bridge Ramps around x = 2.0, z = 4.2 and z = 19.2 -> y = 0.18m
    const wBridgeN = circleFlatWeight(x, z, 2.0, 4.2, 2.5, 6.8);
    h = h * (1 - wBridgeN) + 0.18 * wBridgeN;
    const wBridgeS = circleFlatWeight(x, z, 2.0, 19.2, 2.5, 6.8);
    h = h * (1 - wBridgeS) + 0.18 * wBridgeS;

    // Carve winding Crystalbrook River channel centered at z = 11.7
    const riverCenterZ = 11.7 + (Math.abs(x - 2.0) < 6.0 ? 0.0 : Math.sin(x * 0.085) * 1.15);
    const distRiver = Math.abs(z - riverCenterZ);
    if (distRiver < 5.4) {
        const wRiver = 1.0 - smoothstep(1.45, 5.4, distRiver);
        h = h * (1 - wRiver) + (-1.22) * wRiver;
    }

    return h;
}

export function getCrystalbrookCenterZ(x) {
    return 11.7 + (Math.abs(x - 2.0) < 6.0 ? 0.0 : Math.sin(x * 0.085) * 1.15);
}

export function buildRollingElwynnTerrainMesh(grassTex, { segs = 176 } = {}) {
    const size = 184;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const vy = getElwynnTerrainHeight(vx, vz);
        pos.setY(i, vy);

        let r = 0.96;
        let g = 1.00;
        let b = 0.92;
        if (vy < -0.05) {
            const t = Math.min(1, (-vy - 0.05) / 0.95);
            r = 0.96 * (1 - t) + 0.58 * t;
            g = 1.00 * (1 - t) + 0.64 * t;
            b = 0.92 * (1 - t) + 0.52 * t;
        } else if (vy > 1.0) {
            const t = Math.min(1, (vy - 1.0) / 3.2);
            r = 0.96 + t * 0.10;
            g = 1.00 + t * 0.05;
            b = 0.92 - t * 0.04;
        }
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(46, 46);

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
 * Drives Blizzard M2 bone animations for:
 *   - stand (animId 0): Natural breathing, head/shoulder micro-sway & robe settle
 *   - walk (animId 4) & run (animId 5): Speed-matched stride cadence (zero foot sliding!)
 *   - 3-stage WoW Jump: jumpStart (37, crisp takeoff coil) -> jump (38, mid-air hang) -> jumpEnd (39, knee-flex landing or seamless sprint resume!)
 *   - mount (animId 91): Authentic astride riding posture gripping saddle reins
 */
export class WowSkeletalAnimator {
    constructor(rootGroup, clips) {
        this.rootGroup = rootGroup;
        this.mixer = new THREE.AnimationMixer(rootGroup);
        this.actions = new Map();

        for (const clip of clips) {
            const action = this.mixer.clipAction(clip);
            if (clip.name === "jumpStart" || clip.name === "jumpEnd") {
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

        if (this.actions.has("stand")) {
            this.play("stand", 0.0);
        }
    }

    play(name, fadeDuration = 0.14, { restart = false, timeScale = 1.0 } = {}) {
        let targetName = name;
        if (!this.actions.has(targetName)) {
            if (targetName === "walk" && this.actions.has("run")) targetName = "run";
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
        if (restart || targetName === "jumpStart" || targetName === "jumpEnd") {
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

    update(dt, {
        isRunning = false,
        moveSpeed = 0,
        baseRunSpeed = 8.4,
        isAirborne = false,
        isMounted = false,
        jumpTriggered = false
    } = {}) {
        // 1. Seated astride mount (animId = 91)
        if (isMounted && this.actions.has("mount")) {
            this._wasAirborne = false;
            this._landingTimer = 0;
            this.play("mount", 0.12, { timeScale: 1.0 });
            this.mixer.update(dt);
            return;
        }

        // 2. Crisp WoW 3-Stage Jump State Machine (jumpStart -> jump -> jumpEnd / sprint-resume)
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
            // Touchdown! In WoW: running jump chains fluidly back into sprint; standing jump plays knee-flex jumpEnd!
            if (isRunning) {
                this._landingTimer = 0;
                const runRate = moveSpeed > 0.2 ? Math.max(0.86, Math.min(1.34, moveSpeed / baseRunSpeed)) : 1.05;
                this.play("run", 0.11, { timeScale: runRate });
            } else if (this.actions.has("jumpEnd")) {
                this._landingTimer = 0.42;
                this.play("jumpEnd", 0.06, { restart: true, timeScale: 1.45 });
            } else {
                this.play("stand", 0.14);
            }
        } else {
            // Grounded locomotion (Run / Walk / Landing Settle / Stand)
            if (isRunning) {
                this._landingTimer = 0;
                if (moveSpeed > 0.15 && moveSpeed < 3.1 && this.actions.has("walk")) {
                    const walkRate = Math.max(0.75, Math.min(1.35, moveSpeed / 2.5));
                    this.play("walk", 0.14, { timeScale: walkRate });
                } else {
                    const runRate = moveSpeed > 0.2 ? Math.max(0.86, Math.min(1.34, moveSpeed / baseRunSpeed)) : 1.05;
                    this.play("run", 0.13, { timeScale: runRate });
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
    }
}

let _cachedArcaneGlowTex = null;
function getArcaneRadialGlowTexture() {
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

/**
 * Attaches an authentic World of Warcraft Glowing Arcane Greatstaff ("亮度法杖") diagonally across
 * the Mage's spine weapon-sheath bone (sheathCenterBack / sheathStaff), complete with self-luminous
 * floating arcane crystal core, dual counter-rotating Kirin Tor rune rings, optical starlight bloom halo,
 * and dynamic real-time point light!
 */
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
        // Snug behind upper-back cloak mantle, tilting diagonally (~22°) from hip to shoulder like WoW!
        holder.position.set(0.03, -0.06, -0.098);
    } else {
        holder.position.set(0.03, 1.38, -0.37);
    }
    // In XYZ Euler order: Rx(-90°) maps +Z staff headpiece to +Y (up), and Ry(-tiltZ) tilts diagonally across back!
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
                // Warm golden-arcane sheen on the carved Archmage staff shaft & crown prongs
                mat.emissive = new THREE.Color(0x1e3a8a);
                mat.emissiveIntensity = 0.28;
                mat.roughness = 0.32;
                mat.metalness = 0.62;
            }
            child.material = mat;
        }
    });
    holder.add(staffModelGroup);

    // High-Luminosity Arcane Crown Assembly at the top crystal head of the staff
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

    // 3 Orbiting Arcane Starlight Motes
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

    // Soft Optical Bloom Halo Sprite (always camera-facing, high brightness!)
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
            staffLight.visible = isVisible;
            staffLight.intensity = isVisible ? (1.42 + Math.sin(elapsed * 4.2) * 0.28) : 0;
        }
    };

    return holder;
}

export class WowBinaryModelRegistry {
    constructor(renderer) {
        this.renderer = renderer;
        this.texLoader = new THREE.TextureLoader();
        this.texCache = new Map();
        this.modelPromiseCache = new Map();
        this.maxAniso = renderer ? Math.min(16, renderer.capabilities.getMaxAnisotropy() || 8) : 8;
    }

    getTexture(texFilename) {
        if (!texFilename) return null;
        if (this.texCache.has(texFilename)) {
            return this.texCache.get(texFilename);
        }
        const tex = this.texLoader.load(`${MODEL_TEX_BASE}/${texFilename}`, (loaded) => {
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
            const resp = await fetch(`${MODELS_BASE}/${modelName}.wmesh`);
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
                const forceDouble = sub.doubleSide || sub.tag === "cutaway_top" || sub.tag === "interior_floor" || isEmissiveCrystal;
                const matOpts = {
                    map,
                    alphaTest: sub.alphaTest > 0 ? sub.alphaTest : 0,
                    side: forceDouble ? THREE.DoubleSide : THREE.FrontSide,
                    roughness: isEmissiveCrystal ? 0.14 : 0.70,
                    metalness: isEmissiveCrystal ? 0.22 : 0.08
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

            group.userData.isSkinned = true;
            group.userData.skeleton = skeleton;
            group.userData.attachments = attachments;
            group.userData.animator = new WowSkeletalAnimator(group, parsed.animationClips);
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

/**
 * Drives authentic GPU M2 Skeletal Animation for any WoW Humanoid (Protagonist Archmage, Cloud Mentor Khadgar)
 */
export function animateWowHumanoidDeform(group, {
    isRunning = false,
    moveSpeed = 0,
    isAirborne = false,
    isMounted = false,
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
        isMounted,
        jumpTriggered
    });
}

/**
 * Drives authentic GPU M2 Skeletal Animation for WoW Quadrupeds (Armored Frostsaber War Mount / Silver Cat)
 */
export function animateWowQuadrupedDeform(group, {
    isRunning = false,
    moveSpeed = 0,
    isAirborne = false,
    jumpTriggered = false,
    dt = 0.016
} = {}) {
    const animator = group?.userData?.animator;
    if (!animator) return;
    animator.update(dt, {
        isRunning,
        moveSpeed,
        baseRunSpeed: 14.5,
        isAirborne,
        isMounted: false,
        jumpTriggered
    });
}
