// =====================================================================
// tracker-shared.js
// Helper bersama untuk seluruh halaman Project Tracker (Vaskular,
// Non-Vaskular, Lain-lain, Paper, Grant Log, Feasibility, Overview).
// Data disimpan di localStorage browser (belum ada backend/database).
// Taruh file ini di ../assets/js/tracker-shared.js lalu load SEBELUM
// script inline di masing-masing halaman tracker.
// =====================================================================
(function (global) {
  var LS_PREFIX = 'rt_tracker_';

  var CATEGORIES = ['vaskular', 'non-vaskular', 'lain-lain', 'paper', 'grant', 'feasibility'];

  var CATEGORY_LABELS = {
    'vaskular': 'Vaskular',
    'non-vaskular': 'Non-Vaskular',
    'lain-lain': 'Lain-lain',
    'paper': 'Paper',
    'grant': 'Grant Log',
    'feasibility': 'Feasibility Study'
  };

  // ---------- Normalisasi status lintas kategori (untuk chart gabungan) ----------
  function normalizeStatus(status) {
    var s = (status || '').toLowerCase();
    if (['berjalan', 'penulisan', 'under revision', 'waiting', 'persiapan', 'ongoing', 'submitted'].indexOf(s) !== -1) return 'Berjalan';
    if (['selesai', 'accepted', 'published', 'completed'].indexOf(s) !== -1) return 'Selesai';
    if (['dibatalkan', 'rejected'].indexOf(s) !== -1) return 'Dibatalkan';
    return 'Lainnya'; // perencanaan, on hold, dll
  }

  // ---------- Baca / tulis localStorage ----------
  function getData(cat) {
    try {
      var raw = localStorage.getItem(LS_PREFIX + cat);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function setData(cat, arr) {
    try { localStorage.setItem(LS_PREFIX + cat, JSON.stringify(arr)); } catch (e) {}
  }

  function getAllData() {
    var all = [];
    CATEGORIES.forEach(function (cat) {
      getData(cat).forEach(function (item) {
        var withCat = Object.assign({}, item, { _cat: cat });
        all.push(withCat);
      });
    });
    return all;
  }

  function nextId(arr) {
    return arr.length ? Math.max.apply(null, arr.map(function (x) { return x.id; })) + 1 : 1;
  }

  // ---------- Field yang beda nama per kategori, diseragamkan untuk agregasi ----------
  function getJudul(item) { return item.studi || item.judul || ''; }
  function getTanggal(item) { return item.tanggal_entry || item.tanggal_submit || ''; }
  function getPiPj(item) {
    if (item._cat === 'vaskular' || item._cat === 'non-vaskular' || item._cat === 'lain-lain') {
      return item.peneliti_utama || item.pj || '';
    }
    return item.pj || item.peneliti_pj || '';
  }
  function getSponsor(item) {
    if (item._cat === 'vaskular' || item._cat === 'non-vaskular' || item._cat === 'lain-lain') return item.sponsor_cro || '';
    if (item._cat === 'paper') return item.kolaborator || '';
    if (item._cat === 'grant') return item.nama_grant || '';
    if (item._cat === 'feasibility') return item.cro || '';
    return '';
  }

  // ---------- Util umum ----------
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatTanggal(iso) {
    if (!iso) return '-';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function lastEntry(arr) {
    if (!arr || arr.length === 0) return null;
    return arr.slice().sort(function (a, b) { return new Date(b.tanggal) - new Date(a.tanggal); })[0];
  }

  function isAdmin() {
    return (localStorage.getItem('userRole') || 'viewer') === 'admin';
  }

  // ---------- Seed data awal (hanya kalau localStorage masih kosong) ----------
  function seedIfEmpty() {
    // Data asli diimpor dari tracker tim (per 2026-07-10).
    if (!localStorage.getItem(LS_PREFIX + 'vaskular')) {
      setData('vaskular',
    [
      { id: 1, tanggal_entry: '2025-01-02', studi: 'Global Stroke Outcomes: An international prospective observational study of management and outcomes in acute ischemic strokes caused by large vessel occlusion', peneliti_utama: 'dr. Beny Rilianto, Sp.N, M.Epid, Subsp. NIOO(K), M.Epid', sponsor_cro: 'GSO', pj: 'Bagas', status: 'Perencanaan', updates: [], notes: [] },
      { id: 2, tanggal_entry: '2025-01-02', studi: 'The Planetary Outcomes After Intracranial Haemorrhage Study (PLOT-ICH)', peneliti_utama: 'dr. Muhammad Kusdiansah, Sp.BS', sponsor_cro: 'PLOT-ICH', pj: 'Nadira', status: 'Persiapan', updates: [], notes: [] },
      { id: 3, tanggal_entry: '2026-04-28', studi: 'Studi Asosiasi Genom-Luas untuk Aneurisma Intrakranial pada Populasi Indonesia', peneliti_utama: 'dr. Beny Rilianto, Sp.N, M.Epid, Subsp. NIOO(K), M.Epid', sponsor_cro: 'BGSi', pj: 'Nadira', status: 'Perencanaan', updates: [], notes: [] },
      { id: 4, tanggal_entry: '2026-06-05', studi: 'Evaluasi Keamanan, Tolerabilitas, dan Efikasi UC-MSC dan Sekretome UC-MSC Pada Stroke Iskemik Fase Subakut', peneliti_utama: '', sponsor_cro: '', pj: 'Cita', status: 'Perencanaan', updates: [], notes: [{ tanggal: '2026-05-05', isi: 'Menunggu pertemuan dengan tim peneliti (Prof. Syahrul)' }, { tanggal: '2026-05-18', isi: 'Menunggu pertemuan dengan tim peneliti (Prof. Syahrul)' }, { tanggal: '2026-05-19', isi: 'Proposal dan PPT terbaru akan dikirim ke dr. Rusdi (UGM) -> dr. Yuli juga akan kontak pihak Prodia' }] },
      { id: 5, tanggal_entry: '2025-01-02', studi: 'Studi Asosiasi Genom-Luas untuk Stroke pada Populasi Indonesia', peneliti_utama: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', sponsor_cro: 'BGSi', pj: 'Lena/Nadira', status: 'Berjalan', updates: [], notes: [] },
      { id: 6, tanggal_entry: '2025-01-02', studi: 'Luaran Klinis pada Pasien Stroke Iskemik dengan Resistensi Clopidogrel dalam Satu Tahun setelah Rawat Inap', peneliti_utama: 'dr. Nugroho Harry Susanto, MKM, Ph.D', sponsor_cro: '', pj: 'Bagas', status: 'Berjalan', updates: [{ tanggal: '2026-01-02', isi: 'Respons 390/650. Rencana menghubungi ulang sekali lagi pasien-pasien yang LTF.' }, { tanggal: '2026-01-12', isi: 'Dari kohort 650, 390 sudah ada respons, 47 tidak sesuai kriteria, 213 belum ada respons (LTF). Mulai menghubungi ulang pasien LTF. Progress 0%.' }, { tanggal: '2026-02-02', isi: 'Pembagian follow-up sudah dilakukan, tinggal memulai' }, { tanggal: '2026-02-18', isi: 'Proses follow-up 213 pasien kohort awal yang belum ada respons + 350 pasien tambahan' }, { tanggal: '2026-03-02', isi: 'Sudah mulai dihubungi 102/350 (29%). Mendapat respons 38/350 (10,9%).' }, { tanggal: '2026-03-09', isi: 'Sudah mulai dihubungi 154/350 (44%). Mendapat respons 44/350 (12,6%).' }], notes: [{ tanggal: '2026-01-05', isi: 'Mulai hubungi pasien tambahan 350, rencana genotyping pada pasien yang merespons.' }, { tanggal: '2026-01-12', isi: 'Reminder: informasikan ke tim lab untuk pasien tambahan yang merespons.' }, { tanggal: '2026-04-06', isi: 'Rencana analisis BDNF dan luaran klinis rawat inap untuk submission abstrak WSC. Rencana genotyping CYP2C19 untuk 350 pasien tambahan.' }, { tanggal: '2026-04-20', isi: 'Melanjutkan follow-up pasien. Rencana melengkapi data mRS 3 bulan dan 6 bulan.' }, { tanggal: '2026-04-28', isi: 'Melanjutkan follow-up pasien. Daftar pasien tambahan yang sudah ada data luaran klinisnya sudah diberikan ke tim lab untuk genotyping.' }, { tanggal: '2026-05-05', isi: 'Expired reagent: tahun depan\nFokus 350, tambah orang follow up' }, { tanggal: '2026-05-18', isi: 'Kohort awal: 404/650 (bertambah 14). Kohort tambahan: 112/350. Total: 516/1000 (respons 51,6%). Target selesai FU outcome 1 tahun di akhir Mei 2026.' }] },
      { id: 7, tanggal_entry: '2025-01-02', studi: 'Prevalensi RNF213 pada Pasien MMD di RSPON', peneliti_utama: 'dr. Muhammad Kusdiansah, Sp.BS', sponsor_cro: 'BGSi', pj: 'Nadira', status: 'Perencanaan', updates: [], notes: [] },
      { id: 8, tanggal_entry: '2025-01-02', studi: 'Tenecteplase for Ischemic Stroke with Onset >4.5 hours and Wake-up Stroke (TENACITY Trial)', peneliti_utama: 'dr. Beny Rilianto, Sp.N, M.Epid, Subsp. NIOO(K), M.Epid', sponsor_cro: 'IQVIA', pj: 'Nadira', status: 'Persiapan', updates: [], notes: [] },
      { id: 9, tanggal_entry: '2025-01-02', studi: 'Third Enhanced Control of Hypertension and Thrombectomy Stroke Domain Within ACT-GLOBAL Adaptive Platform Trial (ENCHANTED3)', peneliti_utama: 'Dr. dr. Ita Muharram Sari, Sp.N,Subsp.NKI(K)', sponsor_cro: 'ACT-GLOBAL', pj: 'Nadira', status: 'Persiapan', updates: [], notes: [] },
      { id: 10, tanggal_entry: '2025-01-02', studi: 'Efikasi dan keamanan cilostazol vs. clopidogrel dalam pencegahan stroke sekunder pada kasus stroke iskemik akut dengan tingkat keparahan sedang pada pasien dengan varian CYP2C19 loss-of-function', peneliti_utama: 'Prof. Dr. dr. Syahrul, Sp.S (K)', sponsor_cro: 'Otsuka', pj: 'Nadira', status: 'Perencanaan', updates: [], notes: [] },
      { id: 11, tanggal_entry: '2025-01-02', studi: 'Uji klinis pilot efikasi dan keamanan DLBS1033 pada pasien stroke iskemik dengan varian CYP2C19 loss-of-function', peneliti_utama: 'Dr. dr. Ita Muharram Sari, Sp.N,Subsp.NKI(K)', sponsor_cro: 'Dexa Medica', pj: 'Bagas', status: 'Perencanaan', updates: [{ tanggal: '2026-01-02', isi: 'Proses pembuatan sinopsis protokol internal. Rencana diskusi kembali dengan PT Dexa Medica bulan Januari.' }], notes: [] },
    ]
      );
    }
    if (!localStorage.getItem(LS_PREFIX + 'non-vaskular')) {
      setData('non-vaskular',
    [
      { id: 1, tanggal_entry: '2025-01-02', studi: 'Akurasi Program Artificial Intelligence dalam Pembacaan Hasil CT Scan Non-kontras pada Kasus Stroke', peneliti_utama: 'dr. Febian Sandra, Sp.Rad, Subsp. RI(K)', sponsor_cro: 'Harrison AI', pj: 'Bagas', status: 'Selesai', updates: [], notes: [] },
      { id: 2, tanggal_entry: '2025-01-02', studi: 'Uji Klinis Validasi Low-Field MRI Scanner untuk Stroke Akut', peneliti_utama: 'dr. Febian Sandra, Sp.Rad, Subsp. RI(K)', sponsor_cro: 'Open Imaging', pj: 'Bagas', status: 'Persiapan', updates: [], notes: [] },
      { id: 3, tanggal_entry: '2025-01-02', studi: 'Evaluasi Gambaran Radiologis Substansia Nigra pada Pasien Parkinsonisme dengan menggunakan Conventional SWI dan New-Thin Slice SWI', peneliti_utama: 'dr. Marissa Pretti Pebriani, Sp.Rad', sponsor_cro: 'Siemens Healthineers', pj: 'Galih', status: 'Perencanaan', updates: [], notes: [] },
      { id: 4, tanggal_entry: '2025-01-02', studi: 'Memahami Arsitektur Genetik Penyakit Parkinson dan Gangguan Gerak terkait pada Populasi Indonesia', peneliti_utama: 'dr. Silvia Francina Lumempoew, Sp.S(K)', sponsor_cro: 'GP2', pj: 'Glory/Galih', status: 'Berjalan', updates: [{ tanggal: '2026-01-02', isi: 'Draft registry GP2 sudah dibuat dan direview divisi. Menunggu konfirmasi surat keterangan PI untuk MTA dari pihak GP2.' }, { tanggal: '2026-01-12', isi: 'J Solle resign digantikan oleh Connor. Dari GP2 butuh data Appendix A dan Appendix B.' }, { tanggal: '2026-02-02', isi: 'Belum ada respons dari Connor terkait proses MTA. Registry di RedCap sudah direview ulang oleh dr. Santo dan sudah direvisi.' }, { tanggal: '2026-02-18', isi: 'Kamis rencana pengambilan sampel perdana di poli dr. Rizka.' }, { tanggal: '2026-03-02', isi: 'Update rekrutmen: 19 subyek (kelompok kasus).' }, { tanggal: '2026-03-09', isi: 'Rekrutmen: 24 subyek.' }], notes: [{ tanggal: '2026-01-05', isi: 'Update minggu depan. Masih menargetkan kirim sampel pertama bulan Februari.' }, { tanggal: '2026-02-02', isi: 'Diskusi REDCap siang ini bersama dr. Rizka. Diskusi proses rekrutmen dan sampling.' }, { tanggal: '2026-02-18', isi: 'Sampling bisa dilakukan di loket PK lama di Gedung A lantai 2.' }, { tanggal: '2026-03-02', isi: 'Fokus di Poli dr. Rizka dahulu.' }, { tanggal: '2026-03-09', isi: 'Ambil di bulan berikutnya kalau belum sempat TTD IC dan pengambilan sampel.' }, { tanggal: '2026-03-25', isi: 'Rekrutmen hingga saat ini: 50 subyek.' }, { tanggal: '2026-04-06', isi: 'Rekrutmen per 06/04/2026: 73 subyek.' }, { tanggal: '2026-04-28', isi: 'Sudah ada 81 subyek GP2, target akhir Mei 100 sampel kasus.' }] },
      { id: 5, tanggal_entry: '2025-01-02', studi: 'Karakteristik Klinis, Tatalaksana, dan Luaran Pasien Meningitis Tuberkulosis di Indonesia: Studi Retrospektif', peneliti_utama: 'dr. Hendro Birowo, Sp.N, Subsp.NKI(K)', sponsor_cro: 'INA-RESPOND', pj: 'Cita', status: 'Persiapan', updates: [], notes: [] },
      { id: 6, tanggal_entry: '2025-01-02', studi: 'Pengaruh Perangkat Robotik Eksoskeleton terhadap Kontrol Postur, Kemampuan Berjalan, dan Spastisitas: Sebuah Studi Seri Kasus', peneliti_utama: 'dr. Dinna Yulistya Ningrum, Sp.KFR', sponsor_cro: 'Cyberdyne', pj: 'Bagas', status: 'Selesai', updates: [{ tanggal: '2026-01-02', isi: 'Proses penyusunan proposal oleh tim peneliti (Rehab Medik dan Fisioterapi).' }, { tanggal: '2026-01-12', isi: 'Menunggu informasi dari tim peneliti.' }, { tanggal: '2026-02-02', isi: 'Dari CRU sudah selesai. Tinggal urusan TKP untuk meminta laporan.' }], notes: [{ tanggal: '2026-01-05', isi: 'Pending, menunggu dr. Dinna.' }, { tanggal: '2026-01-12', isi: 'Dari CRU sudah selesai. Tinggal urusan TKP untuk meminta laporan.' }] },
      { id: 7, tanggal_entry: '2025-01-02', studi: 'A Portrait of Alzheimer\'s Disease (AD) in Indonesia: Clinical Characteristics and Its Association with AD Diagnostic Delays', peneliti_utama: 'dr. Silvia Francina Lumempoew, Sp.S(K)', sponsor_cro: '-', pj: 'Muthia', status: 'Selesai', updates: [{ tanggal: '2026-01-02', isi: 'Sedang dalam penyusunan dokumen etik.' }, { tanggal: '2026-01-12', isi: 'Proses pengambilan data dan analisis data.' }, { tanggal: '2026-02-02', isi: 'Abstrak selesai submit, tinggal disclosure form.' }, { tanggal: '2026-03-02', isi: 'Rencana penambahan dari telusur diagnosa yang tertulis pada SOAP.' }, { tanggal: '2026-03-09', isi: 'Masih dalam tahap penelusuran data.' }], notes: [{ tanggal: '2026-01-05', isi: 'Sesuai arahan dr. Silvia.' }, { tanggal: '2026-01-12', isi: 'Tunggu surat izin keluar.' }, { tanggal: '2026-04-06', isi: 'Proses submission ke AAIC.' }, { tanggal: '2026-04-20', isi: 'Abstract terbaru sudah submitted ke AAIC 2026.' }, { tanggal: '2026-04-28', isi: 'Abstract menunggu hasil.' }] },
      { id: 8, tanggal_entry: '2025-01-02', studi: 'Uji Klinis Semaglutide 1 (BE1145)', peneliti_utama: 'dr. Nugroho Harry Susanto, MKM, Ph.D', sponsor_cro: 'Equilab', pj: 'Nadira', status: 'Selesai', updates: [], notes: [] },
      { id: 9, tanggal_entry: '2025-01-02', studi: 'Uji Klinis Semaglutide 2 (BE1183/1184)', peneliti_utama: 'dr. Nugroho Harry Susanto, MKM, Ph.D', sponsor_cro: 'Equilab', pj: 'Galih', status: 'Selesai', updates: [{ tanggal: '2026-01-02', isi: 'Menunggu surat izin etik yang diurus Equilab.' }, { tanggal: '2026-01-12', isi: 'Skrining 1183 dimulai 12/01/2026 pukul 13.00.' }, { tanggal: '2026-02-02', isi: 'Masuk minggu ke-3 (1183) dan minggu ke-2 (1184).' }, { tanggal: '2026-02-18', isi: 'Masuk minggu ke-4 1184.' }, { tanggal: '2026-03-02', isi: 'Billing rawat jalan IGD RS Yadika TOER akan dibayarkan Kamis ini dari Equilab.' }, { tanggal: '2026-03-09', isi: 'Deposit fee dan uang bonus 21 subyek 1183 sudah diberikan.' }], notes: [{ tanggal: '2026-01-05', isi: 'Perlu dibuat timeline/skenario alternatif apabila mundur.' }, { tanggal: '2026-01-12', isi: 'Lapor jumlah pendaftar setiap hari ke Bu Dewi.' }, { tanggal: '2026-02-18', isi: 'Billing untuk pengobatan AE subyek ditanggung Equilab.' }, { tanggal: '2026-03-09', isi: 'Persiapkan uang insentif bonus untuk BE1184.' }, { tanggal: '2026-03-25', isi: 'OpenClinica sudah dilengkapi.' }, { tanggal: '2026-04-06', isi: 'SDV 1183 sudah selesai. Proses sign oleh PI.' }, { tanggal: '2026-04-20', isi: 'Berkas 1183/1184 sudah dikirim ke Equilab.' }] },
      { id: 10, tanggal_entry: '2026-02-18', studi: 'FINGERS Indonesian Trial', peneliti_utama: 'dr. Made Ayu Wedariani, Sp.N, Subsp.NGD(K)', sponsor_cro: 'FINGERS Brain Health Institute', pj: 'Muthia', status: 'Perencanaan', updates: [{ tanggal: '2026-02-18', isi: 'Sedang pembuatan draft study plan dengan literature review.' }, { tanggal: '2026-03-02', isi: 'Penyusunan draft secara internal CRU, baru disampaikan ke Divisi.' }], notes: [{ tanggal: '2026-03-02', isi: 'Study plan secara kasar sudah ada.' }, { tanggal: '2026-03-09', isi: 'Diskusi dengan dr. Silvi dan dr. Made sebelum meeting selanjutnya.' }, { tanggal: '2026-03-25', isi: 'Sudah diskusi dengan dr. Silvia. Sedang mefinalisasi PPT untuk dipresentasikan.' }, { tanggal: '2026-04-06', isi: 'Review MoU. Literature review berjalan.' }, { tanggal: '2026-04-20', isi: 'MoU versi tim legal sudah ada.' }, { tanggal: '2026-04-28', isi: 'MoU sedang direview FINGERS.' }] },
      { id: 11, tanggal_entry: '2026-03-02', studi: 'INCREASE trial', peneliti_utama: '', sponsor_cro: 'INCREASE', pj: 'Muthia', status: 'Perencanaan', updates: [{ tanggal: '2026-03-02', isi: 'RAB sudah dilengkapi.' }, { tanggal: '2026-03-09', isi: 'Sedang menunggu balasan RAB.' }], notes: [{ tanggal: '2026-03-02', isi: 'RAB dikirim oleh Ka Shofi.' }, { tanggal: '2026-04-06', isi: 'Menunggu NDA dari tim INCREASE.' }, { tanggal: '2026-04-28', isi: 'Menunggu NDA dari tim INCREASE.' }] },
      { id: 12, tanggal_entry: '2026-03-02', studi: 'Gut microbiome research', peneliti_utama: 'dr. Silvia Francina Lumempoew, Sp.S(K)', sponsor_cro: 'eJRP Joint Program', pj: 'Muthia', status: 'Perencanaan', updates: [{ tanggal: '2026-03-02', isi: 'Perlu pendaftaran pada Sebaris dari BRIN apabila mau bergabung.' }, { tanggal: '2026-03-09', isi: 'Sedang menunggu Prof. Mourad.' }], notes: [{ tanggal: '2026-03-02', isi: 'Rencana Zoom siang ini.' }, { tanggal: '2026-03-09', isi: 'Revisi Sebaris ada permintaan dokumen resmi.' }, { tanggal: '2026-04-06', isi: 'Kita tunggu PKS dari mereka.' }, { tanggal: '2026-04-20', isi: 'Menunggu pengumuman dari eJRP dan PKS.' }, { tanggal: '2026-04-28', isi: 'Menunggu pengumuman dari eJRP dan PKS.' }] },
      { id: 13, tanggal_entry: '2026-03-12', studi: 'Studi Asosiasi Genom-Luas untuk Penyakit Langka pada Populasi Indonesia', peneliti_utama: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', sponsor_cro: '-', pj: 'Muthia', status: 'Berjalan', updates: [{ tanggal: '2026-03-12', isi: 'Sedang dibuat etik.' }], notes: [{ tanggal: '2026-04-20', isi: 'Sedang proses submit etik.' }, { tanggal: '2026-04-28', isi: 'Sedang proses submit etik.' }] },
      { id: 14, tanggal_entry: '2026-04-21', studi: 'Tumor Biobank', peneliti_utama: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', sponsor_cro: '', pj: 'Galih', status: 'Berjalan', updates: [], notes: [{ tanggal: '2026-05-05', isi: 'Melakukan review alur IC ke poli bedah neuro-onkologi dr. Selfy dan dr. Ryan. Saat ini sudah 8 pasien yang setuju' }] },
      { id: 15, tanggal_entry: '2026-05-05', studi: 'A Mixed Method Study of Determinants Investigation to Improve Early Detection of Post-stroke Dementia in Indonesia', peneliti_utama: 'dr. Silvia Francina Lumempoew, Sp.S (K)', sponsor_cro: 'Alzheimer\'s Association', pj: 'Muthia', status: 'Perencanaan', updates: [], notes: [{ tanggal: '2026-05-05', isi: 'Akan disubmit ketika W8 sudah dittd' }] },
      { id: 16, tanggal_entry: '2026-05-06', studi: 'Validation of the Digital Brain Function Screen (DBFS) Against MoCA-INA for Detection of Mild Cognitive Impairment in an Indonesian Community Setting', peneliti_utama: '', sponsor_cro: 'Neurowyzer', pj: 'Galih', status: 'Perencanaan', updates: [{ tanggal: '2026-05-05', isi: 'Sudah melakukan review terhadap protokol yang direvisi Nav. Sudah mengirimkan RAB studi ke Nav' }], notes: [] },
      { id: 17, tanggal_entry: '2026-05-19', studi: 'Dementia Multimodal Biomarker and Cognition in Indonesia Study (DEMO-Cog ID)', peneliti_utama: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', sponsor_cro: '', pj: 'Muthia', status: 'Perencanaan', updates: [], notes: [] },
    ]
      );
    }
    if (!localStorage.getItem(LS_PREFIX + 'lain-lain')) {
      setData('lain-lain',
    [
      { id: 1, tanggal_entry: '2025-01-02', studi: 'Building Capacity for Post-Stroke Cognitive Impairment Diagnosis in Indonesia: A Peer-Based Training Initiative for Neurology Residents (Neurotorium Grants)', peneliti_utama: 'Prof. Dr. dr. Syahrul, Sp.S (K)', sponsor_cro: 'Lundbeck Foundation', pj: 'Galih', status: 'Persiapan', updates: [{ tanggal: '2026-01-02', isi: 'Bertemu dengan Prof. Syahrul hari Senin 02/01' }, { tanggal: '2026-01-12', isi: 'Hari ini rencana bertemu dengan Prof. Deidre lewat zoom meeting.' }, { tanggal: '2026-02-02', isi: 'Akun hibah dari bagian keuangan masih konfirmasi ke Kemenkeu.' }, { tanggal: '2026-02-18', isi: 'Masalah rekening masih terhambat di bagian keuangan.' }, { tanggal: '2026-03-02', isi: 'Surat akun rekening hibah sudah diemail dan disubmit ke website Neurotorium.' }, { tanggal: '2026-03-09', isi: 'Makassar dan Surabaya fix di tanggal 7-9 April 2026.' }, { tanggal: '2026-04-20', isi: 'Surabaya dan Makassar sudah selesai dilaksanakan.' }], notes: [{ tanggal: '2026-01-12', isi: 'Follow up surat pernyataan rekening' }, { tanggal: '2026-02-02', isi: 'Ada kesalahan register hibah dari pihak keuangan.' }, { tanggal: '2026-02-18', isi: 'Fiksasi tanggal dan rundown Surabaya dan Makassar terlebih dahulu.' }, { tanggal: '2026-03-02', isi: 'Tunggu respons sampai Rabu.' }, { tanggal: '2026-03-25', isi: 'Sudah email keempat institusi, tetapi belum mendapatkan balasan.' }, { tanggal: '2026-04-20', isi: 'Konfirmasi apakah bisa dana BGSi meng-cover biaya hotel.' }, { tanggal: '2026-04-28', isi: 'PIC dari RSUD dr. Zainoel Abidin belum membalas untuk kepentingan transfer konsumsi.' }] },
      { id: 2, tanggal_entry: '2026-02-03', studi: 'RISPRO Demensia', peneliti_utama: '', sponsor_cro: 'LPDP', pj: 'Galih/Muthia', status: 'Berjalan', updates: [{ tanggal: '2026-03-02', isi: 'Draft proposal sudah jadi.' }, { tanggal: '2026-03-09', isi: 'Sudah selesai dikumpulkan dan dikirimkan ke dr. Yuli dan dr. Santo' }, { tanggal: '2026-04-20', isi: 'PPT sudah siap untuk paparan pada tgl 23 April 2026' }], notes: [{ tanggal: '2026-03-02', isi: 'LPDP meminta TOR (Deadline: Jumat ini)' }, { tanggal: '2026-04-28', isi: 'Revisi TOR RISPRO Kompetisi sudah dikirim ke dr. Santo dan dr. Yuli kembali untuk direview.' }] },
      { id: 3, tanggal_entry: '2026-05-11', studi: 'Acara Brain Health', peneliti_utama: 'dr. Yuli Felistia, Sp.N (K)-Onk', sponsor_cro: 'dr. Grace (Monash University)', pj: 'Muthia', status: 'Perencanaan', updates: [], notes: [] },
    ]
      );
    }
    if (!localStorage.getItem(LS_PREFIX + 'paper')) {
      setData('paper',
    [
      { id: 1, tanggal_entry: '2026-01-02', judul: 'High on-clopidogrel platelet reactivity among diabetic female patients with acute ischemic stroke: an observational study', pj: 'Bagas', kolaborator: 'BRIN', status: 'Published', updates: [{ tanggal: '2026-01-02', isi: 'Revisi kedua submitted ke Scientific Reports. Menunggu jawaban reviewer.' }, { tanggal: '2026-01-12', isi: 'Menunggu balasan editor' }, { tanggal: '2026-02-02', isi: 'Accepted Scientific Reports. Menunggu invoice.' }, { tanggal: '2026-02-18', isi: 'Sudah published: doi.org/10.1038/s41598-026-38057-x tetapi payment masih on process' }], notes: [] },
      { id: 2, tanggal_entry: '2026-01-02', judul: 'Association of HLA-A*31:01, HLA-B*15:02, and CYP2C9 with Aromatic Anti-epileptic drugs-induced severe cutaneous adverse drug reactions: systematic review and meta-analysis', pj: 'Galih', kolaborator: '', status: 'Submitted', updates: [{ tanggal: '2026-01-02', isi: 'Submitted ke Neurology Genetics. Menunggu first response dari editor.' }, { tanggal: '2026-02-02', isi: 'Status under review, editor assigned.' }, { tanggal: '2026-02-18', isi: 'Status under review, editor assigned.' }, { tanggal: '2026-03-02', isi: 'Sudah email ke Neurology Genetics untuk menanyakan status submission' }, { tanggal: '2026-03-09', isi: 'Belum ada perubahan status' }, { tanggal: '2026-04-20', isi: 'Sedang proses menelaah hasil review setelah rejection dari Neurology Genetics' }], notes: [] },
      { id: 3, tanggal_entry: '2026-01-02', judul: 'Risk score for high on-clopidogrel platelet reactivity in acute ischemic stroke patients', pj: 'Muthia', kolaborator: '', status: 'Penulisan', updates: [{ tanggal: '2026-01-02', isi: 'Mulai men-draft manuskrip' }, { tanggal: '2026-01-12', isi: 'Proses analisis ulang dan penulisan' }, { tanggal: '2026-02-02', isi: 'Proses analisis ulang dan penulisan' }, { tanggal: '2026-02-18', isi: 'Proses analisis data dan penulisan manuskrip' }, { tanggal: '2026-03-02', isi: 'Proses penulisan manuskrip' }, { tanggal: '2026-03-09', isi: 'Proses penulisan manuskrip' }, { tanggal: '2026-04-06', isi: 'Proses sensitivity analisis. Bagian metode sudah selesai.' }, { tanggal: '2026-04-20', isi: 'Sedang proses penulisan results dan discussion.' }], notes: [{ tanggal: '2026-01-05', isi: 'Rencana submit untuk presentasi di WSO' }] },
      { id: 4, tanggal_entry: '2026-01-02', judul: 'Prevalence Analysis of HLA-A*31:01, HLA-B*15:02, and CYP2C9 allelic variants as biomarkers of anti-seizures drug response in Indonesian Stroke Patients', pj: 'Glory/Galih', kolaborator: '', status: 'Penulisan', updates: [{ tanggal: '2026-01-02', isi: 'Proses pendataan data pasien oleh Tim Lab.' }, { tanggal: '2026-01-12', isi: 'Proses pendataan data pasien oleh Tim Lab.' }, { tanggal: '2026-02-02', isi: 'Proses pendataan oleh tim lab' }, { tanggal: '2026-02-18', isi: 'Proses pendataan oleh tim lab' }, { tanggal: '2026-03-02', isi: 'Proses pendataan oleh tim lab (sudah 900 pasien, ekspektasi selesai minggu ini)' }, { tanggal: '2026-03-09', isi: 'Proses pendataan oleh tim lab' }, { tanggal: '2026-04-06', isi: 'Proses pendataan oleh tim lab' }], notes: [] },
      { id: 5, tanggal_entry: '2026-01-02', judul: 'Indonesia\'s National Stroke Care Transformation Turning Crisis to Action', pj: 'Nadira', kolaborator: 'Tim Pengampuan Stroke', status: 'Penulisan', updates: [{ tanggal: '2026-01-02', isi: 'Proses revisi manuskrip' }, { tanggal: '2026-01-12', isi: 'Lead di tim pengampuan stroke, bukan di CRU.' }, { tanggal: '2026-02-02', isi: 'Lead di tim pengampuan stroke, bukan di CRU.' }, { tanggal: '2026-02-18', isi: 'Lead di tim pengampuan stroke, bukan di CRU.' }], notes: [{ tanggal: '2026-01-05', isi: 'Lead di tim pengampuan stroke, bukan di CRU' }] },
      { id: 6, tanggal_entry: '2026-01-02', judul: 'Genetic variations of brain derived neurotrophic factor (BDNF) gene as biomarkers in Indonesian stroke patients', pj: 'Nadira', kolaborator: '', status: 'Perencanaan', updates: [{ tanggal: '2026-01-02', isi: 'Belum ada kelanjutan.' }, { tanggal: '2026-01-12', isi: 'Belum ada kelanjutan.' }, { tanggal: '2026-02-02', isi: 'Belum ada kelanjutan.' }, { tanggal: '2026-02-18', isi: 'Rencana cek data minggu ini dan submit etik setelahnya.' }, { tanggal: '2026-03-02', isi: 'Ide dr. Beny: BDNF terhadap Outcome, Prevalensi berdasarkan keparahan stroke awal.' }, { tanggal: '2026-04-06', isi: 'Submit ke WSC. Diskusi dengan first author > dr. Reza.' }, { tanggal: '2026-04-20', isi: 'Submitted ke WSC dengan first author Prof. Syahrul.' }], notes: [{ tanggal: '2026-01-05', isi: 'Rencana submit untuk presentasi di WSO' }, { tanggal: '2026-02-18', isi: 'Untuk submission WSC, cukup 1 paper saja untuk BDNF' }] },
      { id: 7, tanggal_entry: '2026-01-02', judul: 'Comparative analysis of whole genome sequencing and PCR-based genotyping for the detection of genetic polymorphisms in Indonesian stroke patients', pj: 'Bagas', kolaborator: '', status: 'Perencanaan', updates: [{ tanggal: '2026-01-02', isi: 'Belum ada kelanjutan.' }, { tanggal: '2026-01-12', isi: 'Belum ada kelanjutan.' }, { tanggal: '2026-02-02', isi: 'ON HOLD' }, { tanggal: '2026-02-18', isi: 'ON HOLD' }, { tanggal: '2026-03-02', isi: 'ON HOLD' }, { tanggal: '2026-03-09', isi: 'ON HOLD' }, { tanggal: '2026-04-06', isi: 'Rencana menambah data genotyping.' }], notes: [] },
      { id: 8, tanggal_entry: '2026-01-02', judul: 'Cost-effectiveness analysis of genotype-guided antiplatelet therapy in Indonesian ischemic stroke patients', pj: 'Nadira', kolaborator: '', status: 'Perencanaan', updates: [{ tanggal: '2026-01-02', isi: 'Menunggu penunjukkan konsultan CEA dari BGSi' }, { tanggal: '2026-01-12', isi: 'Menunggu diskusi dengan Kavvya.' }, { tanggal: '2026-02-02', isi: 'Etik sudah di submit. Mencari target jurnal.' }, { tanggal: '2026-02-18', isi: 'Follow-up kelanjutan ke Aljira minggu ini.' }, { tanggal: '2026-03-02', isi: 'Rabu jam 14.00 ada rencana diskusi dengan Aljira.' }, { tanggal: '2026-03-09', isi: 'Jadinya SoC vs. TCG vs. GG.' }, { tanggal: '2026-04-06', isi: 'Kaavya merekomendasikan untuk buat paper uniCPG vs. uniTCG.' }, { tanggal: '2026-04-20', isi: 'Submitted ke WSC dengan first author dr. Reza.' }], notes: [{ tanggal: '2026-01-05', isi: 'Menunggu diskusi dengan Kavvya untuk penulisan CEA bersama.' }, { tanggal: '2026-01-12', isi: 'Agenda dengan Kavvya (tanggal 19/01).' }] },
    ]
      );
    }
    if (!localStorage.getItem(LS_PREFIX + 'grant')) {
      setData('grant',
    [
      { id: 1, tanggal_submit: '2025-10-31', judul: 'Brain Awareness Week', peneliti_pj: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', nama_grant: 'Brain Awareness Week Grants 2026', deadline: '', status: 'Rejected', keterangan: '', updates: [], notes: [] },
      { id: 2, tanggal_submit: '2026-02-17', judul: 'A Population-Specific Transcriptomic Atlas of Indonesian Meningiomas to Reveal Molecular Drivers and Immune Vulnerabilities', peneliti_pj: 'dr. Yuli Felistia, M.Res, Sp.N., Subsp. N.Onk(K).', nama_grant: 'Early Career Researcher Wellcome Trust Februari 2026', deadline: '', status: 'Waiting', keterangan: 'Diundur ke submission di bulan Mei (periode berikutnya)', updates: [], notes: [] },
      { id: 3, tanggal_submit: '2026-05-06', judul: 'A Mixed Method Study of Determinants Investigation to Improve Early Detection of Post-stroke Dementia in Indonesia', peneliti_pj: '', nama_grant: '', deadline: '', status: 'Waiting', keterangan: 'Submitted 06/05/2026', updates: [], notes: [] },
      { id: 4, tanggal_submit: '2026-05-06', judul: 'Indonesia Network for Surveillance, Precision Medicine, Innovation, and Research in Alzheimer\'s Disease (INSPIRE-AD)', peneliti_pj: 'Prof. Dr. dr. Syahrul, Sp.S (K)', nama_grant: 'Alzheimer\'s Association - Capacity Building in International Dementia Research (CBIDR) Program', deadline: '2026-06-03', status: 'Waiting', keterangan: 'Submitted 20/05/2026', updates: [], notes: [] },
    ]
      );
    }
    if (!localStorage.getItem(LS_PREFIX + 'feasibility')) {
      setData('feasibility',
    [
      { id: 1, tanggal_submit: '2025-07-21', judul: 'A multicenter, randomized, double-blind, placebo-controlled, parallel-group study to assess the efficacy and safety of M91 in subjects with mild to moderate Alzheimer\'s Disease (AD).', peneliti_pj: 'dr. Silvia Francina Lumempouw, Sp.N', cro: 'Equilab', status: 'Waiting', keterangan: '', updates: [], notes: [] },
      { id: 2, tanggal_submit: '2025-09-10', judul: 'An Adaptive Phase II/III Double-Blind, Randomized-Start, Placebo-Controlled, Multi-Center Study of the Safety and Efficacy of Investigational Product (IP) for Mild Alzheimer\'s Disease in Adults', peneliti_pj: 'dr. Nanda Charitanadya Adhitama, SpN', cro: 'Syneos Health', status: 'Waiting', keterangan: 'Re-bid, customer reviewing proposal', updates: [], notes: [] },
      { id: 3, tanggal_submit: '2025-09-22', judul: 'A phase 3, randomized, double-blind, placebo-controlled, single administration study to demonstrate the efficacy and safety of IMP in participants with symptomatic knee osteoarthritis', peneliti_pj: 'dr. Iswandi Erwin, M.Ked(Neu), Sp.N', cro: 'Syneos Health', status: 'Rejected', keterangan: 'Indonesia not selected', updates: [], notes: [] },
      { id: 4, tanggal_submit: '2025-09-24', judul: 'Obesity-T2DM Network Trials', peneliti_pj: 'dr. Novie Rahmawati Zirta, Sp.PD', cro: 'Syneos Health', status: 'Waiting', keterangan: '', updates: [], notes: [] },
      { id: 5, tanggal_submit: '2025-10-22', judul: 'A multi-center, randomized, double-blinded, active-controlled, parallel-designed, phase 3 clinical trial to evaluate the efficacy and safety of celecoxib combined with diacerein in patients with knee osteoarthritis', peneliti_pj: 'dr. Iswandi Erwin, M.Ked(Neu), Sp.N', cro: 'Equilab', status: 'Waiting', keterangan: '', updates: [], notes: [] },
      { id: 6, tanggal_submit: '2026-04-04', judul: 'Clinical Trial PSP', peneliti_pj: 'dr. Rizka Ibonita, Sp.N', cro: 'Prodia CRO', status: 'Waiting', keterangan: '', updates: [], notes: [] },
    ]
      );
    }
  }

  // =====================================================================
  // USER MANAGEMENT — registrasi, login, approval admin.
  // Disimpan di localStorage (key: rt_tracker_users). BUKAN pengganti
  // sistem auth production yang sesungguhnya (lihat catatan keamanan
  // di register.html / login.html).
  // =====================================================================
  var LS_USERS = 'rt_tracker_users';

  function getUsers() {
    try {
      var raw = localStorage.getItem(LS_USERS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function setUsers(arr) {
    try { localStorage.setItem(LS_USERS, JSON.stringify(arr)); } catch (e) {}
  }

  function nextUserId(arr) {
    return arr.length ? Math.max.apply(null, arr.map(function (x) { return x.id; })) + 1 : 1;
  }

  // Hash SHA-256 (bawaan browser). Bukan bcrypt/scrypt — sekadar supaya
  // password tidak tersimpan sebagai teks polos di localStorage.
  //
  // CATATAN: crypto.subtle hanya tersedia di "secure context" (https://
  // atau http://localhost). Kalau file ini dibuka langsung dari komputer
  // (file:///...) atau lewat http:// biasa (bukan localhost), fungsi ini
  // akan gagal TANPA pesan error yang terlihat di layar — makanya tombol
  // Login/Daftar akan terasa "tidak merespons" padahal errornya terjadi
  // di balik layar. Solusinya: jalankan lewat server lokal (mis. Live
  // Server di VS Code -> http://localhost:...) atau hosting berbasis https.
  async function hashPassword(password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Fitur keamanan browser (crypto.subtle) tidak tersedia. Buka halaman ini lewat http://localhost atau https://, bukan langsung dari file (file://).');
    }
    var enc = new TextEncoder().encode(password);
    var buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  // Validasi kekuatan password: min 8 karakter, ada huruf besar, ada angka.
  function validatePasswordStrength(password) {
    var errors = [];
    if (!password || password.length < 8) errors.push('Minimal 8 karakter');
    if (!/[A-Z]/.test(password)) errors.push('Harus mengandung minimal 1 huruf besar');
    if (!/[0-9]/.test(password)) errors.push('Harus mengandung minimal 1 angka');
    return errors;
  }

  function findUserByEmail(email) {
    return getUsers().find(function (u) { return u.email.toLowerCase() === (email || '').toLowerCase(); });
  }

  // ---------- Sesi login (dipakai semua halaman) ----------
  function getCurrentUser() {
    var email = localStorage.getItem('currentUserEmail');
    if (!email) return null;
    return findUserByEmail(email) || null;
  }

  function logout() {
    localStorage.removeItem('currentUserEmail');
    localStorage.removeItem('currentUserName');
    localStorage.removeItem('userRole');
    window.location.href = 'login.html';
  }

  async function changeOwnPassword(email, oldPassword, newPassword) {
    var users = getUsers();
    var user = users.find(function (u) { return u.email.toLowerCase() === (email || '').toLowerCase(); });
    if (!user) return { ok: false, error: 'User tidak ditemukan.' };

    var oldHash = await hashPassword(oldPassword);
    if (oldHash !== user.passwordHash) return { ok: false, error: 'Password lama salah.' };

    var pwErrors = validatePasswordStrength(newPassword);
    if (pwErrors.length) return { ok: false, error: pwErrors.join(', ') };

    user.passwordHash = await hashPassword(newPassword);
    setUsers(users);
    return { ok: true };
  }

  function updateOwnProfile(email, data) {
    var users = getUsers();
    var user = users.find(function (u) { return u.email.toLowerCase() === (email || '').toLowerCase(); });
    if (!user) return { ok: false, error: 'User tidak ditemukan.' };

    if (data.nama !== undefined && data.nama.trim()) {
      user.nama = data.nama.trim();
      localStorage.setItem('currentUserName', user.nama);
    }
    if (data.prefLang !== undefined) user.prefLang = data.prefLang;
    if (data.notifEmail !== undefined) user.notifEmail = data.notifEmail;

    setUsers(users);
    return { ok: true, user: user };
  }

  async function registerUser(data) {
    var users = getUsers();
    if (findUserByEmail(data.email)) {
      return { ok: false, error: 'Email sudah terdaftar.' };
    }
    var pwErrors = validatePasswordStrength(data.password);
    if (pwErrors.length) {
      return { ok: false, error: pwErrors.join(', ') };
    }
    var passwordHash = await hashPassword(data.password);
    var newUser = {
      id: nextUserId(users),
      nama: data.nama,
      email: data.email,
      passwordHash: passwordHash,
      role: 'viewer',
      status: 'Pending', // Pending -> Approved / Rejected (oleh admin)
      tanggal_daftar: new Date().toISOString().slice(0, 10)
    };
    users.push(newUser);
    setUsers(users);
    notifyAdminNewRegistration(newUser);
    return { ok: true, user: newUser };
  }

  async function loginUser(email, password) {
    var user = findUserByEmail(email);
    if (!user) return { ok: false, error: 'Email atau password salah.' };
    var hash = await hashPassword(password);
    if (hash !== user.passwordHash) return { ok: false, error: 'Email atau password salah.' };
    if (user.status === 'Pending') return { ok: false, error: 'Akun kamu masih menunggu persetujuan admin.' };
    if (user.status === 'Rejected') return { ok: false, error: 'Akun kamu ditolak oleh admin. Hubungi admin untuk info lebih lanjut.' };
    return { ok: true, user: user };
  }

  function approveUser(id) {
    var users = getUsers();
    var u = users.find(function (x) { return x.id === id; });
    if (u) { u.status = 'Approved'; setUsers(users); notifyUserApproved(u); }
  }

  function rejectUser(id) {
    var users = getUsers();
    var u = users.find(function (x) { return x.id === id; });
    if (u) { u.status = 'Rejected'; setUsers(users); }
  }

  function deleteUser(id) {
    setUsers(getUsers().filter(function (x) { return x.id !== id; }));
  }

  function updateUserRole(id, role) {
    var users = getUsers();
    var u = users.find(function (x) { return x.id === id; });
    if (u) { u.role = role; setUsers(users); }
  }

  // ---------- Notifikasi ----------
  // ADMIN_EMAIL: alamat yang menerima notifikasi pendaftaran baru.
  var ADMIN_EMAIL = 'admin@researchops.local';

  // EmailJS (opsional): isi 3 nilai ini kalau mau pengiriman email OTOMATIS
  // sungguhan. Daftar gratis di https://www.emailjs.com/, buat service +
  // template, lalu isi ID-nya di sini. Kalau dikosongkan, sistem hanya
  // memakai notifikasi in-app + link mailto (tidak butuh setup apa pun).
  var EMAILJS_SERVICE_ID = '';
  var EMAILJS_TEMPLATE_ID = '';
  var EMAILJS_PUBLIC_KEY = '';

  function trySendViaEmailJS(templateParams) {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) return false;
    if (typeof emailjs === 'undefined') return false; // SDK EmailJS belum di-load
    try {
      emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY);
      return true;
    } catch (e) { return false; }
  }

  function notifyAdminNewRegistration(user) {
    // 1) Selalu simpan notifikasi in-app (dibaca oleh manajemen-user.html)
    var notifs = getData('_notifs');
    notifs.push({ id: nextId(notifs), tipe: 'registrasi_baru', nama: user.nama, email: user.email, tanggal: new Date().toISOString() });
    setData('_notifs', notifs);

    // 2) Coba kirim email otomatis lewat EmailJS kalau sudah dikonfigurasi
    trySendViaEmailJS({
      to_email: ADMIN_EMAIL,
      subject: 'Pendaftaran akun baru — ' + user.nama,
      message: user.nama + ' (' + user.email + ') mendaftar akun baru pada ' + user.tanggal_daftar + '. Silakan tinjau di Manajemen User.'
    });

    console.info('[Notifikasi] Pendaftaran baru dari ' + user.email + ' — perlu persetujuan admin.');
  }

  function notifyUserApproved(user) {
    trySendViaEmailJS({
      to_email: user.email,
      subject: 'Akun ResearchOps kamu telah disetujui',
      message: 'Halo ' + user.nama + ', akun kamu sudah disetujui admin. Silakan login di halaman login.'
    });
    console.info('[Notifikasi] Akun ' + user.email + ' telah disetujui.');
  }

  function mailtoAdminLink(user) {
    var subject = encodeURIComponent('Pendaftaran akun baru — ' + user.nama);
    var body = encodeURIComponent(user.nama + ' (' + user.email + ') mendaftar akun baru pada ' + user.tanggal_daftar + '. Silakan tinjau & setujui di halaman Manajemen User.');
    return 'mailto:' + ADMIN_EMAIL + '?subject=' + subject + '&body=' + body;
  }

  function seedUsersIfEmpty() {
    if (localStorage.getItem(LS_USERS)) return;
    Promise.all([hashPassword('Admin123'), hashPassword('Viewer123')]).then(function (hashes) {
      setUsers([
        { id: 1, nama: 'dr. Rani Suryani', email: 'rani.suryani@researchops.local', passwordHash: hashes[0], role: 'admin', status: 'Approved', tanggal_daftar: '2026-01-05' },
        { id: 2, nama: 'dr. Budi Santoso', email: 'budi.santoso@researchops.local', passwordHash: hashes[1], role: 'viewer', status: 'Approved', tanggal_daftar: '2026-02-10' },
        { id: 3, nama: 'dr. Maria Kusuma', email: 'maria.kusuma@researchops.local', passwordHash: hashes[1], role: 'viewer', status: 'Pending', tanggal_daftar: '2026-06-28' }
      ]);
    }).catch(function (err) {
      console.error('[ResearchOps] Gagal membuat akun demo awal:', err.message);
      console.error('[ResearchOps] Kemungkinan besar halaman ini dibuka lewat file:// — coba jalankan lewat server lokal (http://localhost) atau https://.');
    });
  }

  global.RT = {
    LS_PREFIX: LS_PREFIX,
    CATEGORIES: CATEGORIES,
    CATEGORY_LABELS: CATEGORY_LABELS,
    normalizeStatus: normalizeStatus,
    getData: getData,
    setData: setData,
    getAllData: getAllData,
    nextId: nextId,
    getJudul: getJudul,
    getTanggal: getTanggal,
    getPiPj: getPiPj,
    getSponsor: getSponsor,
    escapeHtml: escapeHtml,
    formatTanggal: formatTanggal,
    lastEntry: lastEntry,
    isAdmin: isAdmin,
    seedIfEmpty: seedIfEmpty,
    // ---- user management ----
    getUsers: getUsers,
    setUsers: setUsers,
    findUserByEmail: findUserByEmail,
    getCurrentUser: getCurrentUser,
    logout: logout,
    changeOwnPassword: changeOwnPassword,
    updateOwnProfile: updateOwnProfile,
    registerUser: registerUser,
    loginUser: loginUser,
    approveUser: approveUser,
    rejectUser: rejectUser,
    deleteUser: deleteUser,
    updateUserRole: updateUserRole,
    validatePasswordStrength: validatePasswordStrength,
    mailtoAdminLink: mailtoAdminLink,
    seedUsersIfEmpty: seedUsersIfEmpty
  };

  document.addEventListener('DOMContentLoaded', function () {
    seedIfEmpty();
    seedUsersIfEmpty();
  });
})(window);