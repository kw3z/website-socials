export function randomizeSnowCaps(scope: ParentNode = document) {
  const targets = scope.querySelectorAll<HTMLElement>('.header .banner,.card,.presence,.bad-apple,.tree-panel,.window-titlebar');
  targets.forEach((target) => {
    const points: string[] = [];
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const compact = target.matches('.window-titlebar');
    const tall = target.matches('.bad-apple,.tree-panel');
    target.style.setProperty('--snow-height', `${rand(compact ? 8 : tall ? 16 : 12, compact ? 12 : tall ? 25 : 21).toFixed(0)}px`);
    target.style.setProperty('--snow-inset', `${rand(compact ? 7 : 9, compact ? 12 : 20).toFixed(0)}px`);
    for (let x = 0; x <= 100; x += 8) points.push(`${x}% ${rand(4, 22).toFixed(1)}%`);
    for (let x = 100; x >= 0; x -= 6) {
      const base = rand(56, 68);
      points.push(`${x}% ${base.toFixed(1)}%`);
      if (Math.random() < 0.17) {
        points.push(`${x}% ${rand(78, 100).toFixed(1)}%`);
        points.push(`${Math.max(0, x - rand(1.5, 3.5)).toFixed(1)}% ${rand(62, 74).toFixed(1)}%`);
      }
    }
    target.style.setProperty('--snow-cap', points.join(','));
  });
}
