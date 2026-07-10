/**
 * Config - ResearchOps
 * -------------------------------------------------------------------------------------
 * Konfigurasi global untuk ResearchOps website
 */

'use strict';

// =========================================================
// TEMPLATE CONFIG (dari template yang ada)
// =========================================================
window.config = {
  colors: {
    primary: window.Helpers?.getCssVar('primary') || '#0E7C7B',
    secondary: window.Helpers?.getCssVar('secondary') || '#6c757d',
    success: window.Helpers?.getCssVar('success') || '#1E8E5A',
    info: window.Helpers?.getCssVar('info') || '#3B82C4',
    warning: window.Helpers?.getCssVar('warning') || '#C97A2B',
    danger: window.Helpers?.getCssVar('danger') || '#C1443B',
    dark: window.Helpers?.getCssVar('dark') || '#12253B',
    black: window.Helpers?.getCssVar('pure-black') || '#000000',
    white: window.Helpers?.getCssVar('white') || '#ffffff',
    cardColor: window.Helpers?.getCssVar('paper-bg') || '#ffffff',
    bodyBg: window.Helpers?.getCssVar('body-bg') || '#F6F7F9',
    bodyColor: window.Helpers?.getCssVar('body-color') || '#1F2A37',
    headingColor: window.Helpers?.getCssVar('heading-color') || '#12253B',
    textMuted: window.Helpers?.getCssVar('secondary-color') || '#8A94A0',
    borderColor: window.Helpers?.getCssVar('border-color') || '#E4E8EC'
  },
  colors_label: {
    primary: window.Helpers?.getCssVar('primary-bg-subtle') || '#E6F4F3',
    secondary: window.Helpers?.getCssVar('secondary-bg-subtle') || '#f0f0f0',
    success: window.Helpers?.getCssVar('success-bg-subtle') || '#E7F5EC',
    info: window.Helpers?.getCssVar('info-bg-subtle') || '#E8F0FE',
    warning: window.Helpers?.getCssVar('warning-bg-subtle') || '#FBF0E4',
    danger: window.Helpers?.getCssVar('danger-bg-subtle') || '#FBEAE8',
    dark: window.Helpers?.getCssVar('dark-bg-subtle') || '#E8EAED'
  },
  fontFamily: window.Helpers?.getCssVar('font-family-base') || "'Public Sans', sans-serif"
};

// =========================================================
// DATA JSON - SUMBER DATA UTAMA
// =========================================================
const CURRENT_USER = "dr. Rani S.";

// CATATAN PENTING (fitur "PIC -> masuk ke dashboard PIC"):
// getDataset() di main.js memfilter halaman "Dashboard Saya" dengan
// `p.pic === CURRENT_USER`. Artinya siapa pun yang menambahkan/mengubah
// project dan mengisi field `pic` dengan nama seorang user, project itu
// OTOMATIS akan muncul di "Dashboard Saya" milik user tersebut saat dia
// login (CURRENT_USER berisi namanya). Tidak perlu langkah tambahan,
// asal nilai `pic` di project SAMA PERSIS dengan nama user (case-sensitive).
// Saran ke depan: pakai `picUserId` yang merujuk ke USERS[].id, bukan
// string nama bebas, supaya tidak rawan typo/nama mirip.

