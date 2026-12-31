# Transparency and Blending in WebGL

The code for the post [Transparency and Blending in WebGL](https://blog.petehouston.com/posts/webgl-transparency-blending). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Draw glass, glow and soft edges with the right blend function, use premultiplied alpha to avoid dark borders, and sort see-through things correctly.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/32-webgl-transparency-blending/modes/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Normal, add, multiply, screen

Folder: [`modes`](modes), start with [`main.js`](modes/main.js)

![Three colored circles that overlap, shown with four blend functions, above on a dark and below on a bright background](images/webgl-blend-modes-normal-add-multiply-screen-animation.webp)

### A ring of colored glass

Folder: [`glass`](glass), start with [`main.js`](glass/main.js)

![Seven colored glass panes stand in a circle around a white pillar with an orange ball, and the view turns around them](images/webgl-transparent-glass-panes-sorted-animation.webp)

### Soap bubbles over a page

Folder: [`page`](page), start with [`main.js`](page/main.js)

![Soap bubbles with a rainbow edge rise in front of a large headline that says Hello, fresh air](images/webgl-transparent-canvas-over-html-soap-bubbles-animation.webp)

## Read the post

[Transparency and Blending in WebGL](https://blog.petehouston.com/posts/webgl-transparency-blending) explains the code step by step.

- Previous: [Canvas and Video Textures in WebGL](../31-webgl-canvas-video-data-textures)
- Next: [Basic Lighting in WebGL](../33-webgl-lighting)
- All posts: [Learn WebGL for Beginners](../README.md)
