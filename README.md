# Learn WebGL for Beginners

All the code from [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners), a series on [my blog](https://blog.petehouston.com). It starts with one triangle and goes on to complete projects: a photo editor, an interactive globe, a terrain explorer and a 3D maze game. No 3D engine and no math package, only WebGL 2 and JavaScript. There is one folder for each post.

![A turning Earth with city lights, and an airplane that follows an arc from city to city](58-webgl-interactive-globe/images/webgl-interactive-globe-flight-tour-animation.webp)

## What you will learn

- **The basics:** the graphics pipeline, coordinates, state, buffers, uniforms and colors
- **Shaders:** GLSL from the first line to patterns, noise and distance shapes
- **Math:** vectors, matrices, quaternions, projection and cameras, all written by hand
- **The look:** textures, transparency, lights, materials, normal maps, reflections, fog and shadows
- **Effects:** framebuffers, blur, bloom, the stencil buffer, antialiasing and particles
- **Models:** an OBJ reader, a glTF loader, clips and characters with bones
- **Everyday tasks:** text, picking, screenshots, project structure, debugging, performance, common errors and publishing

## Run the code

You need [Node.js](https://nodejs.org/). Then:

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address that appears in the terminal, and choose an example from the list.

The four projects at the end and the snow globe in `52-organize-webgl-project` stand on their own, so that you can copy one and go on from there. Each has its own `package.json`:

```bash
cd 60-webgl-maze-game
npm install
npm run dev
```

The post [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle) explains the editor, the local server and all of these steps.

A few things to know:

- The code needs WebGL 2. All current browsers have it.
- [`lib`](lib) holds the small helpers that the posts build one after the other, such as `program.js`, `mat4.js` and `gltf.js`. The examples import them from there.
- [`public`](public) holds the models, pictures and sounds that several posts share.
- Some examples show a mistake on purpose, together with the message in the console. The README of the folder says so.

## All posts

| # | Post | Code | Summary |
|---|---|---|---|
| 1 | [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle) | [`01-set-up-webgl-first-triangle`](01-set-up-webgl-first-triangle) | An editor, a local server, a canvas and the first complete program |
| 2 | [How the WebGL Graphics Pipeline Works](https://blog.petehouston.com/posts/webgl-graphics-pipeline) | [`02-webgl-graphics-pipeline`](02-webgl-graphics-pipeline) | The way from numbers to pixels, stage by stage |
| 3 | [Coordinates and Clip Space in WebGL](https://blog.petehouston.com/posts/webgl-coordinates-clip-space) | [`03-webgl-coordinates-clip-space`](03-webgl-coordinates-clip-space) | From -1 to 1, pixels, the viewport, clipping and the scissor box |
| 4 | [How State Works in WebGL](https://blog.petehouston.com/posts/webgl-state) | [`04-webgl-state`](04-webgl-state) | Why one drawing breaks another, and how to avoid it |
| 5 | [Shaders and Programs in WebGL](https://blog.petehouston.com/posts/webgl-shaders-programs) | [`05-webgl-shaders-programs`](05-webgl-shaders-programs) | Compile, link, read the error log, and a reusable helper |
| 6 | [GLSL Syntax and Data Types](https://blog.petehouston.com/posts/glsl-syntax-data-types) | [`06-glsl-syntax-data-types`](06-glsl-syntax-data-types) | Numbers, vectors, matrices, swizzling, arrays and structs |
| 7 | [GLSL Functions and Control Flow](https://blog.petehouston.com/posts/glsl-functions-control-flow) | [`07-glsl-functions-control-flow`](07-glsl-functions-control-flow) | Own functions, conditions, loops, discard and the most used built-ins |
| 8 | [Attributes and Vertex Buffers in WebGL](https://blog.petehouston.com/posts/webgl-attributes-vertex-buffers) | [`08-webgl-attributes-vertex-buffers`](08-webgl-attributes-vertex-buffers) | Typed arrays, attribute pointers, stride, offset and usage hints |
| 9 | [Vertex Array Objects in WebGL](https://blog.petehouston.com/posts/webgl-vertex-array-objects) | [`09-webgl-vertex-array-objects`](09-webgl-vertex-array-objects) | One container per shape that remembers all attribute settings |
| 10 | [Uniforms in WebGL](https://blog.petehouston.com/posts/webgl-uniforms) | [`10-webgl-uniforms`](10-webgl-uniforms) | Values from JavaScript for the shader: types, arrays, time and mistakes |
| 11 | [How to Pass Data Between Shaders in WebGL](https://blog.petehouston.com/posts/webgl-pass-data-between-shaders) | [`11-webgl-pass-data-between-shaders`](11-webgl-pass-data-between-shaders) | Outputs and inputs, interpolation, flat values and matching names |
| 12 | [Index Buffers in WebGL](https://blog.petehouston.com/posts/webgl-index-buffers) | [`12-webgl-index-buffers`](12-webgl-index-buffers) | Shared corners, index types, a wavy grid and a mesh helper |
| 13 | [Drawing Modes in WebGL](https://blog.petehouston.com/posts/webgl-points-lines-triangles) | [`13-webgl-points-lines-triangles`](13-webgl-points-lines-triangles) | The seven drawing modes, round points and thick lines |
| 14 | [Colors and Gradients in WebGL](https://blog.petehouston.com/posts/webgl-colors-gradients) | [`14-webgl-colors-gradients`](14-webgl-colors-gradients) | RGB, mixing, linear light and sRGB, and gradients in a shader |
| 15 | [How to Create Patterns With Fragment Shaders](https://blog.petehouston.com/posts/fragment-shader-patterns) | [`15-fragment-shader-patterns`](15-fragment-shader-patterns) | Stripes, tiles, distance shapes, random values and noise |
| 16 | [Animation in WebGL](https://blog.petehouston.com/posts/webgl-animation) | [`16-webgl-animation`](16-webgl-animation) | The loop, delta time, clearing, pausing and reduced motion |
| 17 | [How to Resize a WebGL Canvas](https://blog.petehouston.com/posts/resize-webgl-canvas) | [`17-resize-webgl-canvas`](17-resize-webgl-canvas) | CSS size and drawing size, sharp screens, ResizeObserver and full screen |
| 18 | [Mouse and Keyboard Input in WebGL](https://blog.petehouston.com/posts/webgl-mouse-keyboard-touch-input) | [`18-webgl-mouse-keyboard-touch-input`](18-webgl-mouse-keyboard-touch-input) | Pointer positions, keys held down, dragging, zoom and pinch |
| 19 | [Vectors for WebGL](https://blog.petehouston.com/posts/webgl-vectors) | [`19-webgl-vectors`](19-webgl-vectors) | Add, length, normalize, dot and cross products, each with its use |
| 20 | [Matrices for WebGL](https://blog.petehouston.com/posts/webgl-matrices) | [`20-webgl-matrices`](20-webgl-matrices) | Multiply, order, column layout, inverse, and a matrix file by hand |
| 21 | [How to Move and Rotate Shapes in WebGL](https://blog.petehouston.com/posts/webgl-move-rotate-scale) | [`21-webgl-move-rotate-scale`](21-webgl-move-rotate-scale) | The model matrix in 2D and 3D, turning around a point, quaternions |
| 22 | [3D Shapes in WebGL](https://blog.petehouston.com/posts/webgl-3d-shapes) | [`22-webgl-3d-shapes`](22-webgl-3d-shapes) | Cube, sphere, plane, cylinder and torus with normals and coordinates |
| 23 | [Depth Testing and Face Culling in WebGL](https://blog.petehouston.com/posts/webgl-depth-testing-face-culling) | [`23-webgl-depth-testing-face-culling`](23-webgl-depth-testing-face-culling) | The depth buffer, winding order, back faces and flickering surfaces |
| 24 | [Perspective and Orthographic Projection in WebGL](https://blog.petehouston.com/posts/webgl-perspective-orthographic-projection) | [`24-webgl-perspective-orthographic-projection`](24-webgl-perspective-orthographic-projection) | Field of view, near and far planes, and the divide by w |
| 25 | [Cameras in WebGL](https://blog.petehouston.com/posts/webgl-cameras) | [`25-webgl-cameras`](25-webgl-cameras) | The view matrix, a lookAt function, and several views on one canvas |
| 26 | [How to Add Camera Controls in WebGL](https://blog.petehouston.com/posts/webgl-camera-controls) | [`26-webgl-camera-controls`](26-webgl-camera-controls) | Orbit, zoom, pan and first-person controls for mouse, touch and keys |
| 27 | [Scene Graphs in WebGL](https://blog.petehouston.com/posts/webgl-scene-graph) | [`27-webgl-scene-graph`](27-webgl-scene-graph) | Parents, children, local and world matrices, a solar system and a robot arm |
| 28 | [Textures in WebGL](https://blog.petehouston.com/posts/webgl-textures) | [`28-webgl-textures`](28-webgl-textures) | Load an image, put it onto a shape, and avoid upside-down and black pictures |
| 29 | [Texture Filtering and Mipmaps in WebGL](https://blog.petehouston.com/posts/webgl-texture-filtering-mipmaps) | [`29-webgl-texture-filtering-mipmaps`](29-webgl-texture-filtering-mipmaps) | Nearest, linear, mipmaps, wrapping, sharper floors and pixel art |
| 30 | [How to Use Multiple Textures in WebGL](https://blog.petehouston.com/posts/webgl-multiple-textures) | [`30-webgl-multiple-textures`](30-webgl-multiple-textures) | Texture units, mixing with masks, atlases and texture arrays |
| 31 | [Canvas and Video Textures in WebGL](https://blog.petehouston.com/posts/webgl-canvas-video-data-textures) | [`31-webgl-canvas-video-data-textures`](31-webgl-canvas-video-data-textures) | Live pictures from a 2D canvas, video frames and values from an array |
| 32 | [Transparency and Blending in WebGL](https://blog.petehouston.com/posts/webgl-transparency-blending) | [`32-webgl-transparency-blending`](32-webgl-transparency-blending) | Blend functions, premultiplied alpha, sorting, glow and transparent pages |
| 33 | [Basic Lighting in WebGL](https://blog.petehouston.com/posts/webgl-lighting) | [`33-webgl-lighting`](33-webgl-lighting) | Ambient and directional light, normals, and light per vertex or per pixel |
| 34 | [Point Lights and Spotlights in WebGL](https://blog.petehouston.com/posts/webgl-point-lights-spotlights) | [`34-webgl-point-lights-spotlights`](34-webgl-point-lights-spotlights) | Lamps with a place, falloff, cones with soft edges, and several lights at once |
| 35 | [Materials and Reflections in WebGL](https://blog.petehouston.com/posts/webgl-materials-reflections) | [`35-webgl-materials-reflections`](35-webgl-materials-reflections) | Highlights, roughness, specular maps, metal, and a first look at PBR |
| 36 | [Normal Maps in WebGL](https://blog.petehouston.com/posts/webgl-normal-maps) | [`36-webgl-normal-maps`](36-webgl-normal-maps) | Fake bumps with a texture, tangents, reading the map, and typical mistakes |
| 37 | [Cube Maps and Skyboxes in WebGL](https://blog.petehouston.com/posts/webgl-cube-maps-skybox) | [`37-webgl-cube-maps-skybox`](37-webgl-cube-maps-skybox) | Six pictures for a sky, reflections on metal, and light bent by glass |
| 38 | [How to Add Fog in WebGL](https://blog.petehouston.com/posts/webgl-fog) | [`38-webgl-fog`](38-webgl-fog) | Linear, exponential and height fog, and how to match the background |
| 39 | [Framebuffers in WebGL](https://blog.petehouston.com/posts/webgl-framebuffers) | [`39-webgl-framebuffers`](39-webgl-framebuffers) | Draw into a texture, depth for it, completeness, several outputs and resizing |
| 40 | [Post-Processing Effects in WebGL](https://blog.petehouston.com/posts/webgl-post-processing) | [`40-webgl-post-processing`](40-webgl-post-processing) | A full-screen triangle, grayscale, blur, bloom, vignette and chains of effects |
| 41 | [Shadows in WebGL](https://blog.petehouston.com/posts/webgl-shadows) | [`41-webgl-shadows`](41-webgl-shadows) | Shadow maps step by step, bias, soft edges and the shadow area |
| 42 | [The Stencil Buffer in WebGL](https://blog.petehouston.com/posts/webgl-stencil-buffer) | [`42-webgl-stencil-buffer`](42-webgl-stencil-buffer) | Masks, outlines, a mirror and a portal with the stencil buffer |
| 43 | [Antialiasing in WebGL](https://blog.petehouston.com/posts/webgl-antialiasing) | [`43-webgl-antialiasing`](43-webgl-antialiasing) | The context option, multisampled renderbuffers, and smooth edges in a shader |
| 44 | [Instanced Drawing in WebGL](https://blog.petehouston.com/posts/webgl-instanced-drawing) | [`44-webgl-instanced-drawing`](44-webgl-instanced-drawing) | One call for thousands of copies, a forest, and a crowd of moving cubes |
| 45 | [Uniform Buffers in WebGL](https://blog.petehouston.com/posts/webgl-uniform-buffers) | [`45-webgl-uniform-buffers`](45-webgl-uniform-buffers) | Shared data for all shaders, the std140 layout, binding points and updates |
| 46 | [Particles With Transform Feedback in WebGL](https://blog.petehouston.com/posts/webgl-transform-feedback-particles) | [`46-webgl-transform-feedback-particles`](46-webgl-transform-feedback-particles) | Two swapping buffers, a fountain, and a fire with sparks |
| 47 | [How to Load 3D Models in WebGL](https://blog.petehouston.com/posts/webgl-load-3d-models) | [`47-webgl-load-3d-models`](47-webgl-load-3d-models) | An OBJ reader, a glTF loader, materials, and compressed files |
| 48 | [How to Animate 3D Models in WebGL](https://blog.petehouston.com/posts/webgl-animate-3d-models) | [`48-webgl-animate-3d-models`](48-webgl-animate-3d-models) | Keyframes, bones, skinning in the shader, and blending two clips |
| 49 | [How to Draw Text in WebGL](https://blog.petehouston.com/posts/webgl-text) | [`49-webgl-text`](49-webgl-text) | HTML labels, canvas text, and letters made of distance fields |
| 50 | [How to Select 3D Objects With the Mouse in WebGL](https://blog.petehouston.com/posts/webgl-mouse-picking) | [`50-webgl-mouse-picking`](50-webgl-mouse-picking) | Color ids, reading one pixel, rays against boxes and spheres, hover and click |
| 51 | [How to Save a WebGL Canvas as an Image](https://blog.petehouston.com/posts/save-webgl-canvas-image) | [`51-save-webgl-canvas-image`](51-save-webgl-canvas-image) | Screenshots, empty pictures, large sizes and video |
| 52 | [How to Organize a WebGL Project](https://blog.petehouston.com/posts/organize-webgl-project) | [`52-organize-webgl-project`](52-organize-webgl-project) | Vite, TypeScript, shader files, small classes and freeing GPU memory |
| 53 | [How to Debug WebGL Step by Step](https://blog.petehouston.com/posts/debug-webgl) | [`53-debug-webgl`](53-debug-webgl) | getError, shader logs, colors as a debugger, reading values and Spector.js |
| 54 | [How to Make WebGL Run Faster](https://blog.petehouston.com/posts/webgl-performance) | [`54-webgl-performance`](54-webgl-performance) | Measuring, draw calls, state changes, culling, overdraw, textures and phones |
| 55 | [How to Fix Common WebGL Errors](https://blog.petehouston.com/posts/webgl-common-errors) | [`55-webgl-common-errors`](55-webgl-common-errors) | Black screens, missing textures and the usual messages, with their fixes |
| 56 | [How to Publish a WebGL App](https://blog.petehouston.com/posts/publish-webgl-app) | [`56-publish-webgl-app`](56-publish-webgl-app) | Build, compressed textures, loading screen, lost contexts, fallback and accessibility |
| 57 | [How to Build a Photo Editor in WebGL](https://blog.petehouston.com/posts/webgl-photo-editor) | [`57-webgl-photo-editor`](57-webgl-photo-editor) | One shader for all changes, looks, curves, cropping, brush masks, undo and export |
| 58 | [How to Build an Interactive Globe in WebGL](https://blog.petehouston.com/posts/webgl-interactive-globe) | [`58-webgl-interactive-globe`](58-webgl-interactive-globe) | Real sunlight, city lights, clouds, atmosphere, 579 cities, search, arcs and camera flights |
| 59 | [How to Build a Terrain Explorer in WebGL](https://blog.petehouston.com/posts/webgl-terrain-explorer) | [`59-webgl-terrain-explorer`](59-webgl-terrain-explorer) | Islands from one word, erosion, rivers, detail by distance, water with reflections, flying and walking |
| 60 | [How to Build a 3D Maze Game in WebGL](https://blog.petehouston.com/posts/webgl-maze-game) | [`60-webgl-maze-game`](60-webgl-maze-game) | Generated mazes, a lantern, torches with shadows, ghosts, flares, sound without files, ten levels |

## Models, pictures and data

- The van, the island, the chair, the textures, the photos, the music and the video were made for this series. The Blender files of the van and the island are in [`art`](art). Use them in your own projects as you like.
- The robot in `public/models/robot.glb` is by Tomás Laulhé, with changes by Don McCurdy, and comes from the [examples of Three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive) (CC0).
- The transcoder in `public/basis` is from [Basis Universal](https://github.com/BinomialLLC/basis_universal) by Binomial (Apache License 2.0).
- The pictures of the Earth are made from NASA's Blue Marble and Black Marble (public domain), as packaged with [three-globe](https://github.com/vasturiano/three-globe). The cities are from [GeoNames](https://www.geonames.org/) (CC BY 4.0), the borders from [Natural Earth](https://www.naturalearthdata.com/) (public domain).

## Having a question?

If you have any question, open an issue on this repo or send me a message through the [contact page](https://blog.petehouston.com/contact) on my blog.
