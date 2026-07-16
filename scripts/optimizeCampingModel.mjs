import { readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

installNodePolyfills();

const publicMaterialIds = new WeakMap();
let nextPublicMaterialId = 0;

function installNodePolyfills() {
  if (typeof globalThis.ProgressEvent === "undefined") {
    globalThis.ProgressEvent = class ProgressEvent {
      constructor(type, init = {}) {
        this.type = type;
        Object.assign(this, init);
      }
    };
  }

  if (typeof globalThis.FileReader === "undefined") {
    globalThis.FileReader = class FileReader {
      result = null;
      error = null;
      onload = null;
      onloadend = null;
      onerror = null;

      async readAsArrayBuffer(blob) {
        await this.#read(blob, false);
      }

      async readAsDataURL(blob) {
        await this.#read(blob, true);
      }

      async #read(blob, asDataUrl) {
        try {
          const arrayBuffer = await blob.arrayBuffer();
          this.result = asDataUrl
            ? `data:${blob.type || "application/octet-stream"};base64,${Buffer.from(arrayBuffer).toString("base64")}`
            : arrayBuffer;
          this.onload?.({ target: this });
          this.onloadend?.({ target: this });
        } catch (error) {
          this.error = error;
          this.onerror?.({ target: this });
          this.onloadend?.({ target: this });
        }
      }
    };
  }
}

function materialIdentity(material) {
  if (!publicMaterialIds.has(material)) {
    publicMaterialIds.set(material, nextPublicMaterialId++);
  }
  return publicMaterialIds.get(material);
}

function attributeLayout(attribute) {
  return [
    attribute.itemSize,
    attribute.normalized ? 1 : 0,
    attribute.array.constructor.name,
    attribute.gpuType ?? "",
  ].join(":");
}

export function geometryCompatibilityKey(mesh, materialId) {
  if (!mesh?.isMesh || !mesh.geometry?.isBufferGeometry) {
    throw new Error("Expected a Mesh with BufferGeometry");
  }
  if (Array.isArray(mesh.material)) {
    throw new Error("Multi-material meshes are not supported");
  }

  const resolvedMaterialId = materialId ?? materialIdentity(mesh.material);
  const attributes = Object.entries(mesh.geometry.attributes)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, attribute]) => `${name}:${attributeLayout(attribute)}`)
    .join("|");
  const index = mesh.geometry.index
    ? `indexed:${attributeLayout(mesh.geometry.index)}`
    : "non-indexed";

  return `material:${String(resolvedMaterialId)}|${index}|${attributes}`;
}

function valueContainsTexture(value, seen = new WeakSet()) {
  if (!value || typeof value !== "object") return false;
  if (value.isTexture) return true;
  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some((entry) => valueContainsTexture(entry, seen));
  }

  const prototype = Object.getPrototypeOf(value);
  if (prototype === Object.prototype || prototype === null) {
    return Object.values(value).some((entry) => valueContainsTexture(entry, seen));
  }
  return false;
}

function materialContainsTexture(material) {
  const seen = new WeakSet([material]);
  return Object.values(material).some((value) =>
    valueContainsTexture(value, seen),
  );
}

function triangleCount(geometry) {
  const elementCount = geometry.index
    ? geometry.index.count
    : geometry.getAttribute("position").count;
  if (elementCount % 3 !== 0) {
    throw new Error("Triangle geometry element count must be divisible by three");
  }
  return elementCount / 3;
}

function sceneMetrics(root) {
  const materials = new Set();
  let renderedPrimitives = 0;
  let triangles = 0;

  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!object.isMesh) return;
    renderedPrimitives += Array.isArray(object.material)
      ? object.geometry.groups.length || object.material.length
      : 1;
    triangles += triangleCount(object.geometry);
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      materials.add(material);
    }
  });

  const bounds = new THREE.Box3().setFromObject(root);
  return {
    renderedPrimitives,
    triangles,
    materials: materials.size,
    bounds: {
      min: bounds.min.toArray(),
      max: bounds.max.toArray(),
    },
  };
}

