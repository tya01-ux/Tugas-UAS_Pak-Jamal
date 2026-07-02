export const calculateSAW = (cafes: any[], criterias: any[]) => {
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

      total += normalized * criteria.weight;
    });

    return {
      cafeId: cafe.id,
      name: cafe.name,
      score: Number(total.toFixed(4)),
    };
  });

  return result.sort((a, b) => b.score - a.score);
};