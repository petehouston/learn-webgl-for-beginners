# Vertex Array Objects in WebGL

The code for the post [Vertex Array Objects in WebGL](https://blog.petehouston.com/posts/webgl-vertex-array-objects). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

A vertex array object remembers all attribute settings of a shape. Create one per shape, bind it with one line and avoid the usual binding mistakes.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/09-webgl-vertex-array-objects/shapes/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Four shapes, four VAOs

Folder: [`shapes`](shapes), start with [`main.js`](shapes/main.js)

![A small house with a red roof and a brown door next to a green tree in front of a light blue sky](images/webgl-vertex-array-objects-house-tree.webp)

### Read the card

Folder: [`look`](look), start with [`main.js`](look/main.js)

Console:

```text
attribute 0: on size 2 with a buffer
attribute 1: off size 4 no buffer
attribute 3: on size 3 with a buffer
```

### One tree, seventy times

Folder: [`forest`](forest), start with [`main.js`](forest/main.js)

![A house with a red roof stands in front of a forest of seventy simple fir trees, dark in the back and brighter in front](images/webgl-one-vao-many-draw-calls-forest.webp)

## Read the post

[Vertex Array Objects in WebGL](https://blog.petehouston.com/posts/webgl-vertex-array-objects) explains the code step by step.

- Previous: [Attributes and Vertex Buffers in WebGL](../08-webgl-attributes-vertex-buffers)
- Next: [Uniforms in WebGL](../10-webgl-uniforms)
- All posts: [Learn WebGL for Beginners](../README.md)
