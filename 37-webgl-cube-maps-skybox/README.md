# Cube Maps and Skyboxes in WebGL

The code for the post [Cube Maps and Skyboxes in WebGL](https://blog.petehouston.com/posts/webgl-cube-maps-skybox). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Put a sky around your scene with six pictures, and let chrome, glass and water reflect it. With loading, seams, refraction and blurry reflections.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/37-webgl-cube-maps-skybox/sky/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Chrome and gold in the evening sky

Folder: [`sky`](sky), start with [`main.js`](sky/main.js)

![A chrome ball with a golden ring around it floats in front of mountains in the evening. Both reflect the sky and the sun](images/webgl-cube-map-skybox-chrome-ball-gold-ring-animation.webp)

### A ball of glass

Folder: [`glass`](glass), start with [`main.js`](glass/main.js)

![A clear glass ball shows the mountains and the evening sky upside down inside of it](images/webgl-cube-map-refraction-glass-ball-animation.webp)

## Read the post

[Cube Maps and Skyboxes in WebGL](https://blog.petehouston.com/posts/webgl-cube-maps-skybox) explains the code step by step.

- Previous: [Normal Maps in WebGL](../36-webgl-normal-maps)
- Next: [How to Add Fog in WebGL](../38-webgl-fog)
- All posts: [Learn WebGL for Beginners](../README.md)
