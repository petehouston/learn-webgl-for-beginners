import {
  inverse, multiply, rotationY, scaling, transformPoint, translation
} from '/lib/mat4.js';

const matrix = multiply(translation(3, 1, 0), rotationY(0.5), scaling(2));
const there = transformPoint(matrix, [1, 2, 3]);
const back = transformPoint(inverse(matrix), there);

const round = (v) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(2);
const text = (values) => values.map(round).join('  ');
console.log('there:', text(there));
console.log('back: ', text(back));
console.log('matrix times inverse:', text(multiply(matrix, inverse(matrix))));
