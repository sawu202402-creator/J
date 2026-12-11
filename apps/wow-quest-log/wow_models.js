/**
 * wow_models.js - Authentic World of Warcraft WMO / M2 Binary Mesh Loader (.wmesh),
 * Continuous 3D Rolling Elwynn Forest Heightfield Terrain, and Biomechanical Character Animator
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
 * Continuous 3D Rolling Elwynn Forest Terrain Heightfield:
 * - Scenic rolling hills, ridges & knolls (+0.8m to +5.2m)
 * - Sunken Crystalbrook River channel along z = 11.7 (-1.22m riverbed, water at -0.20m)
 * - Smooth architectural terraces for Lion's Pride Inn, Crossroads Plaza, Watchtower Hill,
 *   Blacksmith Knoll, Bridge Approaches, and South-Bank Two-Story Manor Home
 */
export function getElwynnTerrainHeight(x, z) {
    // 1. Multi-octave rolling Elwynn woodland hills + gentle valley rim rise
    const wave1 = Math.sin(x * 0.068 + 0.55) * Math.cos(z * 0.060 - 0.35) * 1.55;
    const wave2 = Math.sin((x * 0.8 + z * 1.1) * 0.046 + 1.15) * 1.10;
    const wave3 = Math.cos(x * 0.135 - z * 0.115) * 0.42;
    const valleyRim = Math.pow(Math.max(0, (Math.hypot(x, z - 6.0) - 28.0) / 36.0), 1.45) * 3.4;

    // Scenic local hill landmarks
    const watchtowerHill = 2.25 * Math.exp(-((x - 19.5) ** 2 + (z + 15.5) ** 2) / 115.0);
    const smithyKnoll = 0.92 * Math.exp(-((x - 23.0) ** 2 + (z - 3.0) ** 2) / 90.0);
    const frostsaberKnoll = 1.28 * Math.exp(-((x - 11.5) ** 2 + (z - 22.5) ** 2) / 85.0);
    const westWoodRidge = 2.10 * Math.exp(-((x + 42.0) ** 2 + (z - 2.0) ** 2) / 160.0);

    let h = 0.42 + wave1 * 0.65 + wave2 * 0.55 + wave3 * 0.45 + valleyRim + watchtowerHill + smithyKnoll + frostsaberKnoll + westWoodRidge;

    // 2. Smooth architectural terraces
    // Crossroads Wishing Well Plaza around (1.2, -3.4) -> y = 0.24m
    const wPlaza = circleFlatWeight(x, z, 1.2, -3.4, 4.6, 10.5);
    h = h * (1 - wPlaza) + 0.24 * wPlaza;

    // Authentic Goldshire Lion's Pride Inn pad: Inn root at (-18.0, 0.0, -30.0) -> y = 0.00m outside, -0.45m recessed subfloor inside!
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

    // South-Bank Two-Story Manor Home pad: Manor root at (-25.71, 1.24, 31.11) -> y = 0.72m outside, +0.25m recessed subfloor inside!
    const wHome = rectFlatWeight(x, z, -39.0, -2.5, 21.5, 56.0, 6.0);
    h = h * (1 - wHome) + 0.72 * wHome;
    const wHomeSub = rectFlatWeight(x, z, -37.0, -8.5, 24.4, 48.0, 1.0);
    h = h * (1 - wHomeSub) + 0.25 * wHomeSub;

    // North & South Stone Bridge Ramps around x = 2.0, z = 4.2 and z = 19.2 -> y = 0.18m
    const wBridgeN = circleFlatWeight(x, z, 2.0, 4.2, 2.5, 6.8);
    h = h * (1 - wBridgeN) + 0.18 * wBridgeN;
    const wBridgeS = circleFlatWeight(x, z, 2.0, 19.2, 2.5, 6.8);
    h = h * (1 - wBridgeS) + 0.18 * wBridgeS;

    // 3. Carve winding Crystalbrook River channel centered at z = 11.7 + gentle meander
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

/**
 * Builds a high-resolution 180m x 180m 3D Rolling Elwynn Forest Terrain Mesh
 * with smooth vertex normals and natural elevation/riverbank vertex shading.
 */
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

        // Elevation-aware subtle vertex tinting so hill crests gleam warmly and riverbanks look mossy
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
                geo.setIndex(new THREE.BufferAttribute(localIdx, 1));
                geo.computeBoundingSphere();

                const map = this.getTexture(sub.tex);
                const forceDouble = sub.doubleSide || sub.tag === "cutaway_top" || sub.tag === "interior_floor";
                const mat = new THREE.MeshStandardMaterial({
                    map,
                    alphaTest: sub.alphaTest > 0 ? sub.alphaTest : 0,
                    side: forceDouble ? THREE.DoubleSide : THREE.FrontSide,
                    roughness: 0.72,
                    metalness: 0.06
                });

                parts.push({ geo, mat, sub, basePositions: subPos });
            }
            return { meta, parts };
        })();
        this.modelPromiseCache.set(modelName, p);
        return p;
    }

    async instantiate(modelName, { deformable = false, castShadow = true, receiveShadow = true } = {}) {
        const parsed = await this.loadParsedModel(modelName);
        const group = new THREE.Group();
        const deformTargets = [];
        const cutawayMeshes = [];
        const allMeshes = [];

        for (const p of parsed.parts) {
            const geo = deformable ? p.geo.clone() : p.geo;
            if (deformable) {
                geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p.basePositions), 3));
            }
            const mesh = new THREE.Mesh(geo, p.mat);
            mesh.castShadow = castShadow;
            mesh.receiveShadow = receiveShadow;
            mesh.userData.wmoTag = p.sub.tag || "main";
            group.add(mesh);
            allMeshes.push(mesh);

            if (p.sub.tag === "upstairs" || p.sub.tag === "roof") {
                cutawayMeshes.push(mesh);
            }
            if (deformable) {
                deformTargets.push({
                    mesh,
                    posAttr: geo.attributes.position,
                    basePos: p.basePositions
                });
            }
        }

        group.userData.wmoMeta = parsed.meta;
        group.userData.cutawayMeshes = cutawayMeshes;
        group.userData.deformTargets = deformTargets;
        group.userData.allMeshes = allMeshes;
        group.userData._wasDeformed = false;
        return group;
    }
}