const PROJECTS = [
  { id:1,  category:'vaskular',    pic:'dr. Rani S.',  status:'ongoing', deadline:null,        year:2026,
    name:{id:'Evaluasi Stent Koroner Generasi Baru', en:'Next-Gen Coronary Stent Evaluation'},
    lastUpdate:{id:'2 hari lalu', en:'2 days ago'} },
  { id:2,  category:'nonvaskular', pic:'dr. Rani S.',  status:'review', deadline:'2026-07-12', year:2026,
    name:{id:'Studi Retrospektif Trombosis Vena', en:'Retrospective Venous Thrombosis Study'},
    lastUpdate:{id:'4 hari lalu', en:'4 days ago'} },
  { id:3,  category:'paper',       pic:'dr. Rani S.',  status:'late', deadline:'2026-07-20',   year:2026,
    name:{id:'Naskah: Outcome Endovascular 2026', en:'Manuscript: Endovascular Outcomes 2026'},
    lastUpdate:{id:'1 minggu lalu', en:'1 week ago'} },
  { id:4,  category:'grant',       pic:'dr. Rani S.',  status:'ongoing', deadline:'2026-07-15', year:2026,
    name:{id:'Hibah Riset Kemenkes 2026', en:'MoH Research Grant 2026'},
    lastUpdate:{id:'1 minggu lalu', en:'1 week ago'} },
  { id:5,  category:'nonvaskular', pic:'dr. Bimo A.',  status:'ongoing', deadline:'2026-07-18', year:2025,
    name:{id:'Registry Fistula Dialisis', en:'Dialysis Fistula Registry'},
    lastUpdate:{id:'3 hari lalu', en:'3 days ago'} },
  { id:6,  category:'paper',       pic:'dr. Sinta W.', status:'late', deadline:'2026-07-20',   year:2025,
    name:{id:'Naskah: Outcome Endovascular 2026', en:'Manuscript: Endovascular Outcomes 2026'},
    lastUpdate:{id:'1 minggu lalu', en:'1 week ago'} },
  { id:7,  category:'lainlain',    pic:'dr. Bimo A.',  status:'done', deadline:null,           year:2024,
    name:{id:'Kajian Etik Multisenter', en:'Multicenter Ethics Review'},
    lastUpdate:{id:'2 minggu lalu', en:'2 weeks ago'} },
  { id:8,  category:'vaskular',    pic:'dr. Sinta W.', status:'ongoing', deadline:null,         year:2024,
    name:{id:'Follow-up Angioplasti Femoral', en:'Femoral Angioplasty Follow-up'},
    lastUpdate:{id:'5 hari lalu', en:'5 days ago'} },
  { id:9,  category:'feasibility', pic:'dr. Rani S.',  status:'review', deadline:'2026-07-12', year:2026,
    name:{id:'Feasibility: Studi Stent Koroner', en:'Feasibility: Coronary Stent Study'},
    lastUpdate:{id:'6 hari lalu', en:'6 days ago'} },
  { id:10, category:'feasibility', pic:'dr. Bimo A.',  status:'ongoing', deadline:'2026-07-18', year:2023,
    name:{id:'Feasibility: AVF Maturation', en:'Feasibility: AVF Maturation'},
    lastUpdate:{id:'3 hari lalu', en:'3 days ago'} },
];

let USERS = [
  { id:1, name:'dr. Rani Suryani', email:'rani.s@rs-researchops.id', role:'admin' },
  { id:2, name:'dr. Bimo A.',      email:'bimo.a@rs-researchops.id', role:'viewer' },
  { id:3, name:'dr. Sinta W.',     email:'sinta.w@rs-researchops.id', role:'viewer' },
];

let PENDING = [
  { id:101, name:'dr. Andra P.',   email:'andra.p@rs-researchops.id', requested:'2026-07-03' },
  { id:102, name:'dr. Melati K.',  email:'melati.k@rs-researchops.id', requested:'2026-07-05' },
];

const CATEGORY_META = {
  vaskular:    { color:'#0E7C7B', name:{id:'Vaskular', en:'Vascular'} },
  nonvaskular: { color:'#3B82C4', name:{id:'Non-Vaskular', en:'Non-Vascular'} },
  paper:       { color:'#6A4FB6', name:{id:'Paper', en:'Paper'} },
  lainlain:    { color:'#C97A2B', name:{id:'Lain-lain', en:'Other'} },
  grant:       { color:'#1E8E5A', name:{id:'Grant Log', en:'Grant Log'} },
  feasibility: { color:'#C1443B', name:{id:'Feasibility', en:'Feasibility'} },
};
const CHART_CATS = ['vaskular','nonvaskular','paper','lainlain'];

// Warna & urutan status untuk chart status + card status
// (dipakai bersama oleh kartu status dan donut "Status Project")
const STATUS_ORDER = ['ongoing','review','done','late'];
const STATUS_META = {
  ongoing: { color:'#3B82C4' },
  review:  { color:'#C97A2B' },
  done:    { color:'#1E8E5A' },
  late:    { color:'#C1443B' },
};

