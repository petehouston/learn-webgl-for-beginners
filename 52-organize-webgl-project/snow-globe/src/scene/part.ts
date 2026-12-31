export interface Camera {
  projection: Float32Array;
  view: Float32Array;
  eye: number[];
}

export interface Part {
  update(time: number, delta: number): void;
  draw(camera: Camera): void;
  dispose(): void;
}
