// GEO Research. Una función por línea «Voz» de docs/guia/04-geo-research/geo-research.md.
// Genera candidatos de verdad (OpenRouter) pero no activa ninguno.
import { goMenu, open, signIn, text } from './_comun.mjs';

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'dashboard');
  },
  scenes: [
    // 1. El contexto
    async (h) => {
      await goMenu(h, 'GEO Research');
      await h.highlight(text(h, 'Contexto pre-rellenado'), 1800);
      for (const l of ['Nombre de la marca', 'Descripción de la marca', 'Productos y servicios principales']) await h.move(text(h, l, true));
      await h.wait(500);
    },
    // 2. Generar candidatos
    async (h) => {
      // Deslizador «Número de prompts a generar» al mínimo (15).
      const slider = h.page.getByRole('slider').first();
      await h.click(slider);
      await h.page.keyboard.press('Home');
      await h.wait(700);
      await h.click(h.page.getByRole('button', { name: 'Generar prompts candidatos' }));
      await h.wait(2500);
      // La IA tarda minutos: no se graba la espera.
      await h.offscreen(() =>
        h.page.getByRole('button', { name: /Auditar cobertura/ }).first().waitFor({ timeout: 600000 })
      );
      await h.wait(800);
    },
    // 3. Elegir candidatos
    async (h) => {
      const boxes = h.page.locator('main [role="checkbox"], main input[type="checkbox"]');
      await h.highlight(boxes.nth(0).locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), 1800);
      for (let i = 0; i < 3; i++) await h.click(boxes.nth(i));
      await h.highlight(h.page.getByRole('button', { name: /Auditar cobertura/ }).first(), 1200);
    },
    // 4. Cobertura
    async (h) => {
      await h.click(h.page.getByRole('button', { name: /Auditar cobertura/ }).first());
      await h.wait(2000);
      await h.offscreen(() => text(h, 'Huecos de cobertura').waitFor({ timeout: 600000 }));
      await h.highlight(text(h, 'Huecos de cobertura'), 1600);
      await h.highlight(text(h, 'débiles o duplicados'), 1600);
    },
    // 5. Activar (sin pulsar)
    async (h) => {
      await h.click(h.page.getByRole('button', { name: /Priorizar prompts/ }).first());
      await h.wait(1500);
      await h.offscreen(() => text(h, /Riesgo (alto|medio|bajo)/).waitFor({ timeout: 600000 }));
      await h.highlight(text(h, /Riesgo (alto|medio|bajo)/), 1500);
      const act = h.page.getByRole('button', { name: /^Activar/ }).first();
      await h.move(act);
      await h.highlight(act, 1800);
    },
  ],
};
