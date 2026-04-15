const revealElements = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll(".counter");
const processLine = document.querySelector(".process-line");
const themeToggle = document.getElementById("themeToggle");
const parallaxSections = document.querySelectorAll(".parallax");

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const delay = Number(entry.target.dataset.delay || 0);
      setTimeout(() => {
        entry.target.classList.add("is-visible");
      }, delay);

      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);

revealElements.forEach((el) => revealObserver.observe(el));

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target || 0);
  const duration = 1500;
  const startTime = performance.now();

  const update = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.floor(progress * target);
    counter.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };

  requestAnimationFrame(update);
};

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.5 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const processObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        processLine.classList.add("active");
      }
    });
  },
  { threshold: 0.4 }
);

if (processLine) {
  processObserver.observe(processLine);
}

const savedTheme = localStorage.getItem("elitefit-theme");
if (savedTheme === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀";
}

themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  themeToggle.textContent = isLight ? "☀" : "☾";
  localStorage.setItem("elitefit-theme", isLight ? "light" : "dark");
});

window.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset;
  parallaxSections.forEach((section, idx) => {
    const speed = idx === 0 ? 0.25 : 0.14;
    section.style.backgroundPositionY = `${scrolled * speed}px`;
  });
});

const testimonialTrack = document.getElementById("testimonialTrack");
const testimonialPrev = document.getElementById("testimonialPrev");
const testimonialNext = document.getElementById("testimonialNext");
const testimonialSlider = document.getElementById("testimonialSlider");

if (testimonialTrack && testimonialPrev && testimonialNext) {
  const originals = Array.from(testimonialTrack.children);
  const beforeClones = originals.map((el) => el.cloneNode(true));
  const afterClones = originals.map((el) => el.cloneNode(true));

  beforeClones.forEach((clone) => testimonialTrack.prepend(clone));
  afterClones.forEach((clone) => testimonialTrack.append(clone));

  let cards = Array.from(testimonialTrack.children);
  const originalCount = originals.length;
  let index = originalCount;
  let autoSlideId;

  const cardStep = () => cards[index].offsetWidth + 16;

  const jumpToIndex = (i, animate = true) => {
    testimonialTrack.style.transition = animate ? "transform 0.7s ease" : "none";
    testimonialTrack.style.transform = `translateX(${-i * cardStep()}px)`;
  };

  jumpToIndex(index, false);

  const normalizeLoop = () => {
    cards = Array.from(testimonialTrack.children);
    if (index >= originalCount * 2) {
      index = originalCount;
      jumpToIndex(index, false);
    }
    if (index < originalCount) {
      index = originalCount * 2 - 1;
      jumpToIndex(index, false);
    }
  };

  const nextSlide = () => {
    index += 1;
    jumpToIndex(index, true);
  };

  const prevSlide = () => {
    index -= 1;
    jumpToIndex(index, true);
  };

  testimonialTrack.addEventListener("transitionend", normalizeLoop);
  testimonialNext.addEventListener("click", nextSlide);
  testimonialPrev.addEventListener("click", prevSlide);

  const startAutoSlide = () => {
    stopAutoSlide();
    autoSlideId = setInterval(nextSlide, 3000);
  };

  const stopAutoSlide = () => {
    if (autoSlideId) clearInterval(autoSlideId);
  };

  testimonialSlider.addEventListener("mouseenter", stopAutoSlide);
  testimonialSlider.addEventListener("mouseleave", startAutoSlide);
  window.addEventListener("resize", () => jumpToIndex(index, false));
  startAutoSlide();
}

const chatbotFab = document.getElementById("chatbotFab");
const chatbotPanel = document.getElementById("chatbotPanel");
const chatbotClose = document.getElementById("chatbotClose");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

const botReply = (text) => {
  const value = text.toLowerCase();
  if (value.includes("price") || value.includes("cost") || value.includes("membership")) {
    return "Our premium plans start at $79/month. I can also help you choose based on your goals.";
  }
  if (value.includes("trial") || value.includes("free")) {
    return "Yes, we offer a free trial session. Submit the contact form and our team confirms your slot quickly.";
  }
  if (value.includes("trainer") || value.includes("coach")) {
    return "We have strength, fat-loss, and functional specialists. Tell me your goal and I will suggest the best coach.";
  }
  if (value.includes("time") || value.includes("hours")) {
    return "We are open daily from 5:00 AM to 11:00 PM, including weekends.";
  }
  return "Great question. For faster support, leave your details in the membership form and our team will contact you.";
};

const addMessage = (text, who) => {
  if (!chatMessages) return;
  const msg = document.createElement("div");
  msg.className = `chat-msg ${who}`;
  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

chatbotFab?.addEventListener("click", () => chatbotPanel?.classList.toggle("open"));
chatbotClose?.addEventListener("click", () => chatbotPanel?.classList.remove("open"));

chatForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  chatInput.value = "";

  setTimeout(() => {
    addMessage(botReply(text), "bot");
  }, 450);
});
