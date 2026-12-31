# How to Build an Interactive Globe in WebGL

The code for the post [How to Build an Interactive Globe in WebGL](https://blog.petehouston.com/posts/webgl-interactive-globe). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build an interactive 3D globe in WebGL with real day and night, city lights, clouds, an atmosphere, searchable cities, flight arcs, and a camera that travels.

The globe is called **Meridian**. You can [try it here](https://petehouston.com/demo-games/webgl-globe/).

## Play it

This folder is a complete project of its own. You need [Node.js](https://nodejs.org/), nothing else.

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners/58-webgl-interactive-globe
npm install
npm run dev
```

Open the address from the terminal in your browser. `npm run build` puts the finished files into the folder `dist`.

## What is where

| Folder | Content |
|---|---|
| [`src`](src) | the code |
| [`stages`](stages) | small pages that show one part on its own |
| [`public`](public) | the pictures of the Earth, cities and borders. [`CREDITS.txt`](public/CREDITS.txt) says where they come from |

With the server running, the pages are at `/stages/steps.html`.

## Pictures

![The Earth from space with day and night, clouds and city lights. A bright line flies from New York to London and on to Cairo](images/webgl-interactive-globe-flight-tour-animation.webp)

![Europe and North Africa from space. The line between night and day moves over the continent, and the lights of the cities appear](images/webgl-globe-day-night-terminator-city-lights-animation.webp)

![Miami and Paris are typed into a search field, and a glowing line grows over the Atlantic Ocean](images/webgl-globe-city-search-flight-arc-animation.webp)

![India and Southeast Asia in daylight, with thin borders, dots for the cities and names that don't overlap](images/webgl-globe-borders-city-names-asia.webp)

![The globe on a phone. At the top are the clock and the layers, the Earth is in the middle, and the form with the trips is below](images/webgl-interactive-globe-phone.webp)

![Four globes in a row: a flat picture, then with sun and mountains, then with city lights, and at last with clouds and air](images/webgl-earth-shader-steps-day-night-clouds-atmosphere.webp)

## Read the post

[How to Build an Interactive Globe in WebGL](https://blog.petehouston.com/posts/webgl-interactive-globe) explains the code step by step.

- Previous: [How to Build a Photo Editor in WebGL](../57-webgl-photo-editor)
- Next: [How to Build a Terrain Explorer in WebGL](../59-webgl-terrain-explorer)
- All posts: [Learn WebGL for Beginners](../README.md)
