// #14 / #26. Paired timestamps in seconds, indexed by scene boundary.
// Equal start/end times skip the slow replay in the approved cut.
const squareCut = (() => {
  const source = [0, 4, 9, 14, 19, 23, 27, 31, 33, 35];
  const cut = [0, 4, 4, 9, 13, 16, 20, 24, 26, 28];
  const duration = cut.at(-1);
  function sceneTime(seconds) {
    const i = cut.findLastIndex(t => seconds >= t);
    if (seconds >= duration) return source.at(-1);
    const progress = (seconds - cut[i]) / (cut[i+1] - cut[i]);
    return source[i] + progress * (source[i+1] - source[i]);
  }
  return {
    version: 'B', duration, sceneTime,
    decision: 'https://github.com/HezLUO/ai_video/issues/26#issuecomment-8181828020',
    cues: {hole: 1.7, trace: cut[3], aligned: cut[3] + (cut[4] - cut[3]) * (18.5 - source[3]) / (source[4] - source[3]),
           proof: cut[5], result: cut[6], loop: cut[7]}
  };
})();
if (typeof module !== 'undefined') module.exports = squareCut;
