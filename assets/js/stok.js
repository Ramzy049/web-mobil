
// ==========================================
// AUTOPRIME - STOCK MANAGEMENT
// FASTAPI + JWT
// ==========================================

const API_URL = "http://127.0.0.1:8000";

// ==========================================
// ELEMENT HTML
// ==========================================

const formMobil = document.getElementById("formMobil");
const tabelMobil = document.getElementById("tabelMobil");
const pesan = document.getElementById("pesan");

const totalJenis = document.getElementById("totalJenis");
const totalUnit = document.getElementById("totalUnit");

const itemId = document.getElementById("itemId");
const namaMobil = document.getElementById("namaMobil");
const merekMobil = document.getElementById("merekMobil");
const tahunMobil = document.getElementById("tahunMobil");
const hargaMobil = document.getElementById("hargaMobil");
const stokMobil = document.getElementById("stokMobil");
const deskripsiMobil = document.getElementById("deskripsiMobil");

const formTitle = document.getElementById("formTitle");
const btnSimpan = document.getElementById("btnSimpan");
const btnBatal = document.getElementById("btnBatal");

let daftarMobil = [];

// ==========================================
// TOKEN JWT
// ==========================================

let token = sessionStorage.getItem("autoprime_token");

function getHeaders() {
    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

// ==========================================
// PANEL LOGIN
// ==========================================

const main = document.querySelector("main");

const loginPanel = document.createElement("section");

loginPanel.className = "stock-panel mb-4";

loginPanel.innerHTML = `
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
            <span class="eyebrow">AUTOPRIME AUTHENTICATION</span>
            <h5 class="fw-bold mt-2 mb-1" id="statusLogin">
                Login Admin
            </h5>
            <p class="text-muted mb-0" id="keteranganLogin">
                Login untuk mengelola stok mobil.
            </p>
        </div>

        <div id="loginForm" class="d-flex flex-wrap gap-2">
            <input
                type="text"
                id="usernameLogin"
                class="form-control"
                placeholder="Username"
                style="width: 150px"
            >

            <input
                type="password"
                id="passwordLogin"
                class="form-control"
                placeholder="Password"
                style="width: 150px"
            >

            <button
                type="button"
                class="btn btn-dark"
                id="btnLogin"
            >
                Login
            </button>
        </div>

        <button
            type="button"
            class="btn btn-outline-danger"
            id="btnLogout"
            hidden
        >
            Logout
        </button>
    </div>

    <div id="pesanLogin" class="mt-3"></div>
`;

main.insertBefore(loginPanel, main.firstChild);

const usernameLogin = document.getElementById("usernameLogin");
const passwordLogin = document.getElementById("passwordLogin");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const loginForm = document.getElementById("loginForm");
const statusLogin = document.getElementById("statusLogin");
const keteranganLogin = document.getElementById("keteranganLogin");
const pesanLogin = document.getElementById("pesanLogin");

// ==========================================
// PESAN NOTIFIKASI
// ==========================================

function tampilkanPesan(teks, tipe = "success") {
    pesan.innerHTML = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${tipe}`;
    alert.textContent = teks;

    pesan.appendChild(alert);
}

function tampilkanPesanLogin(teks, tipe = "danger") {
    pesanLogin.innerHTML = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${tipe}`;
    alert.textContent = teks;

    pesanLogin.appendChild(alert);
}

// ==========================================
// LOGIN JWT
// ==========================================

async function loginAdmin() {
    const username = usernameLogin.value.trim();
    const password = passwordLogin.value;

    if (!username || !password) {
        tampilkanPesanLogin("Username dan password harus diisi.");
        return;
    }

    btnLogin.disabled = true;
    btnLogin.textContent = "Memproses...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Login gagal.");
        }

        token = data.access_token;

        sessionStorage.setItem("autoprime_token", token);

        passwordLogin.value = "";

        perbaruiTampilanLogin();

        tampilkanPesanLogin("Login berhasil. Selamat datang!", "success");

        await muatDataMobil();

    } catch (error) {
        tampilkanPesanLogin(
            error.message || "Tidak dapat terhubung ke server."
        );
    } finally {
        btnLogin.disabled = false;
        btnLogin.textContent = "Login";
    }
}

