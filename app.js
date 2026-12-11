const book = document.getElementById("manuskript");
const progress = document.getElementById("reading-progress");
const chapters = Array.from(book.querySelectorAll(".chapter"));
const links = Array.from(document.querySelectorAll(".contents a"));
let active = -1;
let scheduled = false;

function updateReadingPosition() {
  scheduled = false;
  const bookBounds = book.getBoundingClientRect();
  const readingLine = window.innerHeight * 0.3;
  const distanceRead = readingLine - bookBounds.top;
  const fraction = Math.max(0, Math.min(1, distanceRead / bookBounds.height));
  const pageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  progress.style.transform = "scaleX(" + (pageBottom ? 1 : fraction) + ")";

  let current = -1;
  for (const [index, chapter] of chapters.entries()) {
    if (chapter.getBoundingClientRect().top > readingLine) break;
    current = index;
  }
  if (current === active) return;
  links[active]?.removeAttribute("aria-current");
  links[current]?.setAttribute("aria-current", "location");
  active = current;
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateReadingPosition);
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
scheduleUpdate();
