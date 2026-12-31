import icons from "./icons.js";
import { email } from "./content.js";

export function showIcons() {
  document
    .querySelectorAll("[data-icon]")
    .forEach((item) => (item.outerHTML = icons[item.dataset.icon]));
}

export const contact = `<a class="pill primary contact-link" href="mailto:${email}">${icons.mail} Get in touch</a>`;

function parseUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, document.baseURI);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

export function localAsset(value) {
  const url = parseUrl(value);
  const folder = new URL("assets/", document.baseURI);
  return url?.origin === folder.origin && url.pathname.startsWith(folder.pathname) ? url : null;
}

export function publicHttps(value) {
  const url = parseUrl(value);
  return url?.protocol === "https:" ? url : null;
}

export function attribute(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

export function external(url, title, hint) {
  const destination = localAsset(url) || publicHttps(url);
  if (!destination) return "";
  const tip = hint ? `<span class="hint" aria-hidden="true">${hint} · New tab</span>` : "";
  return `<a class="pill source" href="${attribute(destination.href)}" target="_blank" rel="noopener noreferrer"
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
