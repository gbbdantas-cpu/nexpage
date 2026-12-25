import type { ReactNode } from 'react'

// Thin lines, square ends. "a" and "b" are the parts that move a little when a service card is under the pointer.
const service = {
  design: <><path d="M5.500 3.500h21v25h-21z" /><path className="a" d="M5.500 11.500h21" /><path className="b" d="M14.500 11.500v17" /></>,
  development: <><path className="a" d="M10.500 8.500 3 16l7.500 7.500" /><path className="b" d="M21.500 8.500 29 16l-7.500 7.500" /><path d="M18.500 5.500l-5 21" /></>,
  ecommerce: <><path d="M6 11.500h20l1.500 17h-23z" /><path className="a" d="M11.500 15.500V8a4.500 4.500 0 0 1 9 0v7.500" /></>,
  hosting: <><path d="M3.500 5.500h25v9h-25zM3.500 17.500h25v9h-25z" /><path className="a" d="M7.500 10h5" /><path className="b" d="M7.500 22h5" /><path d="M23.500 10h1.500M23.500 22h1.500" /></>,
}
const small = {
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.500v5.500M12 15.500v1.500" /></>,
  mail: <path d="M3.500 6h17v12.500h-17zM3.500 6.500 12 13l8.500-6.500" />,
  down: <path d="m6 9.500 6 6 6-6" />,
  out: <path d="M7 17 17 7M8.500 7H17v8.500" />,
}
const draw = (box: number, size: number, width: number, name: string, shape: ReactNode) => (
  <svg className={`icon ${name}`} viewBox={`0 0 ${box} ${box}`} width={size} height={size} fill="none" stroke="currentColor" strokeWidth={width} aria-hidden="true">{shape}</svg>
)
export type IconName = keyof typeof small
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => draw(24, size, 1.6, name, small[name])
export const ServiceIcon = ({ name }: { name: keyof typeof service }) => draw(32, 32, 1.25, name, service[name])
