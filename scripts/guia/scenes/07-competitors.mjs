// Competitors. Una función por línea «Voz» de docs/guia/07-competitors/competitors.md.
import { card, goMenu, open, signIn, text } from './_comun.mjs';

export default {
  async setup(h, demo) {
    await signIn(h, demo);
    await open(h, demo, 'dashboard');
  },
  scenes: [
    // 1. Tu posición frente a los demás
    async (h) => {
      await goMenu(h, 'Competitors');
      for (const t of ['Tu visibilidad', 'Tu SOV', 'Amenazas altas']) await h.highlight(card(h, t, false), 1300);
    },
    // 2. Quién sube y quién baja
    async (h) => {
      await h.highlight(card(h, 'Dinámica de mercado', false), 1800);
      await h.highlight(text(h, 'Subiendo'), 1300);
    },
    // 3. La tabla
    async (h) => {
      await h.highlight(card(h, 'Rendimiento de competidores'), 1800);
      await h.click(h.page.getByRole('button', { name: 'SOV', exact: true }));
      await h.wait(800);
      await h.highlight(h.page.getByRole('button', { name: 'Amenaza', exact: true }), 1500);
    },
    // 4. Sugerencias
    async (h) => {
      await h.move(text(h, 'Sugerencias detectadas por IA'));
      await h.highlight(h.page.getByRole('button', { name: 'Aprobar' }).first(), 1300);
      await h.highlight(h.page.getByRole('button', { name: 'Rechazar' }).first(), 1300);
    },
    // 5. Añadir uno a mano
    async (h) => {
      await h.highlight(card(h, 'Añadir competidor'), 3000);
    },
  ],
};
