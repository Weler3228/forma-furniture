const paths = {
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  menu: 'M3 7h18M3 12h18M3 17h18',
  close: 'M5 5l14 14M19 5 5 19',
  back: 'M21 12H4m7-7-7 7 7 7',
  heart: 'M12 21 3.8 13C-2 7 5.8-1 12 6.4 18.2-1 26 7 20.2 13Z',
  bag: 'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
}

export default function Icon({ name = 'arrow' }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
