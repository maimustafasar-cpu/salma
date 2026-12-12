const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


AOS.init({
  duration: 700,
  once: true,
  offset: 60,
  disable: reduceMotion
});



document.getElementById("year").textContent = new Date().getFullYear();

const playhead = document.getElementById("playhead");
const timecode = document.getElementById("timecode");
const tlBody   = playhead.parentElement;

const LOOP_SECONDS = 12;
const VIDEO_SECONDS = 30;
const FPS = 24;
const LABEL_OFFSET = 40;


function formatTimecode(totalSeconds) {
  const pad = (n) => String(n).padStart(2, "0");
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const f = Math.floor((totalSeconds % 1) * FPS);
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
}


function setPlayhead(progress) {
  const trackWidth = tlBody.clientWidth - LABEL_OFFSET;
  playhead.style.left = LABEL_OFFSET + progress * trackWidth + "px";
  timecode.textContent = formatTimecode(progress * VIDEO_SECONDS);
}

if (reduceMotion) {
  setPlayhead(0.35);
} else {
  const start = performance.now();
  function tick(now) {
    const elapsed = (now - start) / 1000;
    const progress = (elapsed % LOOP_SECONDS) / LOOP_SECONDS;
    setPlayhead(progress);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}


function toEmbedUrl(link) {
  link = (link || "").trim();
  if (!link) return "";


  const drive = link.match(/\/file\/d\/([\w-]+)/) || link.match(/[?&]id=([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;


  const yt = link.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;


  const vimeo = link.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return link;   
}

const videoModal = document.getElementById("videoModal");
const videoFrame = document.getElementById("videoFrame");
const videoTitle = document.getElementById("videoModalTitle");
const videoEmpty = document.getElementById("videoEmpty");


videoModal.addEventListener("show.bs.modal", (event) => {
  const card  = event.relatedTarget;                
  const embed = toEmbedUrl(card.dataset.video);      
  videoTitle.textContent = card.dataset.title;

  if (embed) {
    videoFrame.src = embed;
    videoFrame.hidden = false;
    videoEmpty.hidden = true;
  } else {
    videoFrame.hidden = true;
    videoEmpty.hidden = false;
  }
});


videoModal.addEventListener("hidden.bs.modal", () => {
  videoFrame.src = "";   
});


const navMenu = document.getElementById("navMenu");
document.querySelectorAll("#navMenu .nav-link, #navMenu .btn").forEach((link) => {
  link.addEventListener("click", () => {
    if (navMenu.classList.contains("show")) {
      bootstrap.Collapse.getInstance(navMenu).hide();
    }
  });
});


const CONTACT_EMAIL = "salma@example.com";

const form = document.getElementById("contactForm");
const note = document.getElementById("formNote");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name    = document.getElementById("name").value.trim();
  const email   = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();


  if (!name || !email || !message) {
    note.textContent = "Please fill in your name, email and message.";
    note.className = "form-note error";
    return;
  }

  const subject = encodeURIComponent("New video project from " + name);
  const body    = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  note.textContent = "Opening your email app...";
  note.className = "form-note";
  form.reset();
});
