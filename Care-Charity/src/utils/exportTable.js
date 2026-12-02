import { downloadXlsx } from "./xlsx";


export const flattenColumns = (columns) =>
  columns.flatMap((c) => c.export ?? (c.value ? [{ header: c.header, value: c.value }] : []));

const text = (v) => String(v ?? "").replace(/[\t\r\n]+/g, " ").trim();
const html = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export async function copyTable({ header, body }) {
  const lines = [header, ...body].map((r) => r.map(text).join("\t"));
  await navigator.clipboard.writeText(lines.join("\n"));
}


export function printTable({ title, header, body }) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;bottom:0;inset-inline-end:0";
  document.body.appendChild(frame);

  const dir = document.documentElement.dir || "ltr";
  const rows = body.map((r) => `<tr>${r.map((v) => `<td>${html(v)}</td>`).join("")}</tr>`).join("");
  const doc = frame.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${html(title)}</title><style>
    body{font:12px/1.4 system-ui,sans-serif;color:#111;margin:24px}
    h1{font-size:18px;margin:0 0 12px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #ccc;padding:6px 8px;text-align:start;vertical-align:top}
    th{background:#f3f4f6}
    tr{break-inside:avoid}
  </style></head><body><h1>${html(title)}</h1><table><thead><tr>${header
    .map((h) => `<th>${html(h)}</th>`)
    .join("")}</tr></thead><tbody>${rows}</tbody></table></body></html>`);
  doc.close();

  const cleanup = () => frame.remove();
  frame.contentWindow.addEventListener("afterprint", cleanup);
  setTimeout(cleanup, 60_000);
  setTimeout(() => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
  }, 100);
}

export const EXPORTERS = {
  print: printTable,
  pdf: printTable,
  excel: downloadXlsx,
  copy: copyTable,
};
