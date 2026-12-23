/**
 * Puts a fresh drawing of a sheet where the old one was. It does not slide up again, and when it
 * shows the same view (`same`) it stays scrolled where it was with the focus on the same button.
 */
export function swapSheet(old: HTMLElement | null, next: HTMLElement, same: boolean): void {
  if (!old) return;
  next.classList.add('pow-still');
  const top = old.querySelector('.pow-part-sheet-body')?.scrollTop ?? 0;
  const at = old.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset.key
    : undefined;
  old.replaceWith(next);
  if (!same) return;
  const body = next.querySelector('.pow-part-sheet-body');
  if (body) body.scrollTop = top;
  if (at)
    next
      .querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`)
      ?.focus({ preventScroll: true });
}
