
// ==========================================
// AUTOPRIME CUSTOMER CATALOG
// PUBLIC READ API
// ==========================================

const API_URL = "http://127.0.0.1:8000";

const daftarKatalog = document.getElementById("daftarKatalog");
const inputCari = document.getElementById("cariMobil");

let semuaMobil = [];

// ==========================================
// FORMAT RUPIAH
// ==========================================

function formatHarga(harga) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(harga || 0);
}

// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// ==========================================
// AMBIL DATA DARI FASTAPI
// ==========================================

async function muatKatalog() {
    daftarKatalog.innerHTML = `
        <div class="col-12 text-center py-5">
            <div class="spinner-border text-secondary"></div>
            <p class="text-muted mt-3">Memuat koleksi mobil...</p>
        </div>
    `;

    try {
        const response = await fetch(`${API_URL}/items`);

        if (!response.ok) {
            throw new Error("Gagal mengambil data mobil.");
        }

        const data = await response.json();

        semuaMobil = data.items || [];

        tampilkanKatalog(semuaMobil);

    } catch (error) {
        daftarKatalog.innerHTML = `
            <div class="col-12">
                <div class="katalog-empty">
                    <i class="bi bi-exclamation-circle fs-1"></i>
                    <h5 class="mt-3">Katalog belum dapat dimuat</h5>
                    <p>Pastikan server AutoPrime sedang berjalan.</p>
                    <button class="btn btn-dark" onclick="muatKatalog()">
                        Coba Lagi
                    </button>
                </div>
            </div>
        `;

        console.error("Katalog error:", error);
    }
}

// ==========================================
// TAMPILKAN KATALOG
// ==========================================

function tampilkanKatalog(dataMobil) {
    daftarKatalog.innerHTML = "";

    if (dataMobil.length === 0) {
        daftarKatalog.innerHTML = `
            <div class="col-12">
                <div class="katalog-empty">
                    <i class="bi bi-car-front fs-1"></i>
                    <h5 class="mt-3">Belum Ada Mobil</h5>
                    <p>Koleksi mobil akan segera tersedia.</p>
                </div>
            </div>
        `;

        return;
    }

    dataMobil.forEach((mobil) => {
        const stok = Number(mobil.stock || 0);
        const tersedia = stok > 0;

        const card = document.createElement("div");

        card.className = "col-lg-4 col-md-6";

        card.innerHTML = `
            <article class="katalog-card">

                <div class="katalog-image">
                    <div class="katalog-placeholder">
                        <i class="bi bi-car-front-fill"></i>
                    </div>
                </div>

                <div class="katalog-content">

                    <span class="katalog-brand">
                        ${escapeHTML(mobil.brand || "Merek tidak tersedia")}
                    </span>

                    <h5 class="katalog-name">
                        ${escapeHTML(mobil.name || "Mobil")}
                    </h5>

                    <p class="katalog-description">
                        ${escapeHTML(mobil.description || "Kendaraan pilihan AutoPrime.")}
                    </p>

                    <div class="text-muted small">
                        Tahun produksi: ${escapeHTML(mobil.year || "-")}
                    </div>

                    <div class="katalog-price">
                        ${formatHarga(mobil.price)}
                    </div>

                    <div class="katalog-stock ${tersedia ? "available" : "empty"}">
                        ${
                            tersedia
                                ? `Tersedia ${stok} unit`
                                : "Stok habis"
                        }
                    </div>

                    <button
                        class="katalog-button"
                        ${tersedia ? "" : "disabled"}
                        type="button"
                    >
                        ${tersedia ? "Hubungi AutoPrime" : "Tidak Tersedia"}
                    </button>

                </div>

            </article>
        `;

        const tombol = card.querySelector(".katalog-button");

        if (tersedia) {
            tombol.addEventListener("click", () => {
                const pesan = `Halo AutoPrime, saya tertarik dengan ${mobil.name} (${mobil.year}). Apakah mobil ini masih tersedia?`;

                const nomorWhatsApp = "";

                if (!nomorWhatsApp) {
                    alert("Silakan hubungi pihak AutoPrime untuk informasi mobil ini.");
                    return;
                }

                const url = `https://wa.me/${nomorWhatsApp}?text=${encodeURIComponent(pesan)}`;

                window.open(url, "_blank", "noopener");
            });
        }

        daftarKatalog.appendChild(card);
    });
}

// ==========================================
// PENCARIAN MOBIL
// ==========================================

inputCari.addEventListener("input", function () {
    const kataKunci = inputCari.value.toLowerCase().trim();

    const hasil = semuaMobil.filter((mobil) => {
        const nama = (mobil.name || "").toLowerCase();
        const merek = (mobil.brand || "").toLowerCase();

        return nama.includes(kataKunci) ||
               merek.includes(kataKunci);
    });

    tampilkanKatalog(hasil);
});

// ==========================================
// JALANKAN SAAT HALAMAN DIBUKA
// ==========================================

muatKatalog();
