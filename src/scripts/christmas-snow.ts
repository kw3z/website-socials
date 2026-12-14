export function randomizeSnowCaps(scope: ParentNode = document) {
  const targets = scope.querySelectorAll<HTMLElement>('.header .banner,.card,.presence,.bad-apple,.tree-panel,.window-titlebar,#onrepeat');
  targets.forEach((target) => {
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const width = rand(16, 32);
    target.style.setProperty('--snow-width', `${width.toFixed(0)}%`);
    target.style.setProperty('--snow-offset', `${rand(5, 95 - width).toFixed(0)}%`);
    target.style.setProperty('--snow-height', `${rand(5, 8).toFixed(0)}px`);
    target.style.setProperty('--snow-cap', `0 ${rand(28, 48).toFixed(0)}%, ${rand(20, 34).toFixed(0)}% ${rand(8, 26).toFixed(0)}%, ${rand(48, 65).toFixed(0)}% ${rand(20, 42).toFixed(0)}%, 100% ${rand(30, 50).toFixed(0)}%, 100% 100%, 0 100%`);
  });
}
