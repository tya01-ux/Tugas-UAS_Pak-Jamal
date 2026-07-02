export const calculateWP = (
  cafes: any[],
  criterias: any[],
  weights: { criteriaId: number; weight: number }[]
) => {
  const weightMap = new Map(weights.map((w) => [w.criteriaId, w.weight]));

  // Total bobot user dipakai buat normalisasi (Σ bobot user, bukan Σ criteria.weight)
  const totalWeight = criterias.reduce(
    (sum: number, c: any) => sum + (weightMap.get(c.id) ?? 0),
    0
  );

  const result = cafes.map((cafe) => {
    let total = 1;

    criterias.forEach((criteria: any) => {
      const cafeValue = cafe.values.find(
        (v: any) => v.criteriaId === criteria.id
      );

      if (!cafeValue) return;

      const rawWeight = weightMap.get(criteria.id) ?? 0;
      let normalizedWeight = totalWeight === 0 ? 0 : rawWeight / totalWeight;

      if (criteria.type === "COST") {
        normalizedWeight *= -1;
      }

      const value = cafeValue.value === 0 ? 1 : cafeValue.value;

      total *= Math.pow(value, normalizedWeight);
    });

    return {
      cafeId: cafe.id,
      name: cafe.name,
      score: Number(total.toFixed(4)),
    };
  });

  return result.sort((a, b) => b.score - a.score);
};