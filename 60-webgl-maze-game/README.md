# How to Build a 3D Maze Game in WebGL

The code for the post [How to Build a 3D Maze Game in WebGL](https://blog.petehouston.com/posts/webgl-maze-game). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build a first-person maze game in WebGL with generated mazes, a lantern, torches with real shadows, ghosts that hunt you, sound without files, and ten levels.

The game is called **Duskmaze**. You can [try it here](https://petehouston.com/demo-games/webgl-maze-game/).

## Play it

This folder is a complete project of its own. You need [Node.js](https://nodejs.org/), nothing else.

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners/60-webgl-maze-game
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

![A stone maze at night in first person. A lantern lights the walls, a golden key floats in a corner, and a ghost comes closer](images/webgl-3d-maze-game-first-person-animation.webp)

![A torch burns on a stone wall at night. Its warm light falls on the stones, and behind the corner, everything is blue](images/webgl-torch-light-map-stone-wall-night.webp)

![A ghost that has seen the player glows red in the dark maze. You can see the stones through its body, and its eyes are bright](images/webgl-ghost-shader-fresnel-red.webp)

![A red ghost comes closer in a narrow corridor. A bright flare lights up everything, and the ghost turns pale and flees](images/webgl-maze-game-flare-ghost-flees-animation.webp)

![The end of a level: a map of the maze from above with a yellow line for the way that was walked, and buttons for the next level](images/webgl-maze-game-map-path-walked.webp)

![The menu of Duskmaze with ten levels. The first four show a time, the fifth can be played, and the others are still locked](images/webgl-maze-game-level-menu.webp)

![Four maps of a maze: with only one way, then with loops and halls, with the light of the torches, and with the light of the moon](images/webgl-maze-generation-loops-light-map.webp)

## Read the post

[How to Build a 3D Maze Game in WebGL](https://blog.petehouston.com/posts/webgl-maze-game) explains the code step by step.

- Previous: [How to Build a Terrain Explorer in WebGL](../59-webgl-terrain-explorer)
- All posts: [Learn WebGL for Beginners](../README.md)
