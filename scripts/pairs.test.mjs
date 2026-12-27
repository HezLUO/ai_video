import test from 'node:test';
import assert from 'node:assert/strict';
import '../examples/pairs/lesson.js';
import { lesson as remotion } from '../examples/remotion/lesson.mjs';

for (const [name, lesson] of [['HTML', globalThis.lesson], ['Remotion', remotion]]) {
  test(name + ' the editable lesson pairs each term with its mirror and counts the sum once', () => {
    const { rows, total } = { ...lesson, first: 1, step: 2, count: 10 }.plan();
    const terms = [1,3,5,7,9,11,13,15,17,19];
    assert.deepEqual(rows.map(r => r.left), terms);
    assert.deepEqual(rows.map(r => r.right), terms.toReversed());
    for (const {left,right,sum} of rows) {
      assert.equal(left + right, 20);
      assert.equal(sum, 20);
    }
    assert.equal(total, terms.reduce((a,b) => a+b));
  });

  test(name + ' template rejects values outside the card layout and timing budget', () => {
    for (const change of [{count:11}, {step:25}, {seconds:[4,1,6,4,5]}])
      assert.throws(() => ({...lesson,...change}).plan());
  });
}
