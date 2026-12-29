// Update reported results here. Both the case studies and Developer page use them.
export const maintenancePaper = "https://digitalxplore.org/proceeding.php?pid=3386";

export const railSample = { services: 1295, movements: 41112, trainCodes: 8, months: 6 };
const count = new Intl.NumberFormat("en-IE");
export const railResult = `${count.format(railSample.services)} services and ${count.format(railSample.movements)} movement records across ${railSample.trainCodes} train codes in ${railSample.months} months.`;
export const railLimitation = "The analysis covers a subset of services and cannot establish causation.";

export const evaluations = {
  graph: { rocAuc: 0.546, baseline: 0.5, standardDeviation: 0.112 },
  maintenance: { remainingLifeR2: 0.9935, faultAccuracy: 0.934, faultF1: 0.933 },
  waste: { accuracy: 0.89 },
};

export function percent(value, decimals = 0) {
  return (value * 100).toFixed(decimals) + "%";
}

const { rocAuc, baseline, standardDeviation } = evaluations.graph;
export const graphLimitation = `The observed gain of ${(rocAuc - baseline).toFixed(3)} is smaller than the reported standard deviation. The mean alone gives limited evidence of improvement.`;

export const modelResults = {
  graph: `Mean ROC AUC of ${rocAuc.toFixed(3)} (SD ${standardDeviation.toFixed(3)}) against a ${baseline.toFixed(3)} baseline.`,
  maintenance: `Reported remaining-life R² of ${evaluations.maintenance.remainingLifeR2.toFixed(4)} and fault detection accuracy of ${percent(evaluations.maintenance.faultAccuracy, 1)} with F1 of ${percent(evaluations.maintenance.faultF1, 1)}. Published at IISTEM in April 2026.`,
  waste: `Reported classification accuracy of ${percent(evaluations.waste.accuracy)}.`,
};
