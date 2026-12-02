// ================= INISIALISASI DATA & LOCALSTORAGE =================
const STORAGE_KEYS = {
    BARANG: 'inventrack_barang',
    MASUK: 'inventrack_masuk',
    KELUAR: 'inventrack_keluar'
};

// Data awal (contoh) jika LocalStorage masih kosong
const DEFAULT_DATA = {
    barang: [
        { id: '1', kode: 'ELK-001', nama: 'Laptop Asus VivoBook 14', kategori: 'Elektronik', stok: 12, satuan: 'Unit', lokasi: 'Rak A-01', tanggal: '2026-11-20' },
        { id: '2', kode: 'ELK-002', nama: 'Mouse Wireless Logitech M185', kategori: 'Elektronik', stok: 4, satuan: 'Pcs', lokasi: 'Rak A-02', tanggal: '2026-11-22' },
        { id: '3', kode: 'ATK-001', nama: 'Kertas HVS A4 80gr Sinar Dunia', kategori: 'ATK', stok: 35, satuan: 'Rim', lokasi: 'Rak B-01', tanggal: '2026-11-25' },
        { id: '4', kode: 'FRN-001', nama: 'Kursi Kerja Ergonomis', kategori: 'Furnitur', stok: 3, satuan: 'Unit', lokasi: 'Gudang Lt. 2', tanggal: '2026-11-28' },
        { id: '5', kode: 'LOG-001', nama: 'Lakban Bening 2 Inch', kategori: 'Logistik', stok: 20, satuan: 'Roll', lokasi: 'Rak C-03', tanggal: '2026-12-01' }
    ],
    masuk: [
        { id: 'm1', barangId: '1', kode: 'ELK-001', nama: 'Laptop Asus VivoBook 14', jumlah: 5, tanggal: '2026-11-25', keterangan: 'Restock pengadaan kantor' },
        { id: 'm2', barangId: '3', kode: 'ATK-001', nama: 'Kertas HVS A4 80gr Sinar Dunia', jumlah: 20, tanggal: '2026-11-28', keterangan: 'Pembelian rutin bulanan' }
    ],
    keluar: [
        { id: 'k1', barangId: '2', kode: 'ELK-002', nama: 'Mouse Wireless Logitech M185', jumlah: 3, tanggal: '2026-11-29', keterangan: 'Distribusi staf baru IT' },
        { id: 'k2', barangId: '4', kode: 'FRN-001', nama: 'Kursi Kerja Ergonomis', jumlah: 2, tanggal: '2026-12-01', keterangan: 'Ruang rapat lantai 1' }
    ]
};

let dataBarang = [];
let dataMasuk = [];
let dataKeluar = [];

// Muat data dari LocalStorage
function loadData() {
    const savedBarang = localStorage.getItem(STORAGE_KEYS.BARANG);
    const savedMasuk = localStorage.getItem(STORAGE_KEYS.MASUK);
    const savedKeluar = localStorage.getItem(STORAGE_KEYS.KELUAR);

    if (!savedBarang) {
        dataBarang = [...DEFAULT_DATA.barang];
        dataMasuk = [...DEFAULT_DATA.masuk];
        dataKeluar = [...DEFAULT_DATA.keluar];
        saveData();
    } else {
        dataBarang = JSON.parse(savedBarang);
        dataMasuk = savedMasuk ? JSON.parse(savedMasuk) : [];
        dataKeluar = savedKeluar ? JSON.parse(savedKeluar) : [];
    }
}

// Simpan data ke LocalStorage
function saveData() {
    localStorage.setItem(STORAGE_KEYS.BARANG, JSON.stringify(dataBarang));
    localStorage.setItem(STORAGE_KEYS.MASUK, JSON.stringify(dataMasuk));
    localStorage.setItem(STORAGE_KEYS.KELUAR, JSON.stringify(dataKeluar));
}

// ================= UTILITAS UI =================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3200);
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function formatDateIndo(dateStr) {
    if (!dateStr) return '-';
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
}

