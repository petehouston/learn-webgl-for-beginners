# Texture Filtering and Mipmaps in WebGL

The code for the post [Texture Filtering and Mipmaps in WebGL](https://blog.petehouston.com/posts/webgl-texture-filtering-mipmaps). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Stop textures from shimmering in the distance and blurring up close. Compare nearest, linear, mipmaps and anisotropic filtering, and learn all wrap modes.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/29-webgl-texture-filtering-mipmaps/magnify/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The same twelve pixels

Folder: [`magnify`](magnify), start with [`main.js`](magnify/main.js)

![A mushroom made of 12 by 12 pixels, twice. On the left with sharp squares, on the right as a blurry blob](images/webgl-nearest-vs-linear-filter-pixel-art.webp)

### Four ways to the horizon

Folder: [`floor`](floor), start with [`main.js`](floor/main.js)

![Four strips of a tiled floor. The first two flicker far away, the third one is blurry there, and the last one stays clear](images/webgl-mipmaps-anisotropic-filtering-floor-comparison-animation.webp)

### Three wrap modes

Folder: [`wrap`](wrap), start with [`main.js`](wrap/main.js)

![Three squares: the mushroom repeats, it repeats as in a mirror, and it appears once with long stripes at its edges](images/webgl-texture-wrap-repeat-mirrored-clamp-to-edge.webp)

## Read the post

[Texture Filtering and Mipmaps in WebGL](https://blog.petehouston.com/posts/webgl-texture-filtering-mipmaps) explains the code step by step.

- Previous: [Textures in WebGL](../28-webgl-textures)
- Next: [How to Use Multiple Textures in WebGL](../30-webgl-multiple-textures)
- All posts: [Learn WebGL for Beginners](../README.md)
