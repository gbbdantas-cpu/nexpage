/** One icon set: 24-unit grid, 1.5 stroke, square corners. */
const paths = {
  code: 'M8 6 2.500 12 8 18M16 6l5.500 6-5.500 6',
  layers: 'M3.500 3.500h11v11h-11zM9.500 9.500h11v11h-11z',
  bag: 'M4.500 8h15v12.500h-15zM8.500 8V3.500h7V8',
  page: 'M5.500 3.500h13v17h-13zM9 8h6M9 12h6',
  server: 'M3.500 4.500h17v6h-17zM3.500 13.500h17v6h-17zM7 7.500h2.500M7 16.500h2.500',
  add: 'M3.500 3.500h7v7h-7zM13.500 3.500h7v7h-7zM3.500 13.500h7v7h-7zM17 13.500v7M13.500 17h7',
  arrow: 'M3.500 12H20M13.500 5.500 20 12l-6.500 6.500',
  external: 'M6 18 18 6M8 6h10v10',
  down: 'm6 9 6 6 6-6',
  menu: 'M3 8.500h18M3 15.500h18',
  close: 'm5 5 14 14M19 5 5 19',
  mail: 'M3.500 5.500h17v13h-17zM3.500 6l8.500 7 8.500-7',
  check: 'm4.500 12.500 5 5L20 7',
  alert: 'M12 3.500 21.500 20h-19zM12 10v4.500M12 16.500v1',
}
export type IconName = keyof typeof paths

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false">
    <path d={paths[name]} />
  </svg>
)
