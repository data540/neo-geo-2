"use client";

import { createElement, Fragment } from "react";
import {
  type Block,
  type Guide,
  guideToHtml,
  type Inline,
  parseInline,
  resolveLink,
} from "@/lib/guia/guide";

export type Navigate = (href: string, fromPath: string) => void;

/** Abre la guía entera en una pestaña y el diálogo de impresión («Guardar como PDF»). false si el navegador bloqueó la ventana. */
export function printGuide(guides: Guide[], shortcuts: string | undefined): boolean {
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.open();
  win.document.write(
    guideToHtml(guides, shortcuts, window.location.origin, new Date().toLocaleDateString("es-ES"))
  );
  win.document.close();
  // Espera a los pósters de los vídeos para que salgan en el PDF.
  const images = Array.from(win.document.images);
  Promise.all(
    images.map((img) =>
      img.complete
        ? null
        : new Promise((done) => {
            img.onload = done;
            img.onerror = done;
          })
    )
  ).then(() => {
    win.focus();
    win.print();
  });
  return true;
}

function InlineText({ nodes, from, onLink }: { nodes: Inline[]; from: string; onLink: Navigate }) {
  return (
    <>
      {nodes.map((n, i) => {
        const key = `${n.kind}-${i}`;
        switch (n.kind) {
          case "text":
            return <Fragment key={key}>{n.text}</Fragment>;
          case "bold":
            return (
              <strong key={key} className="font-semibold text-slate-900">
                <InlineText nodes={n.children} from={from} onLink={onLink} />
              </strong>
            );
          case "italic":
            return (
              <em key={key}>
                <InlineText nodes={n.children} from={from} onLink={onLink} />
              </em>
            );
          case "code":
            return (
              <code
                key={key}
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-700 break-all"
              >
                {n.text}
              </code>
            );
          case "link": {
            const external = !resolveLink(from, n.href);
            return (
              <a
                key={key}
                href={external ? n.href : "#"}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                onClick={
                  external
                    ? undefined
                    : (e) => {
                        e.preventDefault();
                        onLink(n.href, from);
                      }
                }
                className="text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
              >
                <InlineText nodes={n.children} from={from} onLink={onLink} />
              </a>
            );
          }
        }
        return null;
      })}
    </>
  );
}

export function Blocks({
  blocks,
  from,
  onLink,
}: {
  blocks: Block[];
  from: string;
  onLink: Navigate;
}) {
  const text = (s: string) => <InlineText nodes={parseInline(s)} from={from} onLink={onLink} />;
  return (
    <>
      {blocks.map((b, i) => {
        const key = `${b.kind}-${i}`;
        switch (b.kind) {
          case "heading": {
            if (b.level === 1) return null; // el título de la página va en la cabecera
            const size =
              b.level === 2 ? "text-lg mt-8 pb-2 border-b border-slate-200" : "text-base mt-6";
            return createElement(
              `h${b.level}`,
              { key, id: b.anchor, className: `scroll-mt-6 font-bold text-slate-900 ${size}` },
              text(b.text)
            );
          }
          case "paragraph":
            return (
              <p key={key} className="mt-3 leading-relaxed text-slate-700">
                {text(b.text)}
              </p>
            );
          case "quote":
            return (
              <blockquote
                key={key}
                className="mt-3 border-l-2 border-indigo-300 pl-4 text-slate-500"
              >
                {text(b.text)}
              </blockquote>
            );
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag
                key={key}
                className={`mt-3 space-y-1.5 pl-6 text-slate-700 ${b.ordered ? "list-decimal" : "list-disc"} marker:text-slate-400`}
              >
                {b.items.map((item, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: markdown estático, nunca se reordena
                  <li key={`${key}-${j}`} className="leading-relaxed pl-1">
                    {text(item.text)}
                    {item.children.length > 0 && (
                      <Blocks blocks={item.children} from={from} onLink={onLink} />
                    )}
                  </li>
                ))}
              </Tag>
            );
          }
          case "table":
            return (
              <div key={key} className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs text-slate-500">
                    <tr>
                      {b.header.map((h, j) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: markdown estático, nunca se reordena
                        <th key={`${key}-h${j}`} className="px-3 py-2 font-semibold">
                          {text(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: markdown estático, nunca se reordena
                      <tr key={`${key}-r${j}`} className="border-t border-slate-200 align-top">
                        {row.map((cell, k) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: markdown estático, nunca se reordena
                          <td key={`${key}-r${j}-${k}`} className="px-3 py-2 text-slate-700">
                            {text(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
        return null;
      })}
    </>
  );
}
