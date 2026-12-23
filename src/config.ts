// Site-wide settings. Edit values here, not in components.

export const site = {
  name: 'Vital Healing',
  owner: 'Dianeris Posada',
  url: 'https://vitalhealingcoaching.com',
  email: 'dianeris.posada@vitalhealingcoaching.com',
  bookingUrl: 'https://calendly.com/vitalhealingcoaching/reunion-de-20-minutos',
  credentialUrl: 'https://www.credly.com/badges/5852edb7-ab2f-4192-a83c-08340669a5a9',
  social: {
    instagram: 'https://www.instagram.com/vitalhealingcoaching/',
    facebook: 'https://www.facebook.com/VitalHealingCoaching',
    linkedin: 'https://www.linkedin.com/in/dianeris-posada',
  },
};

export const programs = {
  menopause: {
    // Hormone Reset sign-up / checkout link. Empty = the sign-up buttons open the free 20-minute call (site.bookingUrl).
    registerUrl: '',
  },
};

export const masterclass = {
  // The date comes from the CRM's public series feed: the next event of the series below.
  // Read at build time and again in the visitor's browser, so a change in the CRM shows without a rebuild.
  seriesFeed: 'https://vitalhealing.theexecutionlab.ca/api/events-series',
  seriesSlug: 'masterclass',
  // Used only when the feed can't be read at build time. ISO with offset; null shows "date coming soon".
  fallbackDate: '2026-12-17T17:00:00-07:00' as string | null,
  fallbackTimeZone: 'America/Vancouver',
  // The Execution Lab CRM's address for this series: sign-ups (/register), the offers shown after one (/offer)
  // and the free call after those (/call). Offers and call are set up on the series' page in the CRM: product,
  // discount, minutes, words. The CRM keeps the clock and takes the payment. It answers site.url only.
  // Empty = the form opens a pre-filled email to Dianeris instead, so no sign-up is lost.
  crmApi: 'https://vitalhealing.theexecutionlab.ca/api/events/masterclass',
  // SMS consent links required next to the texting opt-in (hosted by the CRM).
  smsTermsUrl: 'https://vitalhealing.theexecutionlab.ca/texting/terms',
  smsPrivacyUrl: 'https://vitalhealing.theexecutionlab.ca/texting/privacy',
};
