// Köy haritalarında elle nokta nokta yazılmayan şekiller. Hepsi [x, y] listesi verir.

// Kenarı düzgün olmayan yuvarlak kara parçası
export const ada = (x, y, rx, ry, tohum = 0, n = 10) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, k = 1 + 0.07 * Math.sin(i * 2.3 + tohum) + 0.05 * Math.sin(i * 4.1 + tohum * 1.7);
  return [Math.round(x + Math.cos(a) * rx * k), Math.round(y + Math.sin(a) * ry * k)];
});
