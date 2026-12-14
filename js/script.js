/* =====================================
   FRESHWASH LAUNDRY
   JavaScript, jQuery, DOM & AJAX
===================================== */

// Menunggu halaman selesai dimuat
$(document).ready(function () {

    // =================================
    // 1. DEKLARASI VARIABEL DAN ARRAY
    // =================================

    let daftarLayanan = [];
    let daftarPesanan = JSON.parse(
        localStorage.getItem("freshwashPesanan")
    ) || [];

    const orderForm = document.getElementById("order-form");
    const serviceList = document.getElementById("service-list");
    const priceList = document.getElementById("price-list");
    const orderList = document.getElementById("order-list");
    const serviceSelect = document.getElementById("customer-service");

    // Membuat elemen notifikasi
    const notification = document.createElement("div");
    notification.id = "notification";
    notification.className = "notification";
    notification.style.display = "none";
    document.body.appendChild(notification);

    // Membuat informasi estimasi dan total harga
    const orderPreview = document.createElement("div");
    orderPreview.id = "order-preview";
    orderPreview.className = "order-preview";

    document.querySelector(".order-container")
        .insertBefore(orderPreview, orderForm);

    // =================================
    // 2. FUNGSI NOTIFIKASI
    // =================================

    function tampilkanNotifikasi(pesan, tipe = "success") {
        $("#notification")
            .stop(true, true)
            .removeClass("success error")
            .addClass(tipe)
            .text(pesan)
            .fadeIn(300);

        setTimeout(function () {
            $("#notification").fadeOut(400);
        }, 3000);
    }

    // =================================
    // 3. MENGAMBIL DATA MENGGUNAKAN AJAX
    // =================================

    function muatDataLayanan() {

        $("#service-list").html(
            "<p>Memuat data layanan...</p>"
        );

        $.ajax({
            url: "data/layanan.json",
            method: "GET",
            dataType: "json",

            success: function (data) {

                daftarLayanan = data;

                tampilkanLayanan();
                tampilkanHarga();
                isiPilihanLayanan();

                $("#service-list").append(
                    $("<p>").addClass("load-success")
                    .text("Data layanan berhasil dimuat.")
                );

            },

            error: function () {

                $("#service-list").text(
                    "Maaf, data layanan gagal dimuat."
                );

                tampilkanNotifikasi(
                    "Gagal mengambil data layanan. Periksa file JSON.",
                    "error"
                );
            }
        });
    }

    // =================================
    // 4. MENAMPILKAN KARTU LAYANAN
    // =================================

    function tampilkanLayanan() {

        serviceList.innerHTML = "";

        // Menghubungkan ID layanan dengan file gambar di assets/images
        const gambarLayanan = {
            1: "cuci-reguler.jpg",
            2: "cuci-express.jpg",
            3: "cuci-setrika.jpg",
            4: "setrika-saja.jpg",
            5: "cuci-bed-cover.jpg",
            6: "cuci-sepatu.jpg"
        };

        daftarLayanan.forEach(function (layanan) {

            const card = document.createElement("article");
            card.className = "service-card";

            // Membuat gambar untuk setiap kartu layanan
            const gambar = document.createElement("img");
            gambar.className = "service-image";
            gambar.src = "assets/images/" + gambarLayanan[layanan.id];
            gambar.alt = "Layanan " + layanan.nama;
            gambar.loading = "lazy";

            const judul = document.createElement("h3");
            judul.textContent = layanan.nama;

            const deskripsi = document.createElement("p");
            deskripsi.textContent = layanan.deskripsi;

            const harga = document.createElement("p");
            harga.className = "service-price";
            harga.textContent =
                "Rp " + layanan.harga.toLocaleString("id-ID") + " / Kg";

            const estimasi = document.createElement("p");
            estimasi.textContent =
                "Estimasi: " + layanan.estimasi;

            const detail = document.createElement("p");
            detail.className = "service-detail";
            detail.textContent =
                "Kategori layanan: " + layanan.kategori;
            detail.style.display = "none";

            const tombol = document.createElement("button");
            tombol.type = "button";
            tombol.className = "detail-button";
            tombol.textContent = "Lihat Detail";

            card.append(
                gambar,
                judul,
                deskripsi,
                harga,
                estimasi,
                detail,
                tombol
            );

            $("#service-list").append(card);
        });
    }

    // =================================
    // 5. MENAMPILKAN DAFTAR HARGA
    // =================================

    function tampilkanHarga() {

        priceList.innerHTML = "";

        const table = document.createElement("table");
        table.className = "price-table";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["No", "Nama Layanan", "Harga / Kg", "Estimasi"]
            .forEach(function (judul) {
                const th = document.createElement("th");
                th.textContent = judul;
                headerRow.appendChild(th);
            });

        thead.appendChild(headerRow);

        const tbody = document.createElement("tbody");

        daftarLayanan.forEach(function (layanan, index) {

            const row = document.createElement("tr");

            const data = [
                index + 1,
                layanan.nama,
                "Rp " + layanan.harga.toLocaleString("id-ID"),
                layanan.estimasi
            ];

            data.forEach(function (isi) {
                const td = document.createElement("td");
                td.textContent = isi;
                row.appendChild(td);
            });

            tbody.appendChild(row);
        });

        table.append(thead, tbody);
        $("#price-list").append(table);
    }

    // =================================
    // 6. MENGISI PILIHAN LAYANAN
    // =================================

    function isiPilihanLayanan() {

        serviceSelect.innerHTML =
            '<option value="">Pilih layanan</option>';

        daftarLayanan.forEach(function (layanan) {

            const option = document.createElement("option");

            option.value = layanan.id;
            option.textContent = layanan.nama;

            serviceSelect.appendChild(option);
        });
    }

    // =================================
    // 7. MENCARI LAYANAN BERDASARKAN ID
    // =================================

    function cariLayanan(id) {

        return daftarLayanan.find(function (layanan) {
            return layanan.id === Number(id);
        });
    }

    // =================================
    // 8. MENGHITUNG TOTAL HARGA
    // =================================

    function hitungTotal() {

        const idLayanan = $("#customer-service").val();
        const berat = Number($("#customer-weight").val());

        const layanan = cariLayanan(idLayanan);

        if (!layanan || berat <= 0) {
            $("#order-preview").text(
                "Pilih layanan dan masukkan berat cucian untuk melihat estimasi biaya."
            );
            return;
        }

        const total = layanan.harga * berat;

        $("#order-preview").html(
            "<strong>Estimasi Pengerjaan:</strong> " +
            layanan.estimasi +
            "<br><strong>Estimasi Total Harga:</strong> Rp " +
            total.toLocaleString("id-ID")
        );
    }

    // Event change dan input untuk menghitung harga
    $("#customer-service").on("change", hitungTotal);
    $("#customer-weight").on("input", hitungTotal);

    // =================================
    // 9. MENYIMPAN DATA KE LOCALSTORAGE
    // =================================

    function simpanPesanan() {

        localStorage.setItem(
            "freshwashPesanan",
            JSON.stringify(daftarPesanan)
        );
    }

    // =================================
    // 10. MENAMPILKAN DAFTAR PESANAN
    // =================================

    function tampilkanPesanan() {

        orderList.innerHTML = "";

        if (daftarPesanan.length === 0) {

            $("#order-list").text(
                "Belum ada pesanan laundry."
            );

            return;
        }

        const table = document.createElement("table");
        table.className = "order-table";

        const thead = document.createElement("thead");
        const header = document.createElement("tr");

        [
            "No",
            "Nama Pelanggan",
            "Layanan",
            "Berat",
            "Total Harga",
            "Tanggal",
            "Aksi"
        ].forEach(function (judul) {

            const th = document.createElement("th");
            th.textContent = judul;
            header.appendChild(th);
        });

        thead.appendChild(header);

        const tbody = document.createElement("tbody");

        daftarPesanan.forEach(function (pesanan, index) {

            const row = document.createElement("tr");

            const isi = [
                index + 1,
                pesanan.nama,
                pesanan.layanan,
                pesanan.berat + " Kg",
                "Rp " + pesanan.total.toLocaleString("id-ID"),
                pesanan.tanggal
            ];

            isi.forEach(function (nilai) {

                const td = document.createElement("td");
                td.textContent = nilai;
                row.appendChild(td);
            });

            const aksi = document.createElement("td");

            const tombolHapus = document.createElement("button");
            tombolHapus.type = "button";
            tombolHapus.className = "delete-button";
            tombolHapus.dataset.id = pesanan.id;
            tombolHapus.textContent = "Hapus";

            aksi.appendChild(tombolHapus);
            row.appendChild(aksi);

            tbody.appendChild(row);
        });

        table.append(thead, tbody);
        $("#order-list").append(table);
    }

    // =================================
    // 11. VALIDASI DAN SUBMIT FORM
    // =================================

    orderForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const nama = $("#customer-name").val().trim();
        const telepon = $("#customer-phone").val().trim();
        const idLayanan = $("#customer-service").val();
        const berat = Number($("#customer-weight").val());
        const tanggal = $("#customer-date").val();
        const alamat = $("#customer-address").val().trim();
        const catatan = $("#customer-note").val().trim();

        const layanan = cariLayanan(idLayanan);

        // Validasi nama
        if (nama.length < 3) {
            tampilkanNotifikasi(
                "Nama harus diisi minimal 3 karakter.",
                "error"
            );
            return;
        }

        // Validasi nomor telepon
        if (!/^[0-9]{10,15}$/.test(telepon)) {
            tampilkanNotifikasi(
                "Nomor telepon harus terdiri dari 10-15 angka.",
                "error"
            );
            return;
        }

        // Validasi layanan
        if (!layanan) {
            tampilkanNotifikasi(
                "Silakan pilih jenis layanan.",
                "error"
            );
            return;
        }

        // Validasi berat
        if (!Number.isFinite(berat) || berat <= 0) {
            tampilkanNotifikasi(
                "Berat cucian harus lebih dari 0 Kg.",
                "error"
            );
            return;
        }

        // Validasi tanggal
        const hariIni = new Date();
        hariIni.setHours(0, 0, 0, 0);

        const tanggalPesanan = new Date(tanggal + "T00:00:00");

        if (!tanggal || tanggalPesanan < hariIni) {
            tampilkanNotifikasi(
                "Tanggal pemesanan tidak boleh kosong atau tanggal lampau.",
                "error"
            );
            return;
        }

        // Validasi alamat
        if (alamat.length < 5) {
            tampilkanNotifikasi(
                "Alamat harus diisi dengan benar.",
                "error"
            );
            return;
        }

        // Menghitung total
        const total = layanan.harga * berat;

        // Membuat objek pesanan
        const pesananBaru = {
            id: Date.now(),
            nama: nama,
            telepon: telepon,
            layanan: layanan.nama,
            berat: berat,
            total: total,
            estimasi: layanan.estimasi,
            tanggal: tanggal,
            alamat: alamat,
            catatan: catatan
        };

        // Menambahkan data ke array
        daftarPesanan.push(pesananBaru);

        // Menyimpan data
        simpanPesanan();

        // Memperbarui tampilan
        tampilkanPesanan();

        // Mengosongkan form
        orderForm.reset();

        $("#order-preview").text(
            "Pilih layanan dan masukkan berat cucian untuk melihat estimasi biaya."
        );

        tampilkanNotifikasi(
            "Pemesanan berhasil! Terima kasih telah menggunakan FreshWash Laundry."
        );

        // Mengarahkan pengguna ke daftar pesanan
        document.getElementById("daftar-pesanan")
            .scrollIntoView({ behavior: "smooth" });
    });

    // =================================
    // 12. MENGHAPUS PESANAN
    // =================================

    // Menggunakan event delegation jQuery
    // karena tombol dibuat secara dinamis

    $("#order-list").on("click", ".delete-button", function () {

        const id = Number($(this).attr("data-id"));

        daftarPesanan = daftarPesanan.filter(
            function (pesanan) {
                return pesanan.id !== id;
            }
        );

        simpanPesanan();

        // Efek menghilangkan elemen
        $(this).closest("tr").fadeOut(300, function () {

            // Menghapus baris pesanan dari DOM setelah animasi selesai
            $(this).remove();

            // Memperbarui nomor urut dan tampilan daftar pesanan
            tampilkanPesanan();

            tampilkanNotifikasi(
                "Pesanan berhasil dihapus."
            );
        });
    });

    // =================================
    // 13. EVENT JQUERY DAN EFEK TAMPILAN
    // =================================

    // Click: menampilkan atau menyembunyikan detail
    $("#service-list").on(
        "click",
        ".detail-button",
        function () {

            $(this)
                .siblings(".service-detail")
                .slideToggle(300);

        }
    );

    // Mouseenter: efek saat kursor berada di kartu
    $("#service-list").on(
        "mouseenter",
        ".service-card",
        function () {

            $(this).css(
                "border-color",
                "#2385df"
            );

        }
    );

    // Mouseleave: mengembalikan tampilan kartu
    $("#service-list").on(
        "mouseleave",
        ".service-card",
        function () {

            $(this).css(
                "border-color",
                "#e7f0f8"
            );

        }
    );

    // =================================
    // 14. INISIALISASI WEBSITE
    // =================================

    // Menampilkan tanggal minimum hari ini
    const inputTanggal = document.getElementById("customer-date");

    const sekarang = new Date();
    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");

    inputTanggal.min = `${tahun}-${bulan}-${hari}`;

    // Memuat data JSON
    muatDataLayanan();

    // Menampilkan pesanan yang tersimpan
    tampilkanPesanan();

});