/**
 * Smoothly animates any authentic WoW humanoid M2 mesh (Hero Elf Archmage, Cloud Mentor Khadgar, NPCs)
 * during walking, running, jumping, mounted riding, or crisp idle breathing.
 */
export function animateWowHumanoidDeform(group, {
    walkPhase = 0,
    isRunning = false,
    isAirborne = false,
    isMounted = false,
    elapsed = 0
} = {}) {
    const targets = group?.userData?.deformTargets;
    if (!targets || targets.length === 0) return;

    const activeMotion = isRunning || isAirborne || isMounted;
    if (!activeMotion) {
        // Subtle vertical breathing on group scale/y while keeping 100% razor-sharp rest-pose vertices!
        if (group.userData._wasDeformed) {
            for (const t of targets) {
                t.posAttr.array.set(t.basePos);
                t.posAttr.needsUpdate = true;
            }
            group.userData._wasDeformed = false;
        }
        group.position.y = Math.sin(elapsed * 2.2) * 0.014;
        return;
    }

    group.userData._wasDeformed = true;
    const hipY = 0.96;
    const shoulderY = 1.50;
    const stride = isAirborne ? 0.52 : (Math.sin(walkPhase) * 0.56);
    const bounce = isMounted ? 0 : (isAirborne ? 0.04 : Math.abs(Math.sin(walkPhase)) * 0.055);
    group.position.y = isMounted ? 0.68 : bounce;

    for (const t of targets) {
        const base = t.basePos;
        const out = t.posAttr.array;
        const n = base.length;
        for (let i = 0; i < n; i += 3) {
            const bx = base[i];
            const by = base[i + 1];
            const bz = base[i + 2];
            let ox = bx;
            let oy = by;
            let oz = bz;

            if (isMounted) {
                // Seated astride Armored Nightsaber saddle
                if (by < hipY) {
                    const legFrac = (hipY - by) / hipY;
                    const side = bx >= 0 ? 1 : -1;
                    ox = bx + side * legFrac * 0.24;
                    oy = by + legFrac * 0.26;
                    oz = bz + Math.sin(legFrac * 2.1) * 0.18 - legFrac * 0.12;
                }
            } else if (by < hipY) {
                // Left leg (bx > 0) vs Right leg (bx < 0) stride swing + natural knee bend
                const legFrac = (hipY - by) / hipY;
                const sideSign = bx >= 0 ? 1 : -1;
                const ang = stride * sideSign * 0.72;
                const dy = by - hipY;
                const sinA = Math.sin(ang);
                const cosA = Math.cos(ang);
                let ry = hipY + dy * cosA - bz * sinA * 0.25;
                let rz = bz + (-dy) * sinA;
                // Knee flexion when leg swings backward or recovers
                if (by < 0.52 && sideSign * stride < 0) {
                    const kneeFrac = (0.52 - by) / 0.52;
                    rz -= kneeFrac * 0.18 * Math.abs(stride);
                    ry += kneeFrac * 0.08 * Math.abs(stride);
                }
                oy = ry;
                oz = rz;
            } else if (by > 0.88 && by < 1.62 && Math.abs(bx) > 0.22) {
                // Opposite arm swing around shoulder
                const armFrac = Math.max(0, (shoulderY - by) / 0.68);
                const sideSign = bx >= 0 ? -1 : 1;
                oz = bz + Math.sin(stride * sideSign) * armFrac * 0.28;
            }

            // Gentle cloak/robe hem trailing wave while running
            if (bz < -0.14 && by < 1.35) {
                const hemFrac = (1.35 - by) / 1.35;
                oz -= hemFrac * (0.12 + Math.abs(stride) * 0.16);
            }

            out[i] = ox;
            out[i + 1] = oy;
            out[i + 2] = oz;
        }
        t.posAttr.needsUpdate = true;
    }
}

