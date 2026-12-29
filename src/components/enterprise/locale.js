export const languages = {
  en: { path: '/', locale: 'en', name: 'English' },
  de: { path: '/de/', locale: 'de-CH', name: 'Deutsch' },
  fr: { path: '/fr/', locale: 'fr-CH', name: 'Français' },
  it: { path: '/it/', locale: 'it-CH', name: 'Italiano' },
}
export const translate = (lang) => (en, de, fr, it) => ({ en, de, fr, it })[lang]
