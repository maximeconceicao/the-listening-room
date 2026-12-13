/**
 * Lights the step that sounds among the `.step[data-step]` elements of `container`: the cells of
 * a drum sheet (DrumSheet.astro). `undefined` turns it off.
 */
export function stepLight(container: Element): (step: number | undefined) => void {
  const columns = new Map<number, Element[]>();
  for (const cell of container.querySelectorAll<HTMLElement>('.step[data-step]')) {
    const step = Number(cell.dataset.step);
    columns.set(step, [...(columns.get(step) ?? []), cell]);
  }

  let lit: Element[] = [];
  return (step) => {
    for (const cell of lit) cell.classList.remove('is-current');
    lit = step === undefined ? [] : (columns.get(step) ?? []);
    for (const cell of lit) cell.classList.add('is-current');
  };
}
