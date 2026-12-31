// Keeps the versions of an edit. Each version is a complete copy
export class History {
  constructor(state) {
    this.clear(state);
  }

  clear(state) {
    this.versions = [structuredClone(state)];
    this.index = 0;
  }

  get canUndo() {
    return this.index > 0;
  }

  get canRedo() {
    return this.index < this.versions.length - 1;
  }

  save(state) {
    if (JSON.stringify(state) === JSON.stringify(this.versions[this.index])) return;
    this.versions.length = this.index + 1;             // a new change ends the old future
    this.versions.push(structuredClone(state));
    if (this.versions.length > 100) this.versions.shift();
    this.index = this.versions.length - 1;
  }

  step(direction) {
    const next = this.index + direction;
    if (next < 0 || next >= this.versions.length) return null;
    this.index = next;
    return structuredClone(this.versions[next]);
  }
}
