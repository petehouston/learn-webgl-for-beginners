# Scene Graphs in WebGL

The code for the post [Scene Graphs in WebGL](https://blog.petehouston.com/posts/webgl-scene-graph). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Attach objects to each other with parents and children. A small Node class gives you a solar system with moons and a robot arm that picks up a box.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/27-webgl-scene-graph/solar/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Planets, moons and a ring

Folder: [`solar`](solar), start with [`main.js`](solar/main.js)

![Planets on thin orbit lines around a yellow sun. The blue one has a moon, and a larger one has a ring and a moon](images/webgl-scene-graph-solar-system-moons-animation.webp)

### Pick it up and put it down

Folder: [`robot`](robot), start with [`main.js`](robot/main.js)

![An orange robot arm bends down, takes a green box, turns around and puts it onto the other table](images/webgl-scene-graph-robot-arm-pick-up-box-animation.webp)

## Read the post

[Scene Graphs in WebGL](https://blog.petehouston.com/posts/webgl-scene-graph) explains the code step by step.

- Previous: [How to Add Camera Controls in WebGL](../26-webgl-camera-controls)
- Next: [Textures in WebGL](../28-webgl-textures)
- All posts: [Learn WebGL for Beginners](../README.md)
