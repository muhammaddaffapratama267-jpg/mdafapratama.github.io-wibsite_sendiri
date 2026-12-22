const tombolTema = document.querySelector(".theme-toggle");
const ikonTema = tombolTema.querySelector(".theme-icon");
const labelTema = tombolTema.querySelector(".theme-label");
const temaAwal = localStorage.getItem("theme");
const preferensiTerang = window.matchMedia("(prefers-color-scheme: light)").matches;

function terapkanTema(temaTerang) {
    document.body.classList.toggle("light-theme", temaTerang);
    ikonTema.textContent = temaTerang ? "🌙" : "☀️";
    labelTema.textContent = temaTerang ? "Mode gelap" : "Mode terang";
    tombolTema.setAttribute("aria-pressed", String(temaTerang));
    tombolTema.setAttribute("aria-label", temaTerang ? "Aktifkan mode gelap" : "Aktifkan mode terang");
    document.querySelector('meta[name="theme-color"]').setAttribute(
        "content",
        temaTerang ? "#eef4ff" : "#0b1020"
    );
}

terapkanTema(temaAwal ? temaAwal === "light" : preferensiTerang);

tombolTema.addEventListener("click", () => {
    const temaTerang = !document.body.classList.contains("light-theme");
    terapkanTema(temaTerang);
    localStorage.setItem("theme", temaTerang ? "light" : "dark");
});

const tombolHujan = document.querySelector(".rain-toggle");
const labelHujan = tombolHujan.querySelector(".rain-label");

function terapkanModeHujan(aktif) {
    document.body.classList.toggle("rain-mode", aktif);
    labelHujan.textContent = aktif ? "Hujan aktif" : "Mode hujan";
    tombolHujan.setAttribute("aria-pressed", String(aktif));
    tombolHujan.setAttribute("aria-label", aktif ? "Matikan mode hujan" : "Aktifkan mode hujan");
}

terapkanModeHujan(localStorage.getItem("rain-mode") === "on");

tombolHujan.addEventListener("click", () => {
    const aktif = !document.body.classList.contains("rain-mode");
    terapkanModeHujan(aktif);
    localStorage.setItem("rain-mode", aktif ? "on" : "off");
});

const kurangiAnimasi = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!kurangiAnimasi && "IntersectionObserver" in window) {
    const bagianAnimasi = document.querySelectorAll(
        ".site-header, .profile, .intro, .social-links, .story, .portfolio, .learning, .goals, .motivation, .site-footer"
    );
    const pengamat = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    document.documentElement.classList.add("motion-ready");
    bagianAnimasi.forEach((bagian) => {
        bagian.classList.add("reveal");
        pengamat.observe(bagian);
    });
}