// ================= NAVIGASI & SIDEBAR =================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-section');
    const pageTitle = document.getElementById('pageTitle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    const titleMap = {
        dashboard: 'Dashboard',
        barang: 'Data Barang',
        masuk: 'Barang Masuk',
        keluar: 'Barang Keluar',
        laporan: 'Laporan Inventaris'
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-page');

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            pages.forEach(p => p.classList.remove('active'));
            document.getElementById(`page-${target}`).classList.add('active');

            pageTitle.textContent = titleMap[target] || 'InvenTrack';

            // Tutup sidebar di layar mobile
            sidebar.classList.remove('open');
            overlay.classList.remove('active');

            refreshAllViews();
        });
    });

    // Mobile Menu Toggle
    document.getElementById('menuToggle').addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('active');
    });

    document.getElementById('closeSidebarBtn').addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    });

    overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    });
}

// ================= A. RENDER DASHBOARD =================
function renderDashboard() {
    const totalJenis = dataBarang.length;
    const totalStok = dataBarang.reduce((sum, item) => sum + Number(item.stok), 0);
    const totalMasuk = dataMasuk.reduce((sum, item) => sum + Number(item.jumlah), 0);
    const totalKeluar = dataKeluar.reduce((sum, item) => sum + Number(item.jumlah), 0);

    document.getElementById('statTotalJenis').textContent = totalJenis;
    document.getElementById('statTotalStok').textContent = totalStok;
    document.getElementById('statTotalMasuk').textContent = totalMasuk;
    document.getElementById('statTotalKeluar').textContent = totalKeluar;

    // Tabel Stok Menipis (<= 5)
    const lowStockItems = dataBarang.filter(item => Number(item.stok) <= 5);
    const lowStockBody = document.getElementById('lowStockTableBody');
    lowStockBody.innerHTML = '';

    if (lowStockItems.length === 0) {
        lowStockBody.innerHTML = `<tr><td colspan="4" class="text-muted">Semua stok barang dalam kondisi aman.</td></tr>`;
    } else {
        lowStockItems.forEach(item => {
            lowStockBody.innerHTML += `
                <tr>
                    <td><strong>${item.kode}</strong></td>
                    <td>${item.nama}</td>
                    <td><span class="badge badge-danger">${item.stok} ${item.satuan}</span></td>
                    <td>${item.lokasi}</td>
                </tr>
            `;
        });
    }

    // Ringkasan Aktivitas Terbaru (Gabungan Masuk & Keluar)
    const activities = [
        ...dataMasuk.map(m => ({ ...m, jenis: 'MASUK' })),
        ...dataKeluar.map(k => ({ ...k, jenis: 'KELUAR' }))
    ].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 6);

    const activityList = document.getElementById('recentActivityList');
    activityList.innerHTML = '';

    if (activities.length === 0) {
        activityList.innerHTML = `<li class="text-muted">Belum ada aktivitas transaksi.</li>`;
    } else {
        activities.forEach(act => {
            const isMasuk = act.jenis === 'MASUK';
            activityList.innerHTML += `
                <li class="activity-item">
                    <div class="activity-dot ${isMasuk ? 'dot-in' : 'dot-out'}">
                        <i class="fa-solid ${isMasuk ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
                    </div>
                    <div class="activity-content">
                        <p><strong>${isMasuk ? 'Barang Masuk' : 'Barang Keluar'}:</strong> ${act.nama} (${isMasuk ? '+' : '-'}${act.jumlah})</p>
                        <small>${formatDateIndo(act.tanggal)} &bull; ${act.keterangan}</small>
                    </div>
                </li>
            `;
        });
    }
}

