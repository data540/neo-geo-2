// Dashboard. Una función por línea «Voz» de docs/guia/02-dashboard/dashboard.md.
import { WS, card, ensureNav, goMenu, open, signIn } from './_comun.mjs';

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'company-bio');
  },
  scenes: [
    // 1. Periodo y tarjetas
    async (h) => {
      await goMenu(h, 'Dashboard');
      await h.click(h.page.locator('main').getByText('7D', { exact: true }).first());
      for (const t of ['Visibility', 'Avg Position', 'Brand Mentions', 'Sentiment']) await h.highlight(card(h, t), 1100);
    },
    // 2. Día a día
    async (h) => {
      await h.highlight(card(h, 'Tendencia diaria (7 días)', false), 3000);
    },
    // 3. Competencia
    async (h) => {
      await h.highlight(card(h, 'Market Share'), 2200);
      await h.highlight(card(h, 'Top Competidores'), 2000);
      await h.highlight(card(h, '¿Cómo te están mencionando?'), 2200);
    },
    // 4. Por motor
    async (h) => {
      const t = card(h, 'Comparación entre LLMs');
      await h.highlight(t, 1800);
      await h.click(t.getByRole('link', { name: 'ChatGPT' }).first());
      await ensureNav(h, () => location.search.includes('llm=chatgpt'), await t.getByRole('link', { name: 'ChatGPT' }).first().getAttribute('href'));
      await h.wait(1500);
      await h.click(h.page.getByRole('combobox').filter({ hasText: 'ChatGPT' }).first());
      await h.click(h.page.getByRole('option', { name: 'All LLMs' }));
      await ensureNav(h, () => !location.search.includes('llm='), `/${WS}/dashboard`);
    },
    // 5. Exportar
    async (h) => {
      const x = h.page.getByRole('button', { name: 'Exportar Excel' });
      await h.move(x);
      await h.highlight(x, 2200);
    },
  ],
};
