export const WHATSAPP_CONTACT_NUMBER =
  import.meta.env['VITE_WHATSAPP_NUMBER']?.trim() || '+256786812837';

export function mediaRequestUrl(kind: 'movie' | 'trailer', title: string, number = WHATSAPP_CONTACT_NUMBER) {
  const text = `Hello, the ${kind} called ${title} is missing on Freshflix. Please add it.`;
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}