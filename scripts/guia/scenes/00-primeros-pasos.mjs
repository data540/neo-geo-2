// Primeros pasos. Una función por línea «Voz» de docs/guia/00-inicio/primeros-pasos.md.
import { WS, ensureNav, menu, settle, signIn } from './_comun.mjs';

let DEMO;
export default {
  async setup(h, demo) {
    DEMO = demo;
    await h.page.goto(`${demo}/login`, { waitUntil: 'networkidle' });
    await h.wait(600);
  },
  scenes: [
    // 1. Inicia sesión (correo de ejemplo; la sesión real se abre por detrás)
    async (h) => {
      await h.type(h.page.getByLabel('Email'), 'tu.nombre@empresa.com', 40);
      await h.type(h.page.getByLabel('Contraseña'), 'contraseña', 40);
      const enter = h.page.getByRole('button', { name: 'Iniciar sesión' });
      await h.move(enter);
      await h.highlight(enter, 900);
      await h.offscreen(async () => {
        await signIn(h, DEMO);
        await h.page.goto(`${DEMO}/${WS}/dashboard`, { waitUntil: 'networkidle' });
      });
      await settle(h);
      await h.wait(600);
    },
    // 2. Elige el workspace
    async (h) => {
      const sw = h.page.locator('aside button').filter({ hasText: 'Bwin' }).first();
      await h.highlight(sw, 1500);
      await h.click(sw);
      await h.wait(1600);
      await h.page.keyboard.press('Escape');
      await h.wait(400);
    },
    // 3. Conoce el menú
    async (h) => {
      for (const name of ['Company Bio', 'Dashboard', 'Prompts', 'GEO Research', 'Recomendaciones', 'Sources', 'Competitors', 'Analytics', 'Team']) {
        await h.highlight(menu(h, name), 650);
      }
    },
    // 4. Filtra por motor de IA
    async (h) => {
      const llm = h.page.getByRole('combobox').filter({ hasText: 'All LLMs' }).first();
      await h.click(llm);
      await h.click(h.page.getByRole('option', { name: 'ChatGPT' }));
      await ensureNav(h, () => location.search.includes('llm=chatgpt'), `/${WS}/dashboard?llm=chatgpt`);
      await h.wait(1200);
      await h.click(h.page.getByRole('combobox').filter({ hasText: 'ChatGPT' }).first());
      await h.click(h.page.getByRole('option', { name: 'All LLMs' }));
      await ensureNav(h, () => !location.search.includes('llm='), `/${WS}/dashboard`);
      await h.page.getByRole('combobox').filter({ hasText: 'All LLMs' }).first().waitFor();
      await h.wait(600);
    },
    // 5. El botón «?»
    async (h) => {
      await h.click(h.page.getByRole('button', { name: 'Ver la guía de esta sección' }));
      await h.wait(2500);
      await h.click(h.page.getByRole('button', { name: 'Cerrar la guía' }));
    },
  ],
};