/**
 * Animates authentic WoW Quadruped M2 mesh (Armored Frostsaber Mount / Silver Tabby Cat)
 */
export function animateWowQuadrupedDeform(group, {
    walkPhase = 0,
    isRunning = false,
    isAirborne = false,
    legTopY = 0.82,
    elapsed = 0
} = {}) {
    const targets = group?.userData?.deformTargets;
    if (!targets || targets.length === 0) return;

    if (!isRunning && !isAirborne) {
        if (group.userData._wasDeformed) {
            for (const t of targets) {
                t.posAttr.array.set(t.basePos);
                t.posAttr.needsUpdate = true;
            }
            group.userData._wasDeformed = false;
        }
        group.position.y = Math.sin(elapsed * 2.3) * 0.012;
        return;
    }

    group.userData._wasDeformed = true;
    const gallop = isAirborne ? 0.58 : Math.sin(walkPhase) * 0.62;
    group.position.y = isAirborne ? 0.08 : Math.abs(Math.sin(walkPhase)) * 0.08;

    for (const t of targets) {
        const base = t.basePos;
        const out = t.posAttr.array;
        const n = base.length;
        for (let i = 0; i < n; i += 3) {
            const bx = base[i];
            const by = base[i + 1];
            const bz = base[i + 2];
            let ox = bx;
            let oy = by;
            let oz = bz;

            if (by < legTopY && Math.abs(bz) > 0.22) {
                const frac = (legTopY - by) / legTopY;
                const isFront = bz > 0 ? 1 : -1;
                const sideLag = bx >= 0 ? 0.0 : 0.35;
                const phaseVal = isAirborne ? (isFront * 0.58) : (Math.sin(walkPhase + sideLag) * 0.62 * isFront);
                oz = bz + frac * phaseVal * 0.68;
                oy = by + Math.max(0, phaseVal) * frac * 0.14;
            } else if (bz < -1.05) {
                // Tail sway while galloping
                const tailFrac = Math.min(1, (-1.05 - bz) / 1.2);
                ox = bx + Math.sin(walkPhase * 1.3) * tailFrac * 0.18;
            }

            out[i] = ox;
            out[i + 1] = oy;
            out[i + 2] = oz;
        }
        t.posAttr.needsUpdate = true;
    }
}
