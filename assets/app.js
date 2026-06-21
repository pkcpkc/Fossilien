const overlay = document.querySelector("[data-overlay]");
const mount = document.querySelector("[data-detail-mount]");
const closeButtons = document.querySelectorAll("[data-close-detail]");
const detailPanel = document.querySelector(".detail-overlay__panel");
let activeCard = null;

function setupSlider(container) {
  const slides = [...container.querySelectorAll("[data-slide]")];
  const previous = container.querySelector("[data-slide-prev]");
  const next = container.querySelector("[data-slide-next]");
  const counter = container.querySelector("[data-slide-counter]");
  let index = 0;

  function showSlide(nextIndex) {
    if (!slides.length) return;

    index = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === index);
    });

    if (counter) {
      counter.textContent = `${index + 1} / ${slides.length}`;
    }
  }

  previous?.addEventListener("click", () => showSlide(index - 1));
  next?.addEventListener("click", () => showSlide(index + 1));

  return {
    previous: () => showSlide(index - 1),
    next: () => showSlide(index + 1)
  };
}

let activeSlider = null;

function closeDetail() {
  overlay.hidden = true;
  mount.replaceChildren();
  activeSlider = null;

  if (activeCard) {
    activeCard.focus();
    activeCard = null;
  }

  document.body.style.overflow = "";
}

function openDetail(card) {
  const template = card.querySelector("[data-fossil-detail]");
  if (!template) return;

  activeCard = card;

  mount.replaceChildren(template.content.cloneNode(true));
  overlay.hidden = false;
  detailPanel.scrollTop = 0;
  document.body.style.overflow = "hidden";

  const slider = mount.querySelector("[data-slider]");
  activeSlider = slider ? setupSlider(slider) : null;

  requestAnimationFrame(() => {
    overlay.querySelector("[data-close-detail]")?.focus();
  });
}

document.querySelectorAll("[data-fossil-card]").forEach((card) => {
  const slider = card.querySelector("[data-slider]");
  if (slider) {
    setupSlider(slider);
  }

  card.addEventListener("click", (event) => {
    if (event.target.closest("[data-slide-prev], [data-slide-next]")) {
      return;
    }

    openDetail(card);
  });

  card.addEventListener("keydown", (event) => {
    if (event.target.closest("[data-slide-prev], [data-slide-next]")) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetail(card);
    }
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", closeDetail);
});

document.addEventListener("keydown", (event) => {
  if (overlay.hidden) return;

  if (event.key === "Escape") {
    closeDetail();
  }

  if (event.key === "ArrowLeft") {
    activeSlider?.previous();
  }

  if (event.key === "ArrowRight") {
    activeSlider?.next();
  }
});
