import type { CityOption, RegionOption } from '../types';

export const NEWS_REGIONS: RegionOption[] = [
  { id: 'avrupa', label: 'Avrupa', group: 'genel' },
  { id: 'dunya', label: 'Dünya', group: 'genel' },
  { id: 'turkiye', label: 'Türkiye', group: 'avrupa' },
  { id: 'almanya', label: 'Almanya', group: 'avrupa' },
  { id: 'fransa', label: 'Fransa', group: 'avrupa' },
  { id: 'ingiltere', label: 'İngiltere', group: 'avrupa' },
  { id: 'hollanda', label: 'Hollanda', group: 'avrupa' },
  { id: 'avusturya', label: 'Avusturya', group: 'avrupa' },
  { id: 'belcika', label: 'Belçika', group: 'avrupa' },
  { id: 'isvicre', label: 'İsviçre', group: 'avrupa' },
  { id: 'italya', label: 'İtalya', group: 'avrupa' },
  { id: 'ispanya', label: 'İspanya', group: 'avrupa' },
  { id: 'abd', label: 'ABD', group: 'dunya' },
];

export const PRAYER_CITIES: CityOption[] = [
  { id: 'istanbul', label: 'İstanbul', apiCity: 'Istanbul', apiCountry: 'Turkey', countryTr: 'Türkiye' },
  { id: 'ankara', label: 'Ankara', apiCity: 'Ankara', apiCountry: 'Turkey', countryTr: 'Türkiye' },
  { id: 'izmir', label: 'İzmir', apiCity: 'Izmir', apiCountry: 'Turkey', countryTr: 'Türkiye' },
  { id: 'bursa', label: 'Bursa', apiCity: 'Bursa', apiCountry: 'Turkey', countryTr: 'Türkiye' },
  { id: 'berlin', label: 'Berlin', apiCity: 'Berlin', apiCountry: 'Germany', countryTr: 'Almanya' },
  { id: 'munih', label: 'Münih', apiCity: 'Munich', apiCountry: 'Germany', countryTr: 'Almanya' },
  { id: 'koln', label: 'Köln', apiCity: 'Cologne', apiCountry: 'Germany', countryTr: 'Almanya' },
  { id: 'frankfurt', label: 'Frankfurt', apiCity: 'Frankfurt', apiCountry: 'Germany', countryTr: 'Almanya' },
  { id: 'hamburg', label: 'Hamburg', apiCity: 'Hamburg', apiCountry: 'Germany', countryTr: 'Almanya' },
  { id: 'paris', label: 'Paris', apiCity: 'Paris', apiCountry: 'France', countryTr: 'Fransa' },
  { id: 'lyon', label: 'Lyon', apiCity: 'Lyon', apiCountry: 'France', countryTr: 'Fransa' },
  { id: 'londra', label: 'Londra', apiCity: 'London', apiCountry: 'United Kingdom', countryTr: 'İngiltere' },
  { id: 'amsterdam', label: 'Amsterdam', apiCity: 'Amsterdam', apiCountry: 'Netherlands', countryTr: 'Hollanda' },
  { id: 'rotterdam', label: 'Rotterdam', apiCity: 'Rotterdam', apiCountry: 'Netherlands', countryTr: 'Hollanda' },
  { id: 'viyana', label: 'Viyana', apiCity: 'Vienna', apiCountry: 'Austria', countryTr: 'Avusturya' },
  { id: 'bruksel', label: 'Brüksel', apiCity: 'Brussels', apiCountry: 'Belgium', countryTr: 'Belçika' },
  { id: 'zurih', label: 'Zürih', apiCity: 'Zurich', apiCountry: 'Switzerland', countryTr: 'İsviçre' },
  { id: 'roma', label: 'Roma', apiCity: 'Rome', apiCountry: 'Italy', countryTr: 'İtalya' },
  { id: 'madrid', label: 'Madrid', apiCity: 'Madrid', apiCountry: 'Spain', countryTr: 'İspanya' },
];