// ================= B. DATA BARANG (CRUD, SEARCH, FILTER) =================
function renderBarangTable() {
    const keyword = document.getElementById('searchBarang').value.toLowerCase();
    const kategoriFilter = document.getElementById('filterKategori').value;
    const tbody = document.getElementById('barangTableBody');
    tbody.innerHTML = '';

    const filtered = dataBarang.filter(item => {
        const matchKeyword = item.kode.toLowerCase().includes(keyword) || item.nama.toLowerCase().includes(keyword);
        const matchKategori = kategoriFilter === '' || item.kategori === kategoriFilter;
        return matchKeyword && matchKategori;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-muted">Data barang tidak ditemukan.</td></tr>`;
        return;
    }

    filtered.forEach(item => {
        const badgeClass = Number(item.stok) <= 5 ? 'badge-danger' : 'badge-success';
        tbody.innerHTML += `
            <tr>
                <td><strong>${item.kode}</strong></td>
                <td>${item.nama}</td>
                <td><span class="badge badge-info">${item.kategori}</span></td>
                <td><span class="badge ${badgeClass}">${item.stok}</span></td>
                <td>${item.satuan}</td>
                <td>${item.lokasi}</td>
                <td>${formatDateIndo(item.tanggal)}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-warning btn-sm" onclick="openEditBarang('${item.id}')" title="Edit">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteBarang('${item.id}')" title="Hapus">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

function initBarangCRUD() {
    const modal = document.getElementById('modalBarang');
    const form = document.getElementById('formDataBarang');

    document.getElementById('btnOpenModalTambah').addEventListener('click', () => {
        form.reset();
        document.getElementById('editModeId').value = '';
        document.getElementById('modalBarangTitle').textContent = 'Tambah Barang Baru';
        document.getElementById('inputTanggal').value = getTodayDate();
        document.getElementById('inputStok').disabled = false;
        modal.classList.add('active');
    });

    const closeModal = () => modal.classList.remove('active');
    document.getElementById('btnCloseModalBarang').addEventListener('click', closeModal);
    document.getElementById('btnCancelModalBarang').addEventListener('click', closeModal);

    // Simpan Tambah / Edit Barang
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('editModeId').value;
        const kode = document.getElementById('inputKode').value.trim().toUpperCase();
        const nama = document.getElementById('inputNama').value.trim();
        const kategori = document.getElementById('inputKategori').value;
        const stok = parseInt(document.getElementById('inputStok').value, 10);
        const satuan = document.getElementById('inputSatuan').value.trim();
        const lokasi = document.getElementById('inputLokasi').value.trim();
        const tanggal = document.getElementById('inputTanggal').value;

        // Cek duplikasi kode barang
        const isDuplicateKode = dataBarang.some(b => b.kode.toUpperCase() === kode && b.id !== editId);
        if (isDuplicateKode) {
            showToast(`Kode barang "${kode}" sudah digunakan!`, 'error');
            return;
        }

        if (editId) {
            const index = dataBarang.findIndex(b => b.id === editId);
            if (index !== -1) {
                dataBarang[index] = { ...dataBarang[index], kode, nama, kategori, stok, satuan, lokasi, tanggal };
                showToast('Data barang berhasil diperbarui.');
            }
        } else {
            const newItem = {
                id: Date.now().toString(),
                kode,
                nama,
                kategori,
                stok,
                satuan,
                lokasi,
                tanggal
            };
            dataBarang.push(newItem);
            showToast('Barang baru berhasil ditambahkan.');
        }

        saveData();
        closeModal();
        refreshAllViews();
    });

    // Pencarian dan Filter
    document.getElementById('searchBarang').addEventListener('input', renderBarangTable);
    document.getElementById('filterKategori').addEventListener('change', renderBarangTable);
}

window.openEditBarang = function(id) {
    const item = dataBarang.find(b => b.id === id);
    if (!item) return;

    document.getElementById('editModeId').value = item.id;
    document.getElementById('modalBarangTitle').textContent = 'Edit Data Barang';
    document.getElementById('inputKode').value = item.kode;
    document.getElementById('inputNama').value = item.nama;
    document.getElementById('inputKategori').value = item.kategori;
    document.getElementById('inputStok').value = item.stok;
    document.getElementById('inputSatuan').value = item.satuan;
    document.getElementById('inputLokasi').value = item.lokasi;
    document.getElementById('inputTanggal').value = item.tanggal;

    document.getElementById('modalBarang').classList.add('active');
};

window.deleteBarang = function(id) {
    const item = dataBarang.find(b => b.id === id);
    if (!item) return;

    if (confirm(`Yakin ingin menghapus barang "${item.nama}" (${item.kode})?`)) {
        dataBarang = dataBarang.filter(b => b.id !== id);
        saveData();
        showToast('Barang berhasil dihapus.');
        refreshAllViews();
    }
};

// ================= C & D. BARANG MASUK & KELUAR =================
function populateBarangDropdowns() {
    const selectMasuk = document.getElementById('masukPilihBarang');
    const selectKeluar = document.getElementById('keluarPilihBarang');

    const optionsHTML = `<option value="">-- Pilih Kode / Nama Barang --</option>` +
        dataBarang.map(b => `<option value="${b.id}">${b.kode} - ${b.nama} (Stok: ${b.stok} ${b.satuan})</option>`).join('');

    selectMasuk.innerHTML = optionsHTML;
    selectKeluar.innerHTML = optionsHTML;
}

function initTransaksi() {
    // Set tanggal hari ini secara default
    document.getElementById('masukTanggal').value = getTodayDate();
    document.getElementById('keluarTanggal').value = getTodayDate();

    // Auto-fill detail barang pada Form Barang Masuk
    document.getElementById('masukPilihBarang').addEventListener('change', function() {
        const barang = dataBarang.find(b => b.id === this.value);
        document.getElementById('masukKode').value = barang ? barang.kode : '';
        document.getElementById('masukStokSaatIni').value = barang ? `${barang.stok} ${barang.satuan}` : '';
    });

    // Auto-fill detail barang pada Form Barang Keluar
    document.getElementById('keluarPilihBarang').addEventListener('change', function() {
        const barang = dataBarang.find(b => b.id === this.value);
        document.getElementById('keluarKode').value = barang ? barang.kode : '';
        document.getElementById('keluarStokTersedia').value = barang ? `${barang.stok} ${barang.satuan}` : '';
    });

    // Submit Barang Masuk
    document.getElementById('formBarangMasuk').addEventListener('submit', function(e) {
        e.preventDefault();
        const barangId = document.getElementById('masukPilihBarang').value;
        const jumlah = parseInt(document.getElementById('masukJumlah').value, 10);
        const tanggal = document.getElementById('masukTanggal').value;
        const keterangan = document.getElementById('masukKeterangan').value.trim();

        const barangIndex = dataBarang.findIndex(b => b.id === barangId);
        if (barangIndex === -1 || jumlah <= 0) {
            showToast('Pilih barang dan masukkan jumlah yang valid.', 'error');
            return;
        }

        // Tambah stok otomatis
        dataBarang[barangIndex].stok = Number(dataBarang[barangIndex].stok) + jumlah;

        // Catat riwayat masuk
        dataMasuk.unshift({
            id: 'M-' + Date.now(),
            barangId,
            kode: dataBarang[barangIndex].kode,
            nama: dataBarang[barangIndex].nama,
            jumlah,
            tanggal,
            keterangan
        });

        saveData();
        this.reset();
        document.getElementById('masukTanggal').value = getTodayDate();
        document.getElementById('masukKode').value = '';
        document.getElementById('masukStokSaatIni').value = '';
        showToast(`Berhasil menambahkan ${jumlah} ${dataBarang[barangIndex].satuan} ke stok.`);
        refreshAllViews();
    });

    // Submit Barang Keluar
    document.getElementById('formBarangKeluar').addEventListener('submit', function(e) {
        e.preventDefault();
        const barangId = document.getElementById('keluarPilihBarang').value;
        const jumlah = parseInt(document.getElementById('keluarJumlah').value, 10);
        const tanggal = document.getElementById('keluarTanggal').value;
        const keterangan = document.getElementById('keluarKeterangan').value.trim();

        const barangIndex = dataBarang.findIndex(b => b.id === barangId);
        if (barangIndex === -1 || jumlah <= 0) {
            showToast('Pilih barang dan masukkan jumlah yang valid.', 'error');
            return;
        }

        const stokTersedia = Number(dataBarang[barangIndex].stok);

        // Validasi: Tidak boleh melebihi stok tersedia
        if (jumlah > stokTersedia) {
            showToast(`Gagal! Jumlah keluar (${jumlah}) melebihi stok tersedia (${stokTersedia}).`, 'error');
            return;
        }

        // Kurangi stok otomatis
        dataBarang[barangIndex].stok = stokTersedia - jumlah;

        // Catat riwayat keluar
        dataKeluar.unshift({
            id: 'K-' + Date.now(),
            barangId,
            kode: dataBarang[barangIndex].kode,
            nama: dataBarang[barangIndex].nama,
            jumlah,
            tanggal,
            keterangan
        });

        saveData();
        this.reset();
        document.getElementById('keluarTanggal').value = getTodayDate();
        document.getElementById('keluarKode').value = '';
        document.getElementById('keluarStokTersedia').value = '';
        showToast(`Berhasil mencatat pengeluaran ${jumlah} ${dataBarang[barangIndex].satuan}.`);
        refreshAllViews();
    });
}

function renderRiwayatTables() {
    const masukBody = document.getElementById('masukTableBody');
    masukBody.innerHTML = dataMasuk.length === 0
        ? `<tr><td colspan="5" class="text-muted">Belum ada data barang masuk.</td></tr>`
        : dataMasuk.map(m => `
            <tr>
                <td>${formatDateIndo(m.tanggal)}</td>
                <td><strong>${m.kode}</strong></td>
                <td>${m.nama}</td>
                <td><span class="badge badge-success">+${m.jumlah}</span></td>
                <td>${m.keterangan}</td>
            </tr>
        `).join('');

    const keluarBody = document.getElementById('keluarTableBody');
    keluarBody.innerHTML = dataKeluar.length === 0
        ? `<tr><td colspan="5" class="text-muted">Belum ada data barang keluar.</td></tr>`
        : dataKeluar.map(k => `
            <tr>
                <td>${formatDateIndo(k.tanggal)}</td>
                <td><strong>${k.kode}</strong></td>
                <td>${k.nama}</td>
                <td><span class="badge badge-danger">-${k.jumlah}</span></td>
                <td>${k.keterangan}</td>
            </tr>
        `).join('');
}

// ================= E. LAPORAN INVENTARIS =================
function renderLaporan() {
    const stokBody = document.getElementById('laporanStokBody');
    stokBody.innerHTML = dataBarang.length === 0
        ? `<tr><td colspan="7" class="text-muted">Tidak ada data barang.</td></tr>`
        : dataBarang.map((b, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${b.kode}</td>
                <td>${b.nama}</td>
                <td>${b.kategori}</td>
                <td>${b.lokasi}</td>
                <td><strong>${b.stok}</strong></td>
                <td>${b.satuan}</td>
            </tr>
        `).join('');

    const lapMasukBody = document.getElementById('laporanMasukBody');
    lapMasukBody.innerHTML = dataMasuk.length === 0
        ? `<tr><td colspan="6" class="text-muted">Tidak ada riwayat barang masuk.</td></tr>`
        : dataMasuk.map((m, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${formatDateIndo(m.tanggal)}</td>
                <td>${m.kode}</td>
                <td>${m.nama}</td>
                <td>+${m.jumlah}</td>
                <td>${m.keterangan}</td>
            </tr>
        `).join('');

    const lapKeluarBody = document.getElementById('laporanKeluarBody');
    lapKeluarBody.innerHTML = dataKeluar.length === 0
        ? `<tr><td colspan="6" class="text-muted">Tidak ada riwayat barang keluar.</td></tr>`
        : dataKeluar.map((k, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${formatDateIndo(k.tanggal)}</td>
                <td>${k.kode}</td>
                <td>${k.nama}</td>
                <td>-${k.jumlah}</td>
                <td>${k.keterangan}</td>
            </tr>
        `).join('');
}

// ================= SINKRONISASI SEMUA TAMPILAN =================
function refreshAllViews() {
    renderDashboard();
    renderBarangTable();
    populateBarangDropdowns();
    renderRiwayatTables();
    renderLaporan();
}

// ================= EVENT UTAMA SAAT HALAMAN DIMUAT =================
document.addEventListener('DOMContentLoaded', () => {
    // Tampilkan tanggal saat ini di Navbar
    const todayFormatted = new Date().toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    document.getElementById('currentDate').textContent = todayFormatted;

    loadData();
    initNavigation();
    initBarangCRUD();
    initTransaksi();
    refreshAllViews();

    // Tombol Cetak Laporan
    document.getElementById('btnPrintLaporan').addEventListener('click', () => {
        document.getElementById('printDate').textContent = todayFormatted;
        window.print();
    });

    // Tombol Reset Data Contoh
    document.getElementById('btnResetDemo').addEventListener('click', () => {
        if (confirm('Kembalikan data ke pengaturan awal contoh? Semua perubahan Anda saat ini akan diganti.')) {
            localStorage.removeItem(STORAGE_KEYS.BARANG);
            localStorage.removeItem(STORAGE_KEYS.MASUK);
            localStorage.removeItem(STORAGE_KEYS.KELUAR);
            loadData();
            refreshAllViews();
            showToast('Data contoh berhasil dimuat ulang.');
        }
    });
});