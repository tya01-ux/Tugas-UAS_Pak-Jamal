export const calculateTOPSIS = (
  cafes: any[],
  criterias: any[],
  weights: { criteriaId: number; weight: number }[]
) => {
  const weightMap = new Map(weights.map((w) => [w.criteriaId, w.weight]));

  const normalized = cafes.map((cafe) => {
    const values = criterias.map((criteria: any) => {
      const all = cafes.map((c) => {
        const val = c.values.find(
          (v: any) => v.criteriaId === criteria.id
        );
        return Math.pow(val?.value || 0, 2);
      });

      const divisor = Math.sqrt(
        all.reduce((a: number, b: number) => a + b, 0)
      );

      const cafeValue = cafe.values.find(
        (v: any) => v.criteriaId === criteria.id
      );

      const normalizedValue =
        divisor === 0 ? 0 : (cafeValue?.value || 0) / divisor;

      const userWeight = weightMap.get(criteria.id) ?? 0;

      return normalizedValue * userWeight;
    });

    return { cafe, values };
  });

  const idealPositive = criterias.map((criteria: any, i: number) => {
    const column = normalized.map((n) => n.values[i] || 0);
    return criteria.type === "BENEFIT"
      ? Math.max(...column)
      : Math.min(...column);
  });

  const idealNegative = criterias.map((criteria: any, i: number) => {
    const column = normalized.map((n) => n.values[i] || 0);
    return criteria.type === "BENEFIT"
      ? Math.min(...column)
      : Math.max(...column);
  });

  const result = normalized.map((item) => {
    const dPlus = Math.sqrt(
      item.values.reduce(
        (sum: number, val: number, i: number) =>
          sum + Math.pow(val - (idealPositive[i] ?? 0), 2),
        0
      )
    );

    const dMinus = Math.sqrt(
      item.values.reduce(
        (sum: number, val: number, i: number) =>
          sum + Math.pow(val - (idealNegative[i] ?? 0), 2),
        0
      )
    );

    const score = dPlus + dMinus === 0 ? 0 : dMinus / (dPlus + dMinus);

    return {
      cafeId: item.cafe.id,
      name: item.cafe.name,
      score: Number(score.toFixed(4)),
    };
  });

  return result.sort((a, b) => b.score - a.score);
};