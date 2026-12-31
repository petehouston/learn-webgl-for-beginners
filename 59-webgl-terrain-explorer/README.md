# How to Build a Terrain Explorer in WebGL

The code for the post [How to Build a Terrain Explorer in WebGL](https://blog.petehouston.com/posts/webgl-terrain-explorer). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build a terrain explorer in WebGL that grows a whole island from one word, with mountains, rivers, forests, reflections, day and night, flying, and walking.

The explorer is called **Skerry**. You can [try it here](https://petehouston.com/demo-games/webgl-terrain-explorer/).

## Play it

This folder is a complete project of its own. You need [Node.js](https://nodejs.org/), nothing else.

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners/59-webgl-terrain-explorer
npm install
npm run dev
```

Open the address from the terminal in your browser. `npm run build` puts the finished files into the folder `dist`.

## What is where

| Folder | Content |
|---|---|
| [`src`](src) | the code |
| [`stages`](stages) | small pages that show one part on its own |
| [`public`](public) | fonts |

With the server running, the pages are at `/stages/making.html`.

## Pictures

![A flight toward an island with steep mountains, forest and beaches, while the morning sun rises and shadows move](images/webgl-terrain-explorer-island-flight-animation.webp)

![The island with a colored grid on it. The squares are small close to the camera and larger toward the horizon](images/webgl-terrain-lod-quadtree-tiles.webp)

![A day on the island in a few seconds. The mountains glow orange in the morning, and their shadows get shorter and longer again](images/webgl-terrain-sunrise-sunset-mountain-shadows-animation.webp)

![Mountains in the last light of the evening, and their reflection in the calm sea, broken up by small waves](images/webgl-water-reflection-mountains-sunset.webp)

![On foot at the beach: sand, clear turquoise water, a steep rock with fir trees and its reflection in the bay](images/webgl-terrain-walk-beach-turquoise-water.webp)

![An island in the afternoon with named peaks, a field for the word, a small map and buttons at the bottom](images/webgl-terrain-explorer-interface-minimap.webp)

![Four maps of the same island: sharp noise, softer slopes after rocks have fallen, fine valleys after the rain, and blue lakes](images/webgl-terrain-generation-noise-erosion-rivers.webp)

## Read the post

[How to Build a Terrain Explorer in WebGL](https://blog.petehouston.com/posts/webgl-terrain-explorer) explains the code step by step.

- Previous: [How to Build an Interactive Globe in WebGL](../58-webgl-interactive-globe)
- Next: [How to Build a 3D Maze Game in WebGL](../60-webgl-maze-game)
- All posts: [Learn WebGL for Beginners](../README.md)
