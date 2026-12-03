/** Homepage copy that is page-specific, taken verbatim from the approved prototype's index.html. */

export const SERVICE_CARDS = [
  {
    n: '01',
    title: 'Vehicle graphics',
    blurb: 'Vans, cars, fleet and livery',
    img: 'fleet',
    alt: 'Vehicle graphics',
  },
  {
    n: '02',
    title: 'Signs and signage',
    blurb: 'Shop signs, A-boards, site boards',
    img: 'shopfront',
    alt: 'Signs and signage',
  },
  { n: '03', title: 'Banners', blurb: 'PVC, mesh, fabric, roller', img: 'banner', alt: 'Banners' },
  {
    n: '04',
    title: 'Large format, window and wall',
    blurb: 'Windows, walls, floors, posters',
    img: 'window',
    alt: 'Large format, window and wall',
  },
  {
    n: '05',
    title: 'Stickers and labels',
    blurb: 'Custom stickers and labels',
    img: 'stickers',
    alt: 'Stickers and labels',
  },
  {
    n: '06',
    title: 'Print and stationery',
    blurb: 'Cards, flyers, brochures, menus',
    img: 'print',
    alt: 'Print and stationery',
  },
  {
    n: '07',
    title: 'Design',
    blurb: 'Logos, brand identity, artwork',
    img: 'design',
    alt: 'Design',
  },
] as const;

export const USE_CASES = [
  {
    tab: 'Trade shows and events',
    img: 'rollerbanners',
    alt: 'Roller banners at a trade show',
    heading: 'Stand out on the hall floor',
    items: ['Roller banners', 'Backdrop', 'Floor graphics', 'Table cover', 'Flyers'],
  },
  {
    tab: 'Building sites',
    img: 'hoarding',
    alt: 'Building site hoarding',
    heading: 'Be seen before the scaffolding comes down',
    items: ['Hoarding panels', 'Site boards', 'Mesh banners', 'Van signs'],
  },
  {
    tab: 'Opening a new unit',
    img: 'window',
    alt: 'Window graphics for a new unit',
    heading: 'Ready for day one',
    items: ['Window vinyl', 'Fascia sign', 'A-board', 'Menus and cards'],
  },
  {
    tab: 'Inside the workplace',
    img: 'floor',
    alt: 'Floor graphics in a workplace',
    heading: 'Guide people, show who you are',
    items: ['Floor graphics', 'Wall graphics', 'Reception logo', 'Door and glass vinyl'],
  },
] as const;

export const TOWNS = [
  'Eastbourne',
  'Hastings',
  'Lewes',
  'Bexhill-on-Sea',
  'Uckfield',
  'Crowborough',
  'Seaford',
  'Hailsham',
  'Newhaven',
  'Polegate',
  'Peacehaven',
  'Battle',
  'St Leonards-on-Sea',
  'Heathfield',
  'Pevensey',
  'Ringmer',
  'Herstmonceux',
  'Wadhurst',
  'Alfriston',
] as const;

export function townSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}