btnLogin.addEventListener("click", loginAdmin);

passwordLogin.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        loginAdmin();
    }
});

// ==========================================
// LOGOUT
// ==========================================

function logoutAdmin() {
    token = null;

    sessionStorage.removeItem("autoprime_token");

    perbaruiTampilanLogin();

    resetForm();

    tampilkanTabelKosong();

    totalJenis.textContent = "0";
    totalUnit.textContent = "0";

    tampilkanPesanLogin("Kamu sudah logout.", "success");
}

btnLogout.addEventListener("click", logoutAdmin);

// ==========================================
// TAMPILAN LOGIN
// ==========================================

function perbaruiTampilanLogin() {
    if (token) {
        loginForm.hidden = true;
        btnLogout.hidden = false;

        statusLogin.textContent = "Admin Aktif";
        keteranganLogin.textContent =
            "Kamu sudah login dan dapat mengelola stok mobil.";
    } else {
        loginForm.hidden = false;
        btnLogout.hidden = true;

        statusLogin.textContent = "Login Admin";
        keteranganLogin.textContent =
            "Login untuk mengelola stok mobil.";
    }
}

// ==========================================
// FORMAT RUPIAH
// ==========================================

function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka || 0);
}

// ==========================================
// MENAMPILKAN TABEL KOSONG
// ==========================================

function tampilkanTabelKosong(teks = "Belum ada data mobil.") {
    tabelMobil.innerHTML = "";

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 7;
    cell.className = "text-center text-muted py-4";
    cell.textContent = teks;

    row.appendChild(cell);
    tabelMobil.appendChild(row);
}

// ==========================================
// READ - GET SEMUA MOBIL
// ==========================================

async function muatDataMobil() {
    try {
        const response = await fetch(`${API_URL}/items`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Gagal mengambil data.");
        }

        daftarMobil = data.items || [];

        tampilkanDataMobil();
        hitungRingkasan();

    } catch (error) {
        tampilkanTabelKosong("Gagal mengambil data dari server.");

        tampilkanPesan(
            error.message || "Tidak dapat terhubung ke backend.",
            "danger"
        );
    }
}

// ==========================================
// MENAMPILKAN DATA MOBIL
// ==========================================

function tampilkanDataMobil() {
    tabelMobil.innerHTML = "";

    if (daftarMobil.length === 0) {
        tampilkanTabelKosong();
        return;
    }

    daftarMobil.forEach((mobil) => {
        const row = document.createElement("tr");

        const dataKolom = [
            mobil.item_id,
            mobil.name || "-",
            mobil.brand || "-",
            mobil.year || "-",
            formatRupiah(mobil.price),
            mobil.stock ?? 0
        ];

        dataKolom.forEach((isi) => {
            const cell = document.createElement("td");
            cell.textContent = isi;
            row.appendChild(cell);
        });

        // KOLOM AKSI
        const aksi = document.createElement("td");

        const tombolEdit = document.createElement("button");
        tombolEdit.className = "btn btn-sm btn-outline-primary me-2";
        tombolEdit.textContent = "Edit";

        tombolEdit.addEventListener("click", () => {
            editMobil(mobil.item_id);
        });

        const tombolHapus = document.createElement("button");
        tombolHapus.className = "btn btn-sm btn-outline-danger";
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", () => {
            hapusMobil(mobil.item_id);
        });

        aksi.appendChild(tombolEdit);
        aksi.appendChild(tombolHapus);

        row.appendChild(aksi);

        tabelMobil.appendChild(row);
    });
}

// ==========================================
// RINGKASAN STOK
// ==========================================

function hitungRingkasan() {
    const jumlahJenis = daftarMobil.length;

    const jumlahUnit = daftarMobil.reduce(
        (total, mobil) => total + Number(mobil.stock || 0),
        0
    );

    totalJenis.textContent = jumlahJenis;
    totalUnit.textContent = jumlahUnit;
}

// ==========================================
// RESET FORM
// ==========================================

function resetForm() {
    formMobil.reset();

    itemId.value = "";

    formTitle.textContent = "Tambah Mobil";

    btnSimpan.innerHTML =
        '<i class="bi bi-save me-2"></i>Simpan Mobil';

    btnBatal.hidden = true;
}

