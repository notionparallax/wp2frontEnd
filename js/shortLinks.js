// Follows the short links printed in the magazines: waldenpond.press/CODE
//
// There's no page at that address, so GitHub Pages shows 404.html, which loads
// this.  Codes are looked up in Firestore.  Editions up to 42 have codes of four
// characters, where capitals matter; later ones are longer, and all lower case.

const SHORT_LINK_DB =
  "https://firestore.googleapis.com/v1/projects/walden-pond-2/databases/(default)/documents";

async function findShortLink(code) {
  const isOld = code.length === 4;
  const path = isOld ? `old_links/${code}` : `links/${code.toLowerCase()}`;
  const response = await fetch(`${SHORT_LINK_DB}/${path}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Short link lookup failed: ${response.status}`);
  const { fields } = await response.json();
  return fields.url.stringValue;
}

async function followShortLink() {
  const match = window.location.pathname.match(/^\/([A-Za-z0-9]{4,12})\/?$/);
  if (!match) return;
  const heading = document.querySelector("#not-found-title");
  const message = document.querySelector("#not-found-message");
  heading.textContent = "One moment";
  message.textContent = "Looking up that link…";
  try {
    const url = await findShortLink(match[1]);
    if (url && /^https?:\/\//i.test(url)) {
      window.location.replace(url);
      return;
    }
    heading.textContent = "404";
    message.textContent =
      "There's no link with that code. Capital letters matter in codes with four characters.";
  } catch (error) {
    console.error(error);
    heading.textContent = "Sorry";
    message.textContent = "That link couldn't be looked up just now. Please try again in a minute.";
  }
}

document.addEventListener("DOMContentLoaded", followShortLink);
