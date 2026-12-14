// GEO Research. Una función por línea «Voz» de docs/guia/04-geo-research/geo-research.md.
// Workspace Ocaso (contexto completo). No se pulsa «Generar»: no se llama a la IA ni se guarda nada.
import { goMenu, open, signIn, text } from './_comun.mjs';

const step = (h, name) => h.page.getByText(name, { exact: true }).first().locator('xpath=..');

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'company-bio', 'ocaso');
  },
  scenes: [
    // 1. El contexto
    async (h) => {
      await goMenu(h, 'GEO Research');
      await h.highlight(text(h, 'Contexto pre-rellenado'), 1800);
      for (const l of ['Nombre de la marca', 'Descripción de la marca', 'Productos y servicios principales', 'Diferenciadores de la marca']) {
        await h.move(text(h, l, true));
        await h.wait(400);
      }
    },
    // 2. Generar candidatos (sin pulsar)
    async (h) => {
      const slider = h.page.getByRole('slider').first();
      await h.click(slider);
      await h.page.keyboard.press('Home');
      await h.wait(700);
      await h.highlight(text(h, 'Número de prompts a generar', true).locator('xpath=..'), 1300);
      const gen = h.page.getByRole('button', { name: 'Generar prompts candidatos' });
      await h.move(gen);
      await h.highlight(gen, 1800);
    },
    // 3. Candidatos
    async (h) => {
      await h.page.locator('main *').first().evaluate(() => {
        for (const el of document.querySelectorAll('main *')) if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: 'smooth' });
      });
      await h.wait(900);
      await h.highlight(step(h, 'Candidatos'), 3500, 10);
    },
    // 4. Cobertura
    async (h) => {
      await h.highlight(step(h, 'Cobertura'), 3500, 10);
    },
    // 5. Priorizar
    async (h) => {
      await h.highlight(step(h, 'Priorizar'), 4000, 10);
    },
  ],
};