// =========================================================
// KAMUS BAHASA
// =========================================================
const I18N = {
  id: {
    clinicalTitle:'Penelitian Klinis', clinicalCaption:'Kelola dan pantau semua penelitian klinis.',
    brandSub:'Divisi Penelitian Klinis', menu:'Menu', navMyDash:'Dashboard Saya', navClinical:'Penelitian Klinis',
    navTracker:'Project Tracker', subOverview:'Overview', subVascular:'Vaskular', subNonVascular:'Non-Vaskular',
    subPaper:'Paper', subOther:'Lain-lain', subGrant:'Grant Log', subFeasibility:'Feasibility Study Log',
    admin:'Administrasi', navUserMgmt:'Manajemen User', searchPlaceholder:'Cari project, paper, grant...', demoRole:'Demo peran:',
    myProfile:'Profil Saya', settings:'Pengaturan', logout:'Keluar',
    kpiTotal:'Total Proyek',
    kpiOngoingCard:'Berjalan', kpiReviewCard:'Review', kpiDoneCard:'Selesai', kpiLateCard:'Terlambat',
    catTitle:'Project per Kategori', statusTitle:'Status Project', trendTitle:'Trend Project per Tahun',
    thItem:'Item', thCategory:'Kategori', thDeadline:'Tenggat', thStatus:'Status', thProjectName:'Nama Project', thPic:'PIC', thLastUpdate:'Update Terakhir',
    greeting:'Selamat pagi, dr. Rani 👋',
    capMyDash:'Menampilkan project yang kamu kelola.',
    capOverviewAll:'Menampilkan seluruh project dari semua anggota tim.',
    capOverviewCat: cat => `Menampilkan seluruh project kategori ${CATEGORY_META[cat].name.id} dari semua anggota tim.`,
    totalProject: n => `Total ${n} project`, listTitleMine:'Project Tracker — Saya', listTitleAll:'Project Tracker — Gabungan',
    noDeadline:'Tidak ada tenggat terdekat.',
    st:{ongoing:'Berjalan', review:'Review', done:'Selesai', late:'Terlambat'},
    prevPage:'Sebelumnya', nextPage:'Berikutnya',
    pageInfo: (page, total) => `Halaman ${page} dari ${total}`,
    userMgmtGreeting:'Manajemen User', userMgmtCaption:'Kelola permintaan akun baru dan hak akses tim.',
    lockedMsg:'Halaman ini hanya bisa diakses oleh Admin. Beralih ke mode Admin di kanan atas untuk melihatnya.',
    pendingTitle:'Permintaan Akun Baru', pendingCount: n => `${n} menunggu`, pendingEmpty:'Tidak ada permintaan baru.',
    existingUsersTitle:'Daftar User', userCount: n => `${n} user`,
    colName:'Nama', colEmail:'Email', colRequested:'Tanggal Daftar', colAction:'Aksi', colRole:'Role', colStatus:'Status',
    roleAdmin:'Admin', roleViewer:'Viewer', statusActive:'Aktif', approve:'Terima', reject:'Tolak', remove:'Hapus',
  },
  en: {
    clinicalTitle:'Clinical Research', clinicalCaption:'Manage and monitor all clinical studies.',
    brandSub:'Clinical Research Division', menu:'Menu', navMyDash:'My Dashboard', navClinical:'Clinical Research',
    navTracker:'Project Tracker', subOverview:'Overview', subVascular:'Vascular', subNonVascular:'Non-Vascular',
    subPaper:'Paper', subOther:'Other', subGrant:'Grant Log', subFeasibility:'Feasibility Study Log',
    admin:'Administration', navUserMgmt:'User Management', searchPlaceholder:'Search projects, papers, grants...', demoRole:'Demo role:',
    myProfile:'My Profile', settings:'Settings', logout:'Log Out',
    kpiTotal:'Total Projects',
    kpiOngoingCard:'Ongoing', kpiReviewCard:'In Review', kpiDoneCard:'Done', kpiLateCard:'Overdue',
    catTitle:'Projects by Category', statusTitle:'Project Status', trendTitle:'Project Trend by Year',
    thItem:'Item', thCategory:'Category', thDeadline:'Deadline', thStatus:'Status', thProjectName:'Project Name', thPic:'Owner', thLastUpdate:'Last Update',
    greeting:'Good morning, dr. Rani 👋',
    capMyDash:'Showing projects you manage.',
    capOverviewAll:'Showing every project across the whole team.',
    capOverviewCat: cat => `Showing every ${CATEGORY_META[cat].name.en} project across the whole team.`,
    totalProject: n => `${n} projects total`, listTitleMine:'Project Tracker — Mine', listTitleAll:'Project Tracker — Combined',
    noDeadline:'No upcoming deadlines.',
    st:{ongoing:'Ongoing', review:'In Review', done:'Done', late:'Overdue'},
    prevPage:'Previous', nextPage:'Next',
    pageInfo: (page, total) => `Page ${page} of ${total}`,
    userMgmtGreeting:'User Management', userMgmtCaption:'Manage new account requests and team access.',
    lockedMsg:'This page is Admin-only. Switch to Admin mode in the top right to view it.',
    pendingTitle:'New Account Requests', pendingCount: n => `${n} pending`, pendingEmpty:'No new requests.',
    existingUsersTitle:'User List', userCount: n => `${n} users`,
    colName:'Name', colEmail:'Email', colRequested:'Requested On', colAction:'Action', colRole:'Role', colStatus:'Status',
    roleAdmin:'Admin', roleViewer:'Viewer', statusActive:'Active', approve:'Approve', reject:'Reject', remove:'Remove',
  }
};