export const calculateWP = (cafes: any[], criterias: any[]) => {
  // 2. Normalisasi bobot
  const totalWeight = criterias.reduce(
    (sum: number, c: any) => sum + c.weight,
    0
  );

  const result = cafes.map((cafe) => {
    let total = 1;

    criterias.forEach((criteria: any) => {
      const cafeValue = cafe.values.find(
        (v: any) => v.criteriaId === criteria.id
      );

      if (!cafeValue) return;
      
      // 2. Normalisasi bobot
      let normalizedWeight = criteria.weight / totalWeight;

      // 3. Jika COST ubah menjadi negatif
      if (criteria.type === "COST") {
        normalizedWeight *= -1;
      }

      const value = cafeValue.value === 0 ? 1 : cafeValue.value;

      // Menghitung nilai wp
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