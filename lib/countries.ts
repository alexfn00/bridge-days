export interface CountryMeta {
  code: string
  name: string
  nameLocal: string
  weekend: number[]
}

export const COUNTRIES: CountryMeta[] = [
  { code: 'cn', name: 'China', nameLocal: '中国', weekend: [0, 6] },
  { code: 'us', name: 'United States', nameLocal: 'United States', weekend: [0, 6] },
  { code: 'de', name: 'Germany', nameLocal: 'Deutschland', weekend: [0, 6] },
  { code: 'jp', name: 'Japan', nameLocal: '日本', weekend: [0, 6] },
  { code: 'gb', name: 'United Kingdom', nameLocal: 'United Kingdom', weekend: [0, 6] },
]

export function getCountry(code: string): CountryMeta | undefined {
  return COUNTRIES.find((c) => c.code === code)
}
