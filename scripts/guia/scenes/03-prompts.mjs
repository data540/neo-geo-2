// Prompts. Una función por línea «Voz» de docs/guia/03-prompts/prompts.md.
import { card, goMenu, open, signIn, text } from './_comun.mjs';

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'dashboard');
  },
  scenes: [
    // 1. La lista de prompts
    async (h) => {
      await goMenu(h, 'Prompts');
      await h.highlight(text(h, 'prompts activos'), 1200);
      for (const t of ['Menciones de marca', 'Posición media', 'Consistencia de marca', 'Cobertura de LLMs']) await h.highlight(card(h, t), 800);
    },
    // 2. Los colores
    async (h) => {
      await h.highlight(card(h, 'Leyenda de visibilidad'), 3000);
      const rows = h.page.locator('main tbody tr');
      await h.highlight(rows.nth(0), 1500);
      await h.highlight(rows.nth(1), 1500);
    },
    // 3. Qué respondió la IA
    async (h) => {
      await h.type(h.page.getByPlaceholder('Buscar prompt…'), 'LaLiga', 70);
      await h.wait(900);
      await h.click(h.page.getByText('Details below').first());
      await h.wait(1500);
      await h.highlight(text(h, 'Competitors', true), 1500);
      await h.highlight(text(h, 'Respuestas'), 1500);
    },
    // 4. Añadir un prompt
    async (h) => {
      await h.page.getByPlaceholder('Buscar prompt…').fill('');
      await h.page.locator('main').evaluate((m) => m.closest('[class*="overflow"]')?.scrollTo?.({ top: 0 }));
      await h.click(h.page.getByRole('button', { name: 'Añadir prompt' }));
      const dlg = h.page.getByRole('dialog');
      await h.type(dlg.locator('textarea, input[type="text"]').first(), '¿Qué casa de apuestas tiene las mejores cuotas para la Champions?', 30);
      await h.highlight(dlg.getByText('País de referencia'), 1300);
      await h.click(dlg.getByRole('button', { name: 'Cancelar' }));
    },
    // 5. Subida masiva
    async (h) => {
      await h.click(h.page.getByRole('button', { name: 'Subida masiva' }));
      const dlg = h.page.getByRole('dialog');
      await h.highlight(dlg.locator('textarea').first(), 2000);
      await h.click(dlg.getByRole('button', { name: 'Cancelar' }));
    },
    // 6. Pausar
    async (h) => {
      await h.highlight(h.page.getByRole('switch', { name: 'Pausar prompt' }).first(), 2500, 10);
    },
  ],
};
