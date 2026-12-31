# How to Publish a WebGL App

The code for the post [How to Publish a WebGL App](https://blog.petehouston.com/posts/publish-webgl-app). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Get a WebGL app ready for real visitors with a small build, compressed textures, a loading bar, recovery from lost contexts, a fallback and keyboard input.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/56-publish-webgl-app/compressed/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

The compressed textures are in [`public/textures`](../public/textures). The script [`art/ktx2.mjs`](../art/ktx2.mjs) makes them, and the post shows how to use it.

## Examples

### A quarter of the memory

Folder: [`compressed`](compressed), start with [`main.js`](compressed/main.js)

Console:

```text
bricks ASTC 1.33 MB
wood ASTC 1.33 MB
without compression 5.33 MB
```

### An app that survives everything

Folder: [`island`](island), start with [`main.js`](island/main.js)

![A loading bar fills up, then a floating island turns. A click takes the graphics card away, and soon, it's back](images/publish-webgl-app-loading-bar-lost-context-animation.webp)

## Read the post

[How to Publish a WebGL App](https://blog.petehouston.com/posts/publish-webgl-app) explains the code step by step.

- Previous: [How to Fix Common WebGL Errors](../55-webgl-common-errors)
- Next: [How to Build a Photo Editor in WebGL](../57-webgl-photo-editor)
- All posts: [Learn WebGL for Beginners](../README.md)
