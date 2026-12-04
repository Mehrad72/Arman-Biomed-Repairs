// Service area: Toronto + GTA regional municipalities.
// `en` is also the value sent to the technician (English street-address names are clearer locally).
import type { Lang } from './categories';

export interface Region {
  name: Record<Lang, string>;
  cities: { en: string; fa: string }[];
}

export const regions: Region[] = [
  {
    name: { fa: 'تورنتو', en: 'City of Toronto' },
    cities: [
      { en: 'Toronto (Downtown / Old Toronto)', fa: 'تورنتو (مرکز شهر)' },
      { en: 'North York', fa: 'نورث یورک' },
      { en: 'Scarborough', fa: 'اسکاربرو' },
      { en: 'Etobicoke', fa: 'اتوبیکو' },
      { en: 'East York', fa: 'ایست یورک' },
      { en: 'York', fa: 'یورک' },
    ],
  },
  {
    name: { fa: 'منطقه یورک', en: 'York Region' },
    cities: [
      { en: 'Vaughan', fa: 'وان' },
      { en: 'Richmond Hill', fa: 'ریچموند هیل' },
      { en: 'Markham', fa: 'مارکهام' },
      { en: 'Newmarket', fa: 'نیومارکت' },
      { en: 'Aurora', fa: 'اورورا' },
      { en: 'King', fa: 'کینگ' },
      { en: 'Whitchurch-Stouffville', fa: 'ویچرچ-استافویل' },
      { en: 'East Gwillimbury', fa: 'ایست گویلیمبری' },
      { en: 'Georgina', fa: 'جورجینا' },
    ],
  },
  {
    name: { fa: 'منطقه پیل', en: 'Peel Region' },
    cities: [
      { en: 'Mississauga', fa: 'میسیساگا' },
      { en: 'Brampton', fa: 'برامپتون' },
      { en: 'Caledon', fa: 'کلدون' },
    ],
  },
  {
    name: { fa: 'منطقه هالتون', en: 'Halton Region' },
    cities: [
      { en: 'Oakville', fa: 'اوکویل' },
      { en: 'Burlington', fa: 'برلینگتون' },
      { en: 'Milton', fa: 'میلتون' },
      { en: 'Halton Hills', fa: 'هالتون هیلز' },
    ],
  },
  {
    name: { fa: 'منطقه دورهام', en: 'Durham Region' },
    cities: [
      { en: 'Pickering', fa: 'پیکرینگ' },
      { en: 'Ajax', fa: 'ایجکس' },
      { en: 'Whitby', fa: 'ویتبی' },
      { en: 'Oshawa', fa: 'اوشاوا' },
      { en: 'Clarington', fa: 'کلارینگتون' },
      { en: 'Uxbridge', fa: 'آکسبریج' },
      { en: 'Scugog', fa: 'اسکوگاگ' },
      { en: 'Brock', fa: 'براک' },
    ],
  },
];

// Flat list of English names, used for SEO structured data
export const allCities = regions.flatMap((r) => r.cities.map((c) => c.en.replace(/ \(.*\)$/, '')));
