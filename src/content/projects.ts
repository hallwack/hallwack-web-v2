export interface Note {
  title: string
  client: string
  period: string
  aside?: string
  body: string
  stack: string
  link?: { href: string; label: string }
  /** Ink drawing, as SVG path data on a 140x100 canvas. */
  paths: Array<string>
  /** False where the projects page gives the note without its drawing. */
  drawingOnProjects?: boolean
}

export const notes: Array<Note> = [
  {
    title: 'Non-Grade Management',
    client: 'PT. JFE Shoji Steel Indonesia',
    period: 'Aug 2024 – Feb 2026',
    aside: 'This replaced inspecting plates by hand.',
    body: 'I built an interactive canvas mapped to a Cartesian grid, used to mark and track abnormal steel plates. Background jobs keep steel inventory counts synced with an external database.',
    stack: 'PHP, Laravel, JavaScript, React',
    paths: [
      'M10 18c40-2 82 1 119-1l1 66c-40 2-80-1-120 1z',
      'M50 17l1 67',
      'M90 18l-1 66',
      'M10 51c40 1 80-2 120 0',
      'M19 37c2-10 9-9 14-2s9 8 15-2',
      'M99 68l11-12 M110 68l-12-11',
    ],
    drawingOnProjects: false,
  },
  {
    title: 'Warehouse Management System',
    client: 'PT. Daisho Precision',
    period: 'Nov 2023 – Aug 2025',
    aside: 'Mine for nearly two years.',
    body: 'I owned this end to end: location, item and stock tracking, with role-based access for warehouse staff and admins. I kept extending it as requirements changed.',
    stack: 'PHP, Laravel, JavaScript, React',
    paths: [
      'M12 6l1 88',
      'M126 5l-1 90',
      'M8 34l123-2',
      'M9 63l121 1',
      'M8 92l124-1',
      'M22 33V14l25 1-1 18',
      'M53 33V19l18-1 1 14',
      'M92 32V11l22 1v20',
      'M30 63l1-20 30 1-1 19',
      'M82 63V47l17-1 1 17',
      'M103 63l1-21 16 1v20',
      'M20 91V73l22-1 1 19',
      'M66 91l1-22 28 1-2 21',
    ],
  },
  {
    title: 'Hairnerds Membership',
    client: 'PT. Hairnerds Indonesia',
    period: 'Jul 2025 – Feb 2026',
    aside: 'Cards read on desktop and on phones.',
    body: 'I built the membership, promo and admin system from scratch, wrote a custom middleware that reads physical NFC membership cards, and integrated Midtrans and Xendit payments.',
    stack: 'PHP, Laravel, TypeScript, React',
    link: {
      href: 'https://github.com/hallwack/nfc-sandbox',
      label: 'Middleware source on GitHub',
    },
    paths: [
      'M14 28c0-5 3-8 8-8l66-1c5 0 8 3 8 8l1 46c0 5-3 8-8 8l-67 1c-5 0-8-3-8-8z',
      'M25 36l17-1v13l-17 1z',
      'M26 63l38-1',
      'M26 71l24-1',
      'M106 40c5 7 5 16 0 23',
      'M115 32c10 12 10 28 0 40',
      'M124 24c15 17 15 40 0 57',
    ],
    drawingOnProjects: true,
  },
  {
    title: 'Rooftop Point-of-Sales',
    client: 'PT. Diatas Makmur Jaya',
    period: 'Jul 2025 – Jan 2026',
    body: 'Orders stay in step across cashier, kitchen, bar and waiter stations using Supabase Realtime. I also built the transaction, shift and settlement modules for daily operations.',
    stack: 'TypeScript, React, Supabase',
    paths: [
      'M4 14c40 4 90 3 133-2',
      'M14 15l1 62 7-5 7 6 7-6 6 5-1-61',
      'M20 29l16 1',
      'M20 39l12 0',
      'M20 49l15 1',
      'M56 16l-1 72 7-5 7 6 8-6 6 5 1-72',
      'M62 31l16 0',
      'M62 41l17 1',
      'M62 51l10 0',
      'M62 61l14 0',
      'M100 15l1 52 6-5 7 6 7-6 6 5-1-53',
      'M106 28l15 1',
      'M106 39l11 0',
    ],
  },
  {
    title: 'Hairnerds Studio Rebuild',
    client: 'PT. Hairnerds Indonesia',
    period: 'Feb 2025 – Dec 2025',
    body: 'I built a calendar component for barber scheduling, rebuilt the backend for booking, barber and admin management, and updated legacy APIs for the new business rules.',
    stack: 'PHP, Laravel, TypeScript, React',
    paths: [
      'M20 18c34-2 68 1 100-1l1 74c-34 1-68-1-101 1z',
      'M20 36l100-1',
      'M45 9l1 17',
      'M95 9v17',
      'M45 36l-1 56',
      'M70 36l1 56',
      'M95 35v57',
      'M20 54l100 1',
      'M21 73l99-1',
      'M50 41h16v8H50z',
      'M75 60h16v8H75z',
    ],
    drawingOnProjects: false,
  },
]

export const ledger = [
  {
    title: 'Hairnerds Academy Rebuild',
    years: '2025–26',
    body: 'Courses and bootcamps, with Midtrans and Xendit payments.',
    client: 'PT. Hairnerds Indonesia',
    stack: 'PHP, Laravel, TypeScript, React',
  },
  {
    title: 'Rooftop Warehouse Management',
    years: '2023–24',
    body: 'Stock tracking with QR code scanning.',
    client: 'PT. Diatas Makmur Jaya',
    stack: 'PHP, Laravel, JavaScript, React',
  },
  {
    title: 'Toyotomo File Management',
    years: '2023–24',
    body: 'Files and roles; Excel import replaced manual data entry.',
    client: 'PT. Toyotomo Indonesia',
    stack: 'PHP, Laravel, JavaScript, React',
  },
  {
    title: 'Booking Car Management',
    years: '2023',
    body: 'Vehicle booking, fleet and user management.',
    client: 'PT. Easyrent Bali',
    stack: 'PHP, Laravel, JavaScript, React',
  },
  {
    title: 'Hairnerds Academy',
    years: '2022–23',
    body: 'Courses, students and transactions.',
    client: 'PT. Hairnerds Indonesia',
    stack: 'PHP, Laravel, JavaScript, React',
  },
  {
    title: 'Hellowork Education',
    years: '2022–23',
    body: 'Online course platform from the ground up, English and Japanese.',
    client: 'PT. Kerja Keren Indonesia',
    stack: 'PHP, Laravel, JavaScript, React, Tailwind CSS',
  },
  {
    title: 'Mahajob',
    years: '2023',
    body: 'Job vacancy platform in English, Japanese and Indonesian.',
    client: 'PT. MF Indonesia',
    stack: 'JavaScript, React, Express, Bootstrap',
  },
  {
    title: 'Tanoseal Commerce',
    years: '2022–23',
    body: 'Storefront and admin, English and Japanese.',
    client: 'PT. Aun Wahana Jaya',
    stack: 'JavaScript, Next.js, React, Express, Bootstrap',
  },
  {
    title: 'Hairnerds Booking Rebuild',
    years: '2022',
    body: 'Front end of the booking platform.',
    client: 'PT. Hairnerds Indonesia',
    stack: 'PHP, Laravel, Bootstrap',
  },
]
