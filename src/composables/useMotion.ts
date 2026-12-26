/** Small motion helpers. CSS handles most movement; numbers need a script. */
import { onUnmounted, ref, watch, type Ref } from 'vue'

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  if (/\beink/.test(document.documentElement.className)) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Follows `source`, counting up or down to each new value with an ease-out. */
export function useCountUp(source: Ref<number>, duration = 900): Ref<number> {
  const shown = ref(prefersReducedMotion() ? source.value : 0)
  let frame = 0

  function animate(target: number) {
    cancelAnimationFrame(frame)
    if (prefersReducedMotion()) {
      shown.value = target
      return
    }
    const from = shown.value
    let start: number | null = null
    const step = (now: number) => {
      start ??= now
      const t = Math.min((now - start) / duration, 1)
      shown.value = from + (target - from) * (1 - Math.pow(1 - t, 4))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  watch(source, animate, { immediate: true })
  onUnmounted(() => cancelAnimationFrame(frame))
  return shown
}

/** True once the first frame has painted, to start CSS transitions from their rest state. */
export function useArrived(): Ref<boolean> {
  const arrived = ref(prefersReducedMotion())
  if (!arrived.value) {
    requestAnimationFrame(() => requestAnimationFrame(() => (arrived.value = true)))
  }
  return arrived
}
