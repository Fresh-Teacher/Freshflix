import { describe, expect, it } from 'vitest';
import { mediaRequestUrl, WHATSAPP_CONTACT_NUMBER } from '@/lib/config';

describe('Missing media requests', () => {
  it('uses the provided WhatsApp contact by default', () => {
    expect(WHATSAPP_CONTACT_NUMBER).toBe('+256786812837');
    expect(new URL(mediaRequestUrl('movie', 'Sample Film')).pathname).toBe('/256786812837');
  });
  it('preserves the selected movie title in the message', () => {
    const url = new URL(mediaRequestUrl('movie', 'A & B: Part 2'));
    expect(url.searchParams.get('text')).toBe('Hello, the movie called A & B: Part 2 is missing on Freshflix. Please add it.');
  });
  it('preserves the selected trailer title in the message', () => {
    const url = new URL(mediaRequestUrl('trailer', 'Dr. Dolittle 2'));
    expect(url.searchParams.get('text')).toBe('Hello, the trailer called Dr. Dolittle 2 is missing on Freshflix. Please add it.');
  });
  it('supports a configurable contact number', () => {
    expect(new URL(mediaRequestUrl('movie', 'Title', '+256 700 123 456')).pathname).toBe('/256700123456');
  });
});