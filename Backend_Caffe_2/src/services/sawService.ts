export const calculateSAW = (
  cafes: any[],
  criterias: any[],
  weights: { criteriaId: number; weight: number }[]
) => {
  const weightMap = new Map(weights.map((w) => [w.criteriaId, w.weight]));

  const result = cafes.map((cafe) => {
    let total = 0;

    criterias.forEach((criteria: any) => {
      const cafeValue = cafe.values.find(
        (v: any) => v.criteriaId === criteria.id
      );

      if (!cafeValue) return;

      const allValues = cafes
        .map((c) =>
          c.values.find((v: any) => v.criteriaId === criteria.id)?.value
        )
        .filter((value: any) => value !== undefined);

      const max = Math.max(...allValues);
      const min = Math.min(...allValues);

      let normalized = 0;

      if (criteria.type === "BENEFIT") {
        normalized = max === 0 ? 0 : cafeValue.value / max;
      } else {
        normalized = cafeValue.value === 0 ? 0 : min / cafeValue.value;
      }

      // Bobot diambil dari preferensi user (UserCriteriaWeight), bukan
      // Criteria.weight admin. Kalau user gak punya entry untuk kriteria
      // ini, dianggap 0 (gak ngaruh ke skor).
      const userWeight = weightMap.get(criteria.id) ?? 0;

      total += normalized * userWeight;
    });

    return {
      cafeId: cafe.id,
      name: cafe.name,
      score: Number(total.toFixed(4)),
    };
  });

  return result.sort((a, b) => b.score - a.score);
};