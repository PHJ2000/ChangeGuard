// Sample policy for discussion. Adjust thresholds and controls to match local policy.
function assess(change) {
  const {impact, likelihood, emergency, standard, tested, rollback, verified, notified} = change;
  if (![impact, likelihood].every(n => Number.isInteger(n) && n >= 1 && n <= 5)) {
    throw new RangeError('Ratings must be integers between 1 and 5');
  }
  const score = impact * likelihood;
  const band = score <= 4 ? 0 : score <= 9 ? 1 : score <= 16 ? 2 : 3;
  const type = emergency ? 2 : standard && band === 0 ? 0 : 1;
  const gaps = [];
  if (!tested) gaps.push('test');
  if (!rollback.trim()) gaps.push('plan');
  if (!verified || !rollback.trim()) gaps.push('verify');
  if (!notified) gaps.push('notify');
  return {score, band, type, gaps};
}
if (typeof module !== 'undefined') module.exports = assess;
