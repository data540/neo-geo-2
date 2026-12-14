// Pasos compartidos por las escenas (no es un vídeo: el grabador solo carga scenes/<id>.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

/** Workspace de los vídeos y usuario de pruebas con rol owner en él (nada de datos personales). */
export const WS = process.env.GUIA_WORKSPACE || 'bwin';
const EMAIL = process.env.GUIA_USER_EMAIL || 'tester@gmail.com';

const env = () => {
  const out = {};
  for (const line of fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*["']?([^"'\r\n]*)["']?\s*$/);
    if (m) out[m[1]] = m[2];
  }
  return { ...out, ...process.env };
};

/**
 * Abre sesión sin pasar por el formulario: enlace mágico generado con la service role,
 * canjeado en el servidor y guardado como la cookie de @supabase/ssr. No imprime ninguna clave.
 */
export const signIn = async (h, demo) => {
  const e = env();
  const url = e.NEXT_PUBLIC_SUPABASE_URL;
  const admin = createClient(url, e.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const anon = createClient(url, e.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const { data: link, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email: EMAIL });
  if (error) throw new Error(`No se pudo crear la sesión de ${EMAIL}: ${error.message}`);
  const { data, error: e2 } = await anon.auth.verifyOtp({ type: 'magiclink', token_hash: link.properties.hashed_token });
  if (e2) throw new Error(`No se pudo canjear la sesión: ${e2.message}`);
  const name = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  const value = `base64-${Buffer.from(JSON.stringify(data.session)).toString('base64url')}`;
  const CHUNK = 3180;
  const cookies = [];
  if (value.length <= CHUNK) cookies.push({ name, value });
  else for (let i = 0; i * CHUNK < value.length; i++) cookies.push({ name: `${name}.${i}`, value: value.slice(i * CHUNK, (i + 1) * CHUNK) });
  const { hostname } = new URL(demo);
  await h.page.context().addCookies(cookies.map((c) => ({ ...c, domain: hostname, path: '/', sameSite: 'Lax' })));
  // La guía y el panel empiezan cerrados y con el ancho por defecto.
  await h.page.context().addInitScript(() => {
    if (sessionStorage.getItem('__guia-init')) return;
    sessionStorage.setItem('__guia-init', '1');
    for (const k of ['mentio_guide_drawer', 'mentio_guide_drawer_width', 'mentio_guide_drawer_video']) localStorage.removeItem(k);
  });
};

/** Abre una sección del workspace y espera a que cargue (no se graba si va en setup). */
export const open = async (h, demo, section, ws = WS) => {
  await h.page.goto(`${demo}/${ws}/${section}`, { waitUntil: 'networkidle' });
  await h.wait(800);
};

/** Enlace del menú lateral. */
export const menu = (h, name) => h.page.getByRole('navigation').getByRole('link', { name, exact: true }).first();

/** Va a una sección pulsando el menú (se ve en el vídeo). */
export const goMenu = async (h, name) => {
  await h.click(menu(h, name));
  await settle(h);
  await h.wait(500);
};

/** Espera (sin grabar) a que la página termine de cargar: red en reposo y sin esqueletos de carga. */
export const settle = (h) =>
  h.offscreen(async () => {
    await h.page.waitForLoadState('networkidle');
    await h.page
      .waitForFunction(() => !document.querySelector('main .animate-pulse'), null, { timeout: 90000 })
      .catch(() => {});
    await h.page.waitForTimeout(300);
  });

/** Texto visible (título de tarjeta, cabecera…). */
export const text = (h, t, exact = false) => h.page.getByText(t, { exact }).first();

/** Tarjeta (el primer contenedor redondeado) que contiene el texto `t`. */
export const card = (h, t, exact = true) =>
  text(h, t, exact).locator('xpath=ancestor::*[contains(@class,"rounded")][1]');

/**
 * Espera a que la URL cumpla `test` tras un clic; si en 8 s no navega (a veces pasa en Chrome headless
 * con la navegación de Next), abre `href` directamente. El resultado en pantalla es el mismo.
 */
export const ensureNav = async (h, test, href) => {
  await h.offscreen(async () => {
    const ok = await h.page
      .waitForFunction(test, null, { timeout: 8000 })
      .then(() => true, () => false);
    if (!ok) await h.page.goto(new URL(href, h.page.url()).href, { waitUntil: 'networkidle' });
  });
  await settle(h);
};
