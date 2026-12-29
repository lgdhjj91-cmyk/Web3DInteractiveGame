# Custom GLB folder

Drop any `.glb` file here or in a subfolder. During `npm run dev` the game regenerates `manifest.json` and reloads when a GLB is added or removed. `npm run build` also regenerates the manifest for a production build.

The model then appears under **My models** in Build mode and in the Admin panel's free asset section. Custom models are free and support the same move, rotate, resize, height, duplicate, delete, persistence, and JSON export controls as other placed assets.

Only GLB files are discovered. Keep textures embedded in the GLB for reliable loading.
