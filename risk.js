// Example review policy. A score guides discussion and cannot grant approval.
function rating(impact, likelihood) {
  if (![impact, likelihood].every(n => Number.isInteger(n) && n >= 1 && n <= 5)) {
    throw new RangeError('Ratings must be integers between 1 and 5');
  }
  const score = impact * likelihood;
  return {score, band: score <= 4 ? 0 : score <= 9 ? 1 : score <= 16 ? 2 : 3};
}
function recommend(answers) {
  if (!Array.isArray(answers) || answers.length !== 4) throw new RangeError('Four ratings required');
  rating(answers[0], answers[1]);
  rating(answers[2], answers[3]);
  return {impact:Math.max(answers[0], answers[1]), likelihood:Math.max(answers[2], answers[3])};
}
function assess(change) {
  const {impact, likelihood, emergency, standard, tested, rollback, verified, notified} = change;
  const {score, band} = rating(impact, likelihood);
  const residual = change.afterImpact && change.afterLikelihood && change.controls?.trim()
    ? rating(change.afterImpact, change.afterLikelihood) : null;
  const type = emergency ? 2 : standard && band === 0 && (!residual || residual.band === 0) ? 0 : 1;
  const gaps = [];
  if (!tested) gaps.push('test');
  if (!rollback.trim()) gaps.push('plan');
  if (!verified || !rollback.trim()) gaps.push('verify');
  if (!notified) gaps.push('notify');
  return {score, band, type, gaps, residual};
}
if (typeof module !== 'undefined') module.exports = Object.assign(assess, {rating, recommend});
