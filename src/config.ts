/**
 * Site configuration.
 *
 * Where the contact form sends briefs. `/contact.php` (in `public/`) runs on Hostinger
 * and emails each brief to Ismail. It only works on the live site: the local preview
 * (`npm run dev`) cannot run PHP, so the form shows an error banner there.
 * Set to '' to switch the form off (it then offers email / WhatsApp instead).
 */
export const FORM_ENDPOINT = '/contact.php';