// ==========================================
// CREATE - POST TAMBAH MOBIL
// ==========================================

formMobil.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!token) {
        tampilkanPesan("Silakan login terlebih dahulu.", "warning");
        return;
    }

    const mobil = {
        name: namaMobil.value.trim(),
        brand: merekMobil.value.trim(),
        year: Number(tahunMobil.value),
        price: Number(hargaMobil.value),
        stock: Number(stokMobil.value),
        description: deskripsiMobil.value.trim()
    };

    if (
        !mobil.name ||
        !mobil.brand ||
        !Number.isInteger(mobil.year) ||
        !Number.isFinite(mobil.price) ||
        mobil.price < 0 ||
        !Number.isInteger(mobil.stock) ||
        mobil.stock < 0
    ) {
        tampilkanPesan("Periksa kembali data mobil.", "warning");
        return;
    }

    const sedangEdit = itemId.value !== "";

    try {
        let id = itemId.value;

        if (!sedangEdit) {
            const idTerbesar = daftarMobil.reduce(
                (maks, mobil) => Math.max(maks, Number(mobil.item_id)),
                0
            );

            id = idTerbesar + 1;
        }

        const url = `${API_URL}/items/${id}`;

        const response = await fetch(url, {
            method: sedangEdit ? "PUT" : "POST",
            headers: getHeaders(),
            body: JSON.stringify(mobil)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Gagal menyimpan mobil.");
        }

        tampilkanPesan(
            sedangEdit
                ? "Data mobil berhasil diperbarui."
                : "Mobil berhasil ditambahkan.",
            "success"
        );

        resetForm();

        await muatDataMobil();

    } catch (error) {
        tampilkanPesan(
            error.message || "Terjadi kesalahan.",
            "danger"
        );
    }
});

// ==========================================
// UPDATE - EDIT MOBIL
// ==========================================

function editMobil(id) {
    const mobil = daftarMobil.find(
        (item) => Number(item.item_id) === Number(id)
    );

    if (!mobil) {
        tampilkanPesan("Data mobil tidak ditemukan.", "danger");
        return;
    }

    if (!token) {
        tampilkanPesan("Silakan login terlebih dahulu.", "warning");
        return;
    }

    itemId.value = mobil.item_id;

    namaMobil.value = mobil.name || "";
    merekMobil.value = mobil.brand || "";
    tahunMobil.value = mobil.year || "";
    hargaMobil.value = mobil.price || "";
    stokMobil.value = mobil.stock ?? 0;
    deskripsiMobil.value = mobil.description || "";

    formTitle.textContent = "Edit Data Mobil";

    btnSimpan.innerHTML =
        '<i class="bi bi-pencil-square me-2"></i>Perbarui Mobil';

    btnBatal.hidden = false;

    formMobil.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ==========================================
// BATAL EDIT
// ==========================================

btnBatal.addEventListener("click", resetForm);

// ==========================================
// DELETE - HAPUS MOBIL
// ==========================================

async function hapusMobil(id) {
    if (!token) {
        tampilkanPesan("Silakan login terlebih dahulu.", "warning");
        return;
    }

    const mobil = daftarMobil.find(
        (item) => Number(item.item_id) === Number(id)
    );

    const nama = mobil ? mobil.name : "mobil ini";

    const yakin = confirm(
        `Apakah kamu yakin ingin menghapus ${nama}?`
    );

    if (!yakin) return;

    try {
        const response = await fetch(`${API_URL}/items/${id}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Gagal menghapus mobil.");
        }

        if (Number(itemId.value) === Number(id)) {
            resetForm();
        }

        tampilkanPesan("Mobil berhasil dihapus.", "success");

        await muatDataMobil();

    } catch (error) {
        tampilkanPesan(
            error.message || "Terjadi kesalahan.",
            "danger"
        );
    }
}

// ==========================================
// TOMBOL REFRESH
// ==========================================

async function refreshData() {
    await muatDataMobil();
}

// ==========================================
// JALANKAN SAAT HALAMAN DIBUKA
// ==========================================

perbaruiTampilanLogin();
muatDataMobil();