function validateMesh(mesh) {
  if (mesh.isSkinnedMesh || mesh.skeleton) {
    throw new Error(`Skinned mesh is not supported: ${mesh.name || "<unnamed>"}`);
  }
  if (mesh.isInstancedMesh) {
    throw new Error(`Instanced mesh is not supported: ${mesh.name || "<unnamed>"}`);
  }
  if (
    Object.keys(mesh.geometry.morphAttributes).length > 0 ||
    Object.keys(mesh.morphTargetDictionary ?? {}).length > 0 ||
    (mesh.morphTargetInfluences?.length ?? 0) > 0
  ) {
    throw new Error(`Morph targets are not supported: ${mesh.name || "<unnamed>"}`);
  }
  if (mesh.drawMode !== undefined && mesh.drawMode !== 0) {
    throw new Error(`Non-triangle draw mode is not supported: ${mesh.drawMode}`);
  }
  if (Array.isArray(mesh.material)) {
    throw new Error(`Multi-material mesh is not supported: ${mesh.name || "<unnamed>"}`);
  }
  if (!mesh.material?.isMaterial) {
    throw new Error(`Mesh has no supported material: ${mesh.name || "<unnamed>"}`);
  }
  if (materialContainsTexture(mesh.material)) {
    throw new Error(`Textured material is not supported: ${mesh.material.name || "<unnamed>"}`);
  }
  if (
    mesh.geometry.drawRange.start !== 0 ||
    mesh.geometry.drawRange.count !== Infinity
  ) {
    throw new Error(`Partial geometry draw range is not supported: ${mesh.name || "<unnamed>"}`);
  }
  if (!mesh.geometry.getAttribute("position")) {
    throw new Error(`Mesh has no position attribute: ${mesh.name || "<unnamed>"}`);
  }

  const attributes = [
    ...Object.values(mesh.geometry.attributes),
    ...(mesh.geometry.index ? [mesh.geometry.index] : []),
  ];
  if (
    attributes.some(
      (attribute) =>
        attribute.isInterleavedBufferAttribute || !attribute.isBufferAttribute,
    )
  ) {
    throw new Error(`Interleaved or unsupported buffer layout: ${mesh.name || "<unnamed>"}`);
  }
  triangleCount(mesh.geometry);
}

function flipWinding(geometry) {
  if (geometry.index) {
    const indices = geometry.index.array;
    for (let index = 0; index < indices.length; index += 3) {
      [indices[index + 1], indices[index + 2]] = [
        indices[index + 2],
        indices[index + 1],
      ];
    }
    geometry.index.needsUpdate = true;
  } else {
    for (const attribute of Object.values(geometry.attributes)) {
      const values = attribute.array;
      for (let vertex = 0; vertex < attribute.count; vertex += 3) {
        for (let component = 0; component < attribute.itemSize; component += 1) {
          const left = (vertex + 1) * attribute.itemSize + component;
          const right = (vertex + 2) * attribute.itemSize + component;
          [values[left], values[right]] = [values[right], values[left]];
        }
      }
      attribute.needsUpdate = true;
    }
  }

  const tangent = geometry.getAttribute("tangent");
  if (tangent?.itemSize === 4) {
    for (let index = 0; index < tangent.count; index += 1) {
      tangent.setW(index, -tangent.getW(index));
    }
    tangent.needsUpdate = true;
  }
}

function assertMetricContracts(before, after, maxRenderedPrimitives, tolerance) {
  if (after.renderedPrimitives > maxRenderedPrimitives) {
    throw new Error(
      `Optimized model has ${after.renderedPrimitives} rendered primitives; maximum is ${maxRenderedPrimitives}`,
    );
  }
  if (after.triangles !== before.triangles) {
    throw new Error(
      `Triangle count changed from ${before.triangles} to ${after.triangles}`,
    );
  }
  if (after.materials !== before.materials) {
    throw new Error(
      `Material count changed from ${before.materials} to ${after.materials}`,
    );
  }

  for (const edge of ["min", "max"]) {
    for (let axis = 0; axis < 3; axis += 1) {
      if (
        !Number.isFinite(after.bounds[edge][axis]) ||
        Math.abs(after.bounds[edge][axis] - before.bounds[edge][axis]) > tolerance
      ) {
        throw new Error(
          `Bounds changed at ${edge}[${axis}] from ${before.bounds[edge][axis]} to ${after.bounds[edge][axis]}`,
        );
      }
    }
  }
}

