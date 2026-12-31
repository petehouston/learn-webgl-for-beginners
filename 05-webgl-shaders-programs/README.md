# Shaders and Programs in WebGL

The code for the post [Shaders and Programs in WebGL](https://blog.petehouston.com/posts/webgl-shaders-programs). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

What vertex and fragment shaders do, how to compile and link them, how to read the error log, and a small helper that you can use in each project.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/05-webgl-shaders-programs/rings/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Rings from a fragment shader

Folder: [`rings`](rings), start with [`main.js`](rings/main.js)

![A triangle filled with soft rings that change between pink and blue, around the middle of the canvas](images/webgl-fragment-shader-rings-triangle.webp)

### A mistake in the shader

Folder: [`broken`](broken), start with [`main.js`](broken/main.js)

This one fails on purpose. The console shows:

```text
Uncaught Error: Error in the fragment shader
ERROR: 0:6: '=' : cannot convert from 'const int' to 'highp float'

  4:
  5: void main() {
> 6:   float light = 1;
  7:   color = vec4(light, light * 0.5, 0.0, 1.0);
  8: }
```

### Shaders that do not fit together

Folder: [`mismatch`](mismatch), start with [`main.js`](mismatch/main.js)

This one fails on purpose. The console shows:

```text
Uncaught Error: The shaders do not fit together: Types of varying 'place' differ between VERTEX and FRAGMENT shaders.
FRAGMENT varying place does not match any VERTEX varying
```

## Read the post

[Shaders and Programs in WebGL](https://blog.petehouston.com/posts/webgl-shaders-programs) explains the code step by step.

- Previous: [How State Works in WebGL](../04-webgl-state)
- Next: [GLSL Syntax and Data Types](../06-glsl-syntax-data-types)
- All posts: [Learn WebGL for Beginners](../README.md)
