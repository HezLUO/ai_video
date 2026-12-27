// Edit these values, then reload index.html.
globalThis.lesson = {
  first: 1, step: 2, count: 10,
  seconds: [4, 5, 6, 4, 5],
  plan() {
    const {first, step, count, seconds} = this;
    if (![first,step,count].every(Number.isInteger) || first<1 || step<1 ||
        count<5 || count>10 || 2*first+(count-1)*step>99)
      throw Error('Use 5–10 increasing positive integers with pair sum ≤ 99');
    if (seconds.length!==5 || seconds.some((s,i) => !Number.isInteger(s) || s<[3,4,5,3,4][i]))
      throw Error('Use whole seconds, minimum [3,4,5,3,4]');
    const terms = Array.from({length: count}, (_, i) => first + step*i);
    const rows = terms.map((left,i) => {
      const right = terms[count-1-i];
      return {left, right, sum: left+right};
    });
    const double = rows[0].sum * count;
    const cues = [
      [0, .12, .24], [.55, 1.7, 3.2],
      [0, 1, ...rows.slice(2).map((_,i) => 2.45+(i+1)/5)], [0], [0, 1.2]
    ];
    return {rows, double, total: double/2, seconds, cues};
  }
};
