import { App } from './app';

const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!;
const app = new App(canvas);

// While you work: throw the old scene away when a file changes
import.meta.hot?.dispose(() => app.dispose());
import.meta.hot?.accept();
