/** Public site identity, shared by metadata builders, JSON-LD templates and admin previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://aqentiss.com').replace(/\/$/, '');

export const SITE_NAME = 'Aqentiss';

/** Host shown in search / social previews (no protocol). */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');
