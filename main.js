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

document.querySelectorAll('a[href="#home"]').forEach((tautanAtas) => {
    tautanAtas.addEventListener("click", (event) => {
        event.preventDefault();
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: kurangiAnimasi ? "auto" : "smooth"
        });
    });
});

if (!kurangiAnimasi && "IntersectionObserver" in window) {
    const bagianAnimasi = document.querySelectorAll(
        ".site-header, .profile, .intro, .social-links, .story, .folk-stories, .portfolio, .learning, .goals, .motivation, .site-footer"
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

const pemutarCerita = document.querySelector(".story-film");

if (pemutarCerita) {
    const tombolPutarCerita = pemutarCerita.querySelector(".story-film-play");
    const tombolUlangiCerita = pemutarCerita.querySelector(".story-film-reset");
    const panggungCerita = pemutarCerita.querySelector("#story-film-stage");
    const teksAdegan = pemutarCerita.querySelector("#story-film-caption");
    const statusCerita = pemutarCerita.querySelector("#story-film-status");
    const adeganCerita = [
        {
            caption: "Adegan 1: Sebuah janji dibuat",
            narasi: "Dalam salah satu versi cerita, seorang perempuan tua menerima biji timun dari Buto Ijo dengan janji bahwa anak yang lahir kelak akan diserahkan kepadanya."
        },
        {
            caption: "Adegan 2: Timun Mas melarikan diri",
            narasi: "Dari timun keemasan lahirlah Timun Mas. Ketika Buto Ijo datang menagih janji, ibunya memberi Timun Mas bekal untuk menyelamatkan diri."
        },
        {
            caption: "Adegan 3: Timun Mas berhasil lolos",
            narasi: "Timun Mas menggunakan bekal itu untuk menghadapi raksasa. Ia berhasil lolos dan kembali kepada ibunya."
        }
    ];
    let indeksAdegan = 0;
    let narasiBerjalan = false;
    let narasiDijeda = false;
    let modeTeks = false;
    let suaraIndonesia = null;
    let timerAdegan = null;

    function perbaruiAdegan() {
        panggungCerita.dataset.scene = String(indeksAdegan);
        teksAdegan.textContent = adeganCerita[indeksAdegan].caption;
    }

    function mulaiAdegan() {
        if (indeksAdegan >= adeganCerita.length) {
            narasiBerjalan = false;
            narasiDijeda = false;
            tombolPutarCerita.textContent = "Putar lagi";
            statusCerita.textContent = "Cerita selesai. Tekan “Putar lagi” untuk mendengarkan kembali.";
            return;
        }

        perbaruiAdegan();
        if (modeTeks) {
            statusCerita.textContent = "Mode teks: suara Bahasa Indonesia tidak tersedia. Baca takarir sambil melihat adegan.";
            timerAdegan = window.setTimeout(() => {
                if (!narasiBerjalan || narasiDijeda) {
                    return;
                }

                indeksAdegan += 1;
                mulaiAdegan();
            }, 6500);
            return;
        }

        const ucapan = new window.SpeechSynthesisUtterance(adeganCerita[indeksAdegan].narasi);
        ucapan.voice = suaraIndonesia;
        ucapan.lang = suaraIndonesia.lang;
        ucapan.onend = () => {
            if (!narasiBerjalan || narasiDijeda) {
                return;
            }

            indeksAdegan += 1;
            mulaiAdegan();
        };
        ucapan.onerror = (event) => {
            if (event.error === "canceled" || event.error === "interrupted") {
                return;
            }

            narasiBerjalan = false;
            narasiDijeda = false;
            tombolPutarCerita.textContent = "Coba putar lagi";
            statusCerita.textContent = "Narasi suara tidak dapat diputar di browser ini. Naskah cerita tetap bisa dibaca di bawah.";
        };
        statusCerita.textContent = `Sedang menarasikan adegan ${indeksAdegan + 1} dari ${adeganCerita.length}.`;
        window.speechSynthesis.speak(ucapan);
    }

    tombolPutarCerita.addEventListener("click", () => {
        if (narasiDijeda) {
            narasiDijeda = false;
            narasiBerjalan = true;
            tombolPutarCerita.textContent = "Jeda cerita";
            if (modeTeks) {
                mulaiAdegan();
            } else {
                window.speechSynthesis.resume();
                statusCerita.textContent = `Narasi dilanjutkan dari adegan ${indeksAdegan + 1}.`;
            }
            return;
        }

        if (narasiBerjalan) {
            if (modeTeks) {
                window.clearTimeout(timerAdegan);
            } else {
                window.speechSynthesis.pause();
            }
            narasiDijeda = true;
            narasiBerjalan = false;
            tombolPutarCerita.textContent = "Lanjutkan cerita";
            statusCerita.textContent = "Narasi dijeda.";
            return;
        }

        if (indeksAdegan >= adeganCerita.length) {
            indeksAdegan = 0;
        }

        if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
            suaraIndonesia = window.speechSynthesis.getVoices().find(
                (suara) => suara.lang.toLowerCase().startsWith("id")
            ) || null;
        }
        modeTeks = !suaraIndonesia;
        narasiBerjalan = true;
        tombolPutarCerita.textContent = "Jeda cerita";
        mulaiAdegan();
    });

    tombolUlangiCerita.addEventListener("click", () => {
        window.clearTimeout(timerAdegan);
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        narasiBerjalan = false;
        narasiDijeda = false;
        modeTeks = false;
        suaraIndonesia = null;
        indeksAdegan = 0;
        tombolPutarCerita.textContent = "Putar cerita";
        perbaruiAdegan();
        statusCerita.textContent = "Cerita diulang dari awal.";
    });
}

const statusDatabase = document.querySelector("#community-story-status");
const daftarCeritaKomunitas = document.querySelector("#community-story-list");
const aksiKomunitas = document.querySelector(".community-actions");
const formulirKirimCerita = document.querySelector("#story-submit-form");
const bidangKirimCerita = document.querySelector("#story-submit-fields");
const formulirLoginAdmin = document.querySelector("#story-admin-login");
const panelAdminCerita = document.querySelector("#story-admin-panel");
const antreanAdminCerita = document.querySelector("#story-admin-queue");
const statusAdminCerita = document.querySelector("#story-admin-status");
let tokenAdmin = "";

function ambilTeksKesalahan(kesalahan) {
    return kesalahan instanceof Error ? kesalahan.message : "Terjadi kesalahan yang tidak diketahui.";
}

async function bacaResponsApi(respons) {
    const isi = await respons.text();
    let data = null;

    if (isi) {
        try {
            data = JSON.parse(isi);
        } catch {
            throw new Error(`Server mengirim respons yang tidak dapat dibaca (HTTP ${respons.status}).`);
        }
    }

    if (!respons.ok) {
        const detail = data && (data.message || data.error_description || data.msg);
        throw new Error(detail || `Permintaan gagal (HTTP ${respons.status}).`);
    }

    return data;
}

function urlAman(url) {
    if (!url) {
        return null;
    }

    try {
        const hasil = new URL(url);
        return hasil.protocol === "https:" && !hasil.username && !hasil.password ? hasil.href : null;
    } catch {
        return null;
    }
}

function buatElemen(tag, kelas, teks) {
    const elemen = document.createElement(tag);
    if (kelas) {
        elemen.className = kelas;
    }
    if (teks) {
        elemen.textContent = teks;
    }
    return elemen;
}

async function permintaanApi(jalur, opsi) {
    const pengaturan = opsi || {};
    const headers = { Accept: "application/json" };

    if (pengaturan.token) {
        headers.Authorization = `Bearer ${pengaturan.token}`;
    }
    if (pengaturan.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }
    const respons = await fetch(`/api/${jalur}`, {
        method: pengaturan.method || "GET",
        headers,
        body: pengaturan.body === undefined ? undefined : JSON.stringify(pengaturan.body)
    });

    return bacaResponsApi(respons);
}

function buatTautanSumber(judul, url) {
    const alamat = urlAman(url);
    if (!alamat) {
        return null;
    }

    const tautan = buatElemen("a", "", judul || "Lihat sumber");
    tautan.href = alamat;
    tautan.target = "_blank";
    tautan.rel = "noopener noreferrer";
    return tautan;
}

function buatKartuCerita(cerita) {
    const kartu = buatElemen("article", "community-story-card");
    const daerah = buatElemen("p", "folk-story-region", cerita.region);
    const judul = buatElemen("h4", "", cerita.title);
    const isi = buatElemen("p", "", cerita.story);
    kartu.append(daerah, judul, isi);

    const sumber = buatTautanSumber(cerita.source_title, cerita.source_url);
    if (sumber) {
        const barisSumber = buatElemen("p", "");
        barisSumber.append(document.createTextNode("Sumber: "), sumber);
        kartu.append(barisSumber);
    }

    if (cerita.image_url) {
        const gambarUrl = urlAman(cerita.image_url);
        if (gambarUrl) {
            const gambar = document.createElement("img");
            gambar.src = gambarUrl;
            gambar.alt = `Ilustrasi untuk ${cerita.title}`;
            gambar.loading = "lazy";
            kartu.append(gambar, buatElemen("p", "", `Ilustrasi: ${cerita.image_credit}`));
        } else {
            kartu.append(buatElemen("p", "", "Ilustrasi tidak ditampilkan karena tautannya tidak aman."));
        }
    }

    if (cerita.audio_url) {
        const audioUrl = urlAman(cerita.audio_url);
        if (audioUrl) {
            const audio = document.createElement("audio");
            audio.controls = true;
            audio.preload = "none";
            audio.src = audioUrl;
            audio.setAttribute("aria-label", `Audio cerita ${cerita.title}`);
            kartu.append(audio, buatElemen("p", "", `Audio: ${cerita.audio_credit}`));
        } else {
            kartu.append(buatElemen("p", "", "Audio tidak ditampilkan karena tautannya tidak aman."));
        }
    }

    return kartu;
}

async function muatCeritaTerbit() {
    statusDatabase.textContent = "Memuat cerita yang sudah disetujui...";

    try {
        const cerita = await permintaanApi("stories");
        if (!Array.isArray(cerita)) {
            throw new Error("Format daftar cerita dari database tidak sesuai.");
        }

        daftarCeritaKomunitas.replaceChildren();
        if (cerita.length === 0) {
            statusDatabase.textContent = "Belum ada cerita kiriman yang disetujui. Kamu bisa menjadi pengirim pertama.";
            return true;
        }

        cerita.forEach((entri) => daftarCeritaKomunitas.append(buatKartuCerita(entri)));
        statusDatabase.textContent = `${cerita.length} cerita kiriman telah disetujui admin.`;
        return true;
    } catch (kesalahan) {
        const pesan = kesalahan instanceof TypeError
            ? "Backend belum aktif. Jalankan perintah npm start dari folder proyek."
            : `Cerita komunitas gagal dimuat: ${ambilTeksKesalahan(kesalahan)}`;
        statusDatabase.textContent = pesan;
        return false;
    }
}

function tampilkanKirimanAdmin(kiriman) {
    antreanAdminCerita.replaceChildren();

    if (kiriman.length === 0) {
        antreanAdminCerita.append(buatElemen("p", "", "Tidak ada kiriman yang menunggu tinjauan."));
        return;
    }

    kiriman.forEach((cerita) => {
        const kartu = buatElemen("article", "story-admin-queue-item");
        kartu.append(
            buatElemen("h5", "", cerita.title),
            buatElemen("p", "", `Daerah: ${cerita.region}`),
            buatElemen("p", "", cerita.story),
            buatElemen("p", "", `Sumber: ${cerita.source_title} — ${cerita.source_url}`)
        );

        if (cerita.image_url) {
            kartu.append(buatElemen("p", "", `Ilustrasi: ${cerita.image_url} — ${cerita.image_credit || "kredit belum ada"}`));
        }
        if (cerita.audio_url) {
            kartu.append(buatElemen("p", "", `Audio: ${cerita.audio_url} — ${cerita.audio_credit || "kredit belum ada"}`));
        }

        const aksi = buatElemen("div", "story-admin-queue-actions");
        [
            { label: "Setujui", status: "published" },
            { label: "Tolak", status: "rejected" }
        ].forEach((pilihan) => {
            const tombol = buatElemen("button", "", pilihan.label);
            tombol.type = "button";
            tombol.addEventListener("click", () => tinjauCerita(cerita.id, pilihan.status));
            aksi.append(tombol);
        });

        kartu.append(aksi);
        antreanAdminCerita.append(kartu);
    });
}

async function muatAntreanAdmin() {
    statusAdminCerita.textContent = "Memuat kiriman...";

    try {
        const kiriman = await permintaanApi("admin/stories", { token: tokenAdmin });
        if (!Array.isArray(kiriman)) {
            throw new Error("Format antrean admin dari database tidak sesuai.");
        }

        tampilkanKirimanAdmin(kiriman);
        statusAdminCerita.textContent = `${kiriman.length} kiriman menunggu tinjauan.`;
    } catch (kesalahan) {
        statusAdminCerita.textContent = `Antrean gagal dimuat: ${ambilTeksKesalahan(kesalahan)}`;
    }
}

async function tinjauCerita(id, status) {
    statusAdminCerita.textContent = "Menyimpan keputusan admin...";
    try {
        const hasil = await permintaanApi(`admin/stories/${encodeURIComponent(id)}`, {
            method: "PATCH",
            token: tokenAdmin,
            body: { status }
        });

        if (!Array.isArray(hasil) || hasil.length !== 1) {
            throw new Error("Kiriman tidak berubah. Periksa sesi admin dan kebijakan database.");
        }

        statusAdminCerita.textContent = status === "published" ? "Cerita disetujui." : "Cerita ditolak.";
        await Promise.all([muatAntreanAdmin(), muatCeritaTerbit()]);
    } catch (kesalahan) {
        statusAdminCerita.textContent = `Keputusan gagal disimpan: ${ambilTeksKesalahan(kesalahan)}`;
    }
}

function aturFormulirAktif(aktif) {
    bidangKirimCerita.disabled = !aktif;
    formulirLoginAdmin.querySelectorAll("input, button").forEach((elemen) => {
        elemen.disabled = !aktif;
    });
}

async function inisialisasiBackend() {
    aturFormulirAktif(false);
    if (window.location.protocol === "file:") {
        statusDatabase.textContent = "Jalankan npm start, lalu buka http://localhost:3000 untuk memakai fitur kiriman.";
        statusAdminCerita.textContent = "Backend belum berjalan.";
        return;
    }

    const backendAktif = await muatCeritaTerbit();
    aksiKomunitas.hidden = !backendAktif;
    aturFormulirAktif(backendAktif);

    if (!backendAktif) {
        statusAdminCerita.textContent = "Jalankan backend untuk mengaktifkan formulir dan admin.";
    }
}

formulirKirimCerita.addEventListener("submit", async (event) => {
    event.preventDefault();
    const tombolKirim = formulirKirimCerita.querySelector('button[type="submit"]');
    const data = new FormData(formulirKirimCerita);
    const imageUrl = String(data.get("image_url") || "").trim();
    const imageCredit = String(data.get("image_credit") || "").trim();
    const audioUrl = String(data.get("audio_url") || "").trim();
    const audioCredit = String(data.get("audio_credit") || "").trim();
    const sourceUrl = String(data.get("source_url") || "").trim();
    const statusKirim = document.querySelector("#story-submit-status");

    if (!urlAman(sourceUrl) || (imageUrl && (!urlAman(imageUrl) || !imageCredit)) ||
        (audioUrl && (!urlAman(audioUrl) || !audioCredit))) {
        statusKirim.textContent = "Sumber harus memakai HTTPS. Tambahkan kredit/lisensi untuk ilustrasi atau audio.";
        return;
    }

    tombolKirim.disabled = true;
    statusKirim.textContent = "Mengirim cerita untuk ditinjau...";
    try {
        await permintaanApi("stories", {
            method: "POST",
            body: {
                title: String(data.get("title")).trim(),
                region: String(data.get("region")).trim(),
                story: String(data.get("story")).trim(),
                source_title: String(data.get("source_title")).trim(),
                source_url: sourceUrl,
                image_url: imageUrl || null,
                image_credit: imageCredit || null,
                audio_url: audioUrl || null,
                audio_credit: audioCredit || null
            }
        });
        formulirKirimCerita.reset();
        statusKirim.textContent = "Cerita terkirim dan menunggu persetujuan admin sebelum tampil.";
    } catch (kesalahan) {
        statusKirim.textContent = `Cerita gagal dikirim: ${ambilTeksKesalahan(kesalahan)}`;
    } finally {
        tombolKirim.disabled = false;
    }
});

formulirLoginAdmin.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(formulirLoginAdmin);
    statusAdminCerita.textContent = "Memeriksa akun admin...";

    try {
        const hasilLogin = await permintaanApi("admin/login", {
            method: "POST",
            body: {
                email: String(data.get("email")).trim(),
                password: String(data.get("password"))
            }
        });

        if (!hasilLogin || !hasilLogin.access_token) {
            throw new Error("Login tidak menghasilkan sesi yang valid.");
        }

        tokenAdmin = hasilLogin.access_token;
        formulirLoginAdmin.hidden = true;
        panelAdminCerita.hidden = false;
        await muatAntreanAdmin();
    } catch (kesalahan) {
        tokenAdmin = "";
        statusAdminCerita.textContent = `Login admin gagal: ${ambilTeksKesalahan(kesalahan)}`;
    }
});

document.querySelector("#story-admin-logout").addEventListener("click", () => {
    tokenAdmin = "";
    panelAdminCerita.hidden = true;
    formulirLoginAdmin.hidden = false;
    formulirLoginAdmin.reset();
    antreanAdminCerita.replaceChildren();
    statusAdminCerita.textContent = "Kamu sudah keluar dari admin.";
});

void inisialisasiBackend();