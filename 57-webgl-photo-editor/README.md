# How to Build a Photo Editor in WebGL

The code for the post [How to Build a Photo Editor in WebGL](https://blog.petehouston.com/posts/webgl-photo-editor). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build a complete photo editor in WebGL with sliders, looks, a tone curve, crop and rotate, brushes, undo, a before and after view, and export in full size.

The editor is called **Daylight**. You can [try it here](https://petehouston.com/demo-games/webgl-photo-editor/).

## Play it

This folder is a complete project of its own. You need [Node.js](https://nodejs.org/), nothing else.

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners/57-webgl-photo-editor
npm install
npm run dev
```

Open the address from the terminal in your browser. `npm run build` puts the finished files into the folder `dist`.

## What is where

| Folder | Content |
|---|---|
| [`src`](src) | the code |
| [`stages`](stages) | small pages that show one part on its own |
| [`public`](public) | the sample photos |

With the server running, the pages are at `/stages/passes.html`.

## Pictures

![A photo of a mountain lake in a dark photo editor. Looks and sliders change its colors, then a line compares before and after](images/webgl-photo-editor-looks-sliders-before-after-animation.webp)

![A bowl with oranges next to apples and a glass. A line divides the photo into before and after](images/webgl-photo-editor-shadows-exposure-before-after.webp)

![A van on a coast road. Points of an orange curve are pulled over a histogram, and the contrast of the photo changes](images/webgl-photo-editor-tone-curve-histogram-animation.webp)

![The photo editor with a van on a coast road in golden light. In the panel, nine small versions of the photo show the looks](images/webgl-photo-editor-looks-with-live-previews.webp)

![A round brush moves over a mountain lake and takes the color away. In the end, only the red boat is still colorful](images/webgl-photo-editor-brush-mask-color-splash-animation.webp)

![A crop frame lies on a photo of a van. The photo is straightened, and the frame changes from 4:5 to 16:9](images/webgl-photo-editor-crop-straighten-ratio-animation.webp)

![The photo editor on a phone. The photo with the fruit bowl is at the top, and the looks are in a panel at the bottom](images/webgl-photo-editor-phone-portrait.webp)

![Three pictures side by side: a mountain lake, the same picture blurred, and an olive area with colorful strokes](images/webgl-photo-editor-photo-blur-mask-textures.webp)

## Read the post

[How to Build a Photo Editor in WebGL](https://blog.petehouston.com/posts/webgl-photo-editor) explains the code step by step.

- Previous: [How to Publish a WebGL App](../56-publish-webgl-app)
- Next: [How to Build an Interactive Globe in WebGL](../58-webgl-interactive-globe)
- All posts: [Learn WebGL for Beginners](../README.md)
