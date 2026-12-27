export const lesson = {
  first: 1, step: 2, count: 10,
  seconds: [4, 5, 7, 5, 5],

  plan() {
    const {first, step, count, seconds} = this;
    const last = first + (count - 1) * step;
    if (![first, step, count].every(Number.isInteger) || first < 1 ||
        step < 1 || count < 5 || count > 10 || first + last > 99)
      throw Error('Use 5–10 increasing positive integers with pair sum ≤ 99');
    const minimum = [4, 5, 6, 4, 5];
    if (seconds.length !== minimum.length || minimum.some((min, i) =>
      !Number.isInteger(seconds[i]) || seconds[i] < min))
      throw Error('Minimum whole seconds per scene: ' + minimum.join(', '));

    const rows = Array.from({length: count}, (_, i) => {
      const left = first + i * step;
      const right = last - i * step;
      return {left, right, sum: left + right};
    });
    const double = count * (first + last);
    return {rows, double, total: double / 2, last};
  },
};
