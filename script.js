const form = document.querySelector("#link-form");
const input = document.querySelector("#video-url");
const notice = document.querySelector("#notice");
const year = document.querySelector("#year");
const menu = document.querySelector(".menu");
const nav = document.querySelector(".topbar nav");

year.textContent = new Date().getFullYear();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const raw = input.value.trim();
  let parsed;
  try { parsed = new URL(raw); }
  catch { parsed = null; }

  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
    notice.textContent = "Please enter a valid http or https video link.";
    notice.className = "notice bad";
    return;
  }

  const allowed = ["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"];
  const host = parsed.hostname.toLowerCase();
  if (!allowed.includes(host) && !host.endsWith(".tiktok.com")) {
    notice.textContent = "That link does not look like a TikTok URL. Paste a TikTok share link, or use an authorised source for another video.";
    notice.className = "notice bad";
    return;
  }

  notice.textContent = "Link format looks good. This demo does not fetch videos or remove watermarks. If this is your video, use TikTok's official Save video option when available.";
  notice.className = "notice good";
});

menu.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(isOpen));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}));
