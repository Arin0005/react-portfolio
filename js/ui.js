import icons from "./icons.js";
import { email } from "./content.js";

export function showIcons() {
  document
    .querySelectorAll("[data-icon]")
    .forEach((item) => (item.outerHTML = icons[item.dataset.icon]));
}

export const contact = `<a class="pill primary" href="mailto:${email}">${icons.mail} Get in touch</a>`;

export function external(url, title) {
  if (!url) return "";
  return `<a class="pill" href="${url}" target="_blank" rel="noopener">${title} ↗</a>`;
}

const dialog = document.querySelector("dialog");
export function modal(content) {
  dialog.innerHTML = `<button autofocus aria-label="Close" id="close">${icons.x}</button>${content}`;
  dialog.querySelector("#close").onclick = () => dialog.close();
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = (event) => {
  if (event.target === dialog || event.target.closest("a")) dialog.close();
};
