import { useEffect, useState } from 'react'

/** Links in the middle of the header. Contact has its own button. */
export const MENU = ['home', 'about', 'services', 'projects'] as const
type SectionId = (typeof MENU)[number] | 'contact'

/** The section under the middle of the screen, used to mark the current menu link. */
export function useSection(): SectionId {
  const [here, setHere] = useState<SectionId>('home')
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setHere(e.target.id as SectionId)),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    document.querySelectorAll('main > section').forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [])
  return here
}
