import icons from "./icons.js";
import { email } from "./content.js";

export function showIcons() {
  document
    .querySelectorAll("[data-icon]")
    .forEach((item) => (item.outerHTML = icons[item.dataset.icon]));
}

export const contact = `<a class="pill primary contact-link" href="mailto:${email}">${icons.mail} Get in touch</a>`;

export function external(url, title, hint) {
  if (!url) return "";
  const tip = hint ? `<span class="hint" aria-hidden="true">${hint} · New tab</span>` : "";
  return `<a class="pill source" href="${url}" target="_blank" rel="noopener"
    aria-label="${title} (opens in a new tab)">${title} ${icons["external-link"]}${tip}</a>`;
}

const dialog = document.querySelector("dialog");
export function modal(content, trigger = document.activeElement) {
  if (dialog.open) return;
  dialog.innerHTML = `<button autofocus aria-label="Close" id="close">${icons.x}</button>${content}`;
  const heading = dialog.querySelector("h3");
  if (heading) {
    heading.id ||= "dialog-title";
    dialog.setAttribute("aria-labelledby", heading.id);
  }
  dialog.addEventListener("close", () => {
    if (!dialog.open && trigger?.isConnected && document.activeElement === document.body) {
      trigger.focus({ preventScroll: true });
    }
  }, { once: true });
  dialog.querySelector("#close").onclick = () => dialog.close();
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (event.target.closest("a")) dialog.close();
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
};
