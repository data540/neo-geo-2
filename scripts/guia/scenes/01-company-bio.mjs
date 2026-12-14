// Company Bio. Una función por línea «Voz» de docs/guia/01-company-bio/company-bio.md.
import { card, goMenu, open, signIn, text } from './_comun.mjs';

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'dashboard');
  },
  scenes: [
    // 1. Qué es la Company Bio
    async (h) => {
      await goMenu(h, 'Company Bio');
      await h.highlight(text(h, 'bwin', true).locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), 2500);
    },
    // 2. Las tarjetas
    async (h) => {
      for (const t of ['Confidence', 'Analyzed', 'Products', 'Key Features']) await h.highlight(card(h, t), 1000);
    },
    // 3. Los bloques
    async (h) => {
      await h.highlight(card(h, 'Business Overview'), 1500);
      await h.highlight(card(h, 'Products & Services'), 1300);
      await h.highlight(card(h, 'Business Model & Revenue'), 1300);
      await h.move(text(h, 'Pages analyzed'));
      await h.wait(800);
    },
    // 4. Generar desde la web
    async (h) => {
      const gen = h.page.getByRole('button', { name: 'Generate from URL' });
      await h.move(gen);
      await h.highlight(gen, 2500);
    },
    // 5. Editar
    async (h) => {
      await h.click(h.page.getByRole('button', { name: 'Edit', exact: true }));
      await h.wait(800);
      await h.highlight(h.page.locator('main textarea').first(), 1600);
      await h.highlight(h.page.getByRole('button', { name: /^Save/ }).first(), 1300);
      await h.click(h.page.getByRole('button', { name: /Cancel/ }).first());
    },
  ],
};
