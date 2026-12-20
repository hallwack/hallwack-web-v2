// Small movements for the demos. All do nothing when motion is reduced.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

/** Fade out a copy of an element that is about to be removed. */
export function fadeAway(node: HTMLElement, host: HTMLElement) {
  if (still()) return
  const box = node.getBoundingClientRect()
  const copy = node.cloneNode(true) as HTMLElement
  copy.removeAttribute('data-id')
  // An entrance animation would start over on the copy.
  for (const el of [copy, ...copy.querySelectorAll('.pop, .flash')])
    el.classList.remove('pop', 'flash')
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: '0',
    pointerEvents: 'none',
  })
  host.append(copy)
  copy.animate(
    { opacity: [1, 0] },
    { duration: 300, easing: 'ease-out', fill: 'forwards' },
  ).onfinish = () => copy.remove()
}

/** Fade an element in. Start above 0 for content that was already there. */
export function fadeIn(node: Element, from = 0) {
  if (still()) return
  node.animate({ opacity: [from, 1] }, { duration: 400, easing: 'ease-out' })
}

/** Grow an element in, as when it is first put down. */
export function popIn(node: Element) {
  if (still()) return
  node.animate(
    { opacity: [0, 1], scale: [0.7, 1] },
    { duration: 350, easing: EASE },
  )
}

/** Slide an element to where it now is from where it was. */
export function slideFrom(node: HTMLElement, from: DOMRect) {
  if (still()) return
  const to = node.getBoundingClientRect()
  node.animate(
    { translate: [`${from.left - to.left}px ${from.top - to.top}px`, '0 0'] },
    { duration: 300, easing: EASE },
  )
}

/** Carry a card across from where it left to where it has landed. The copy is
 * fixed, so scrolling lists on the way do not clip it. */
export function flyFrom(node: HTMLElement, from: DOMRect, host: HTMLElement) {
  if (still()) return
  const to = node.getBoundingClientRect()
  const copy = node.cloneNode(true) as HTMLElement
  copy.removeAttribute('data-order')
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    margin: '0',
    listStyle: 'none',
    zIndex: '20',
    pointerEvents: 'none',
  })
  host.append(copy)
  node.style.opacity = '0'
  const flight = copy.animate(
    { translate: [`${from.left - to.left}px ${from.top - to.top}px`, '0 0'] },
    { duration: 500, easing: EASE },
  )
  flight.onfinish = flight.oncancel = () => {
    copy.remove()
    node.style.opacity = ''
  }
}

/** Light up a frame in the accent as something arrives in it. */
export function receive(node: Element, delay: number) {
  if (still()) return
  const blue = 'var(--color-blue)'
  node.animate(
    {
      borderColor: [blue, blue, 'var(--color-ink)'],
      outline: [`2px solid ${blue}`, `2px solid ${blue}`, '2px solid #0000'],
    },
    { duration: 800, delay, easing: 'ease-out' },
  )
}

/** Open or close an element's height, clipping what does not fit yet. */
export function resize(node: HTMLElement, from: number, to: number) {
  if (still()) return
  return node.animate(
    { height: [`${from}px`, `${to}px`], overflow: ['clip', 'clip'] },
    { duration: 350, easing: EASE, fill: 'forwards' },
  )
}
