import { multiply, scaling, translation } from './mat4.js';
import { fromAxis, toMatrix } from './quat.js';

export class Node {
  position = [0, 0, 0];
  rotation = [0, 0, 0, 1];
  scale = [1, 1, 1];
  children = [];
  parent = null;
  world = translation(0, 0, 0);

  constructor(options = {}) {
    Object.assign(this, options);
  }

  add(...nodes) {
    for (const node of nodes) {
      node.parent?.remove(node);
      node.parent = this;
      this.children.push(node);
    }
    return this;
  }

  remove(node) {
    this.children = this.children.filter((child) => child !== node);
    node.parent = null;
  }

  turn(axis, angle) {
    this.rotation = fromAxis(axis, angle);
    return this;
  }

  // Calculate the world matrices of this node and everything below it
  update(parentWorld) {
    const local = multiply(
      translation(...this.position), toMatrix(this.rotation), scaling(...this.scale)
    );
    this.world = parentWorld ? multiply(parentWorld, local) : local;
    for (const child of this.children) child.update(this.world);
  }

  // Call a function for this node and everything below it
  each(callback) {
    callback(this);
    for (const child of this.children) child.each(callback);
  }
}