export function optimizeStaticScene(
  root,
  { animations = [], maxRenderedPrimitives = 25, boundsTolerance = 0.001 } = {},
) {
  if (!root?.isObject3D) throw new Error("Expected a Three.js Object3D root");
  if (animations.length > 0) throw new Error("Animated scenes are not supported");

  const sourceMeshes = [];
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (object.isLine || object.isPoints) {
      throw new Error(`Non-triangle draw object is not supported: ${object.name || "<unnamed>"}`);
    }
    if (object.isMesh) sourceMeshes.push(object);
  });
  if (sourceMeshes.length === 0) throw new Error("Scene contains no meshes");

  const before = sceneMetrics(root);
  const materialIds = new Map();
  const groups = new Map();

  for (const mesh of sourceMeshes) {
    validateMesh(mesh);
    if (!materialIds.has(mesh.material)) {
      materialIds.set(mesh.material, materialIds.size);
    }
    const key = geometryCompatibilityKey(mesh, materialIds.get(mesh.material));
    if (!groups.has(key)) {
      groups.set(key, { material: mesh.material, geometries: [] });
    }

    const geometry = mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrixWorld);
    if (mesh.matrixWorld.determinant() < 0) flipWinding(geometry);
    groups.get(key).geometries.push(geometry);
  }

  const optimized = new THREE.Scene();
  optimized.name = root.name ? `${root.name}_optimized` : "CampingCollectionOptimized";
  let groupIndex = 0;
  for (const { material, geometries } of groups.values()) {
    const merged = mergeGeometries(geometries, false);
    if (!merged) throw new Error("Three.js could not merge a compatibility group");
    const mesh = new THREE.Mesh(merged, material);
    mesh.name = `Merged_${String(groupIndex).padStart(2, "0")}`;
    optimized.add(mesh);
    groupIndex += 1;
  }
  optimized.updateMatrixWorld(true);

  const after = sceneMetrics(optimized);
  assertMetricContracts(before, after, maxRenderedPrimitives, boundsTolerance);
  return { scene: optimized, before, after };
}

function toArrayBuffer(buffer) {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
}

async function loadGlb(filePath) {
  const bytes = await readFile(filePath);
  return new Promise((resolve, reject) => {
    new GLTFLoader().parse(toArrayBuffer(bytes), `${path.dirname(filePath)}${path.sep}`, resolve, reject);
  });
}

async function exportGlb(scene) {
  return new Promise((resolve, reject) => {
    new GLTFExporter().parse(scene, resolve, reject, {
      binary: true,
      onlyVisible: false,
      trs: false,
    });
  });
}

function formatBounds(bounds) {
  return `min=[${bounds.min.join(", ")}], max=[${bounds.max.join(", ")}]`;
}

function printMetrics(label, metrics) {
  console.log(
    `${label}: rendered primitives=${metrics.renderedPrimitives}, triangles=${metrics.triangles}, materials=${metrics.materials}, bounds ${formatBounds(metrics.bounds)}`,
  );
}

async function main() {
  const inputArgument = process.argv[2];
  if (!inputArgument) {
    throw new Error("Usage: node scripts/optimizeCampingModel.mjs <input.glb>");
  }

  const inputPath = path.resolve(inputArgument);
  const temporaryPath = `${inputPath}.tmp-${process.pid}-${Date.now()}`;
  try {
    const source = await loadGlb(inputPath);
    const { scene, before } = optimizeStaticScene(source.scene, {
      animations: source.animations,
    });
    const binary = await exportGlb(scene);
    await writeFile(temporaryPath, Buffer.from(binary));

    const reloaded = await loadGlb(temporaryPath);
    const after = sceneMetrics(reloaded.scene);
    assertMetricContracts(before, after, 25, 0.001);
    printMetrics("Before", before);
    printMetrics("After", after);

    await rename(temporaryPath, inputPath);
    console.log(`Optimized GLB written atomically to ${inputPath}`);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.stack : error);
    process.exitCode = 1;
  });
}
