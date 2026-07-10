/**
 * Main - ResearchOps
 * Gabungan dari template dan logic ResearchOps
 *
 * PERBAIKAN YANG SUDAH DITERAPKAN DI FILE INI:
 * 1. Guard: buildCatFilters()/setPage() awal hanya jalan jika halaman punya #dashboard-body
 * 2. applyI18n() tidak lagi memanggil setPage() di halaman yang tidak punya #dashboard-body
 * 3. Baca data-initial-page / data-initial-cat dari <body> — sehingga tidak perlu lagi
 *    script inline "setPage('tracker','xxx')" di tiap file HTML
 * 4. escapeHtml() ditambahkan dan dipakai di semua tempat yang menyisipkan data
 *    dinamis (nama, email, dll) ke innerHTML — mencegah XSS
 * 5. approveUser/rejectUser/removeUser memakai splice() in-place, bukan reassignment
 *    (aman walau PENDING/USERS dideklarasikan dengan const di config.js)
 */

'use strict';

// =========================================================
// TEMPLATE CODE (dari main.js template)
// =========================================================

let menu, animate;

document.addEventListener('DOMContentLoaded', function () {
  // class for ios specific styles
  if (navigator.userAgent.match(/iPhone|iPad|iPod/i)) {
    document.body.classList.add('ios');
  }
});

(function () {
  // Initialize menu
  //-----------------

  let layoutMenuEl = document.querySelectorAll('#layout-menu');
  layoutMenuEl.forEach(function (element) {
    menu = new Menu(element, {
      orientation: 'vertical',
      closeChildren: false
    });
    // Change parameter to true if you want scroll animation
    window.Helpers.scrollToActive((animate = false));
    window.Helpers.mainMenu = menu;
  });

  // Initialize menu togglers and bind click on each
  let menuToggler = document.querySelectorAll('.layout-menu-toggle');
  menuToggler.forEach(item => {
    item.addEventListener('click', event => {
      event.preventDefault();
      window.Helpers.toggleCollapsed();
    });
  });

  // Display menu toggle (layout-menu-toggle) on hover with delay
  let delay = function (elem, callback) {
    let timeout = null;
    elem.onmouseenter = function () {
      // Set timeout to be a timer which will invoke callback after 300ms (not for small screen)
      if (!Helpers.isSmallScreen()) {
        timeout = setTimeout(callback, 300);
      } else {
        timeout = setTimeout(callback, 0);
      }
    };

    elem.onmouseleave = function () {
      // Clear any timers set to timeout
      document.querySelector('.layout-menu-toggle').classList.remove('d-block');
      clearTimeout(timeout);
    };
  };
  if (document.getElementById('layout-menu')) {
    delay(document.getElementById('layout-menu'), function () {
      // not for small screen
      if (!Helpers.isSmallScreen()) {
        document.querySelector('.layout-menu-toggle').classList.add('d-block');
      }
    });
  }

  // Display in main menu when menu scrolls
  let menuInnerContainer = document.getElementsByClassName('menu-inner'),
    menuInnerShadow = document.getElementsByClassName('menu-inner-shadow')[0];
  if (menuInnerContainer.length > 0 && menuInnerShadow) {
    menuInnerContainer[0].addEventListener('ps-scroll-y', function () {
      if (this.querySelector('.ps__thumb-y').offsetTop) {
        menuInnerShadow.style.display = 'block';
      } else {
        menuInnerShadow.style.display = 'none';
      }
    });
  }

  // Init helpers & misc
  // --------------------

  // Init BS Tooltip
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Accordion active class
  const accordionActiveFunction = function (e) {
    if (e.type == 'show.bs.collapse' || e.type == 'show.bs.collapse') {
      e.target.closest('.accordion-item').classList.add('active');
    } else {
      e.target.closest('.accordion-item').classList.remove('active');
    }
  };

  const accordionTriggerList = [].slice.call(document.querySelectorAll('.accordion'));
  const accordionList = accordionTriggerList.map(function (accordionTriggerEl) {
    accordionTriggerEl.addEventListener('show.bs.collapse', accordionActiveFunction);
    accordionTriggerEl.addEventListener('hide.bs.collapse', accordionActiveFunction);
  });

  // Auto update layout based on screen size
  window.Helpers.setAutoUpdate(true);

  // Toggle Password Visibility
  window.Helpers.initPasswordToggle();

  // Speech To Text
  window.Helpers.initSpeechToText();

  // Manage menu expanded/collapsed with templateCustomizer & local storage
  //------------------------------------------------------------------

  // If current layout is horizontal OR current window screen is small (overlay menu) than return from here
  if (window.Helpers.isSmallScreen()) {
    return;
  }

  // If current layout is vertical and current window screen is > small

  // Auto update menu collapsed/expanded based on the themeConfig
  window.Helpers.setCollapsed(true, false);
})();

// Utils
function isMacOS() {
  return /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
}

// =========================================================
// RESEARCHOPS CODE (logic tambahan)
// =========================================================

// =========================================================
// STATE GLOBAL
// =========================================================
let currentLang = 'id';
let currentPage = 'myDashboard';
let currentCat  = 'all';
let currentRole = 'admin';
let chart;

// =========================================================
// UTIL: escapeHtml — mencegah XSS saat menyisipkan data
// dinamis (nama, email, dsb) ke dalam innerHTML
// =========================================================
function escapeHtml(str){
  if (str === null || str === undefined) return '';
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

// =========================================================
// FUNGSI UTAMA
// =========================================================

function applyI18n(){
  const dict = I18N[currentLang];
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    if(dict[key] !== undefined) {
      if(typeof dict[key] === 'function') {
        el.textContent = dict[key]('');
      } else {
        el.textContent = dict[key];
      }
    }
  });
  const btnId = document.getElementById('btn-id');
  const btnEn = document.getElementById('btn-en');
  if(btnId) btnId.classList.toggle('active', currentLang==='id');
  if(btnEn) btnEn.classList.toggle('active', currentLang==='en');

  // Hanya panggil setPage kalau halaman ini memang punya elemen dashboard
  // (mencegah render() dipanggil sia-sia di halaman seperti penelitian-klinis.html)
  if (document.getElementById('dashboard-body')) {
    setPage(currentPage, currentCat);
  }
}

function setLang(l){ 
  currentLang = l; 
  applyI18n(); 
}

function toggleSub(el){ 
  if(!el) return;
  el.classList.toggle('open'); 
  const submenu = el.nextElementSibling;
  if(submenu) submenu.classList.toggle('show'); 
}

function buildCatFilters(){
  const wrap = document.getElementById('cat-filters');
  if(!wrap) return;
  const dict = I18N[currentLang];
  const cats = ['all', ...Object.keys(CATEGORY_META)];
  wrap.innerHTML = cats.map(c=>{
    const label = c==='all' ? dict.allChip : CATEGORY_META[c].name[currentLang];
    return `<button type="button" class="filter-chip ${c === currentCat ? 'active' : ''}" data-chip="${escapeHtml(c)}" onclick="setPage('tracker','${escapeHtml(c)}')">${escapeHtml(label)}</button>`;
  }).join('');
}

function getDataset(){
  if(currentPage === 'myDashboard') return PROJECTS.filter(p => p.pic === CURRENT_USER);
  if(currentCat === 'all') return PROJECTS;
  return PROJECTS.filter(p => p.category === currentCat);
}

function render(){
  const dict = I18N[currentLang];
  const dataset = getDataset();
  
  // Update category filters
  const catFilters = document.getElementById('cat-filters');
  if(catFilters) {
    catFilters.style.display = currentPage === 'tracker' ? 'flex' : 'none';
  }
  
  // Update filter chips
  document.querySelectorAll('.filter-chip').forEach(chip=>{
    chip.classList.toggle('active', chip.dataset.chip === currentCat);
  });

  // Update view caption
  const viewCaption = document.getElementById('view-caption');
  if(viewCaption) {
    if(currentPage === 'myDashboard'){
      viewCaption.textContent = dict.capMyDash;
    } else {
      viewCaption.textContent = currentCat === 'all' ? dict.capOverviewAll : dict.capOverviewCat(currentCat);
    }
  }

  // Update list title
  const listTitle = document.getElementById('list-title');
  if(listTitle) {
    listTitle.textContent = currentPage === 'myDashboard' ? dict.listTitleMine : dict.listTitleAll;
  }

  // KPIs
  const aktif  = dataset.filter(p => p.status === 'ongoing' || p.status === 'review').length;
  const review = dataset.filter(p => p.status === 'review').length;
  const grant  = dataset.filter(p => p.category === 'grant' && p.status !== 'done').length;
  const paper  = dataset.filter(p => p.category === 'paper').length;
  
  const kpiAktif = document.getElementById('kpi-aktif');
  const kpiReview = document.getElementById('kpi-review');
  const kpiGrant = document.getElementById('kpi-grant');
  const kpiPaper = document.getElementById('kpi-paper');
  
  if(kpiAktif) kpiAktif.textContent = aktif;
  if(kpiReview) kpiReview.textContent = review;
  if(kpiGrant) kpiGrant.textContent = grant;
  if(kpiPaper) kpiPaper.textContent = paper;
  
  const kpiAktifSub = document.getElementById('kpi-aktif-sub');
  const kpiReviewSub = document.getElementById('kpi-review-sub');
  const kpiGrantSub = document.getElementById('kpi-grant-sub');
  const kpiPaperSub = document.getElementById('kpi-paper-sub');
  
  if(kpiAktifSub) kpiAktifSub.textContent = currentLang==='id' ? `dari ${dataset.length} project` : `of ${dataset.length} projects`;
  if(kpiReviewSub) kpiReviewSub.textContent = currentLang==='id' ? 'perlu ditindaklanjuti' : 'need follow-up';
  if(kpiGrantSub) kpiGrantSub.textContent = currentLang==='id' ? 'sedang berjalan' : 'currently active';
  if(kpiPaperSub) kpiPaperSub.textContent = currentLang==='id' ? 'total submisi' : 'total submissions';

  // Chart
  const chartCol = document.getElementById('chart-col');
  const showChart = !(currentPage === 'tracker' && currentCat !== 'all' && !CHART_CATS.includes(currentCat));
  if(chartCol) chartCol.style.display = showChart ? 'block' : 'none';

  const chartCats = currentPage === 'tracker' && CHART_CATS.includes(currentCat) ? [currentCat] : CHART_CATS;
  const catCounts = chartCats.map(c => dataset.filter(p => p.category === c).length);
  const total = catCounts.reduce((a,b)=>a+b,0);
  
  const catTotalLabel = document.getElementById('cat-total-label');
  if(catTotalLabel) catTotalLabel.textContent = dict.totalProject(dataset.length);

  if(showChart && typeof ApexCharts !== 'undefined'){
    const catChart = document.getElementById('catChart');
    if(catChart) {
      if(chart) chart.destroy();
      chart = new ApexCharts(catChart, {
        chart:{ type:'donut', height:230, fontFamily: window.config?.fontFamily || "'Public Sans', sans-serif" },
        series: total > 0 ? catCounts : [1],
        labels: chartCats.map(c => CATEGORY_META[c].name[currentLang]),
        colors: chartCats.map(c => CATEGORY_META[c].color),
        dataLabels:{ enabled:false },
        legend:{ position:'bottom', fontSize:'12.5px', markers:{ width:9, height:9 } },
        plotOptions:{ pie:{ donut:{ size:'72%', labels:{ show:true,
          total:{ show:true, label:'Total', fontSize:'12px', color: window.config?.colors?.textMuted || '#8A94A0', formatter:() => dataset.length },
          value:{ fontSize:'22px', fontWeight:800, color: window.config?.colors?.headingColor || '#12253B' } } } } },
        stroke:{ width:0 }
      });
      chart.render();
    }
  }

  // Deadlines
  const withDeadline = dataset.filter(p => p.deadline).sort((a,b)=> new Date(a.deadline) - new Date(b.deadline));
  const deadlineBody = document.getElementById('deadline-body');
  if(deadlineBody) {
    if(withDeadline.length === 0){
      deadlineBody.innerHTML = `<tr><td colspan="4" class="text-secondary text-center py-3">${escapeHtml(dict.noDeadline)}</td></tr>`;
    } else {
      deadlineBody.innerHTML = withDeadline.map(p=>`
        <tr>
          <td class="fw-semibold">${escapeHtml(p.name[currentLang])}</td>
          <td class="text-secondary">${escapeHtml(CATEGORY_META[p.category].name[currentLang])}</td>
          <td class="mono text-secondary">${formatDate(p.deadline)}</td>
          <td><span class="status-pill st-${escapeHtml(p.status)}">${escapeHtml(dict.st[p.status])}</span></td>
        </tr>`).join('');
    }
  }

  // Projects table
  const projectBody = document.getElementById('project-body');
  if(projectBody) {
    projectBody.innerHTML = dataset.slice(0, 10).map(p=>`
      <tr>
        <td class="fw-semibold">${escapeHtml(p.name[currentLang])}</td>
        <td class="text-secondary">${escapeHtml(CATEGORY_META[p.category].name[currentLang])}</td>
        <td class="text-secondary">${escapeHtml(p.pic)}</td>
        <td class="text-secondary">${escapeHtml(p.lastUpdate[currentLang])}</td>
        <td><span class="status-pill st-${escapeHtml(p.status)}">${escapeHtml(dict.st[p.status])}</span></td>
      </tr>`).join('');
  }
}

function renderUserManagement(){
  const dict = I18N[currentLang];
  
  const pendingCount = document.getElementById('pending-count');
  const userCount = document.getElementById('user-count');
  if(pendingCount) pendingCount.textContent = dict.pendingCount(PENDING.length);
  if(userCount) userCount.textContent = dict.userCount(USERS.length);

  const pendingBody = document.getElementById('pending-body');
  if(pendingBody) {
    pendingBody.innerHTML = PENDING.length === 0
      ? `<tr><td colspan="4" class="text-secondary text-center py-3">${escapeHtml(dict.pendingEmpty)}</td></tr>`
      : PENDING.map(p => `
        <tr>
          <td class="fw-semibold"><span class="avatar-sm">${escapeHtml(initials(p.name))}</span>${escapeHtml(p.name)}</td>
          <td class="text-secondary">${escapeHtml(p.email)}</td>
          <td class="mono text-secondary">${formatDate(p.requested)}</td>
          <td>
            <button type="button" class="btn-approve me-2" onclick="approveUser(${p.id})">${escapeHtml(dict.approve)}</button>
            <button type="button" class="btn-reject" onclick="rejectUser(${p.id})">${escapeHtml(dict.reject)}</button>
          </td>
        </tr>`).join('');
  }

  const userBody = document.getElementById('user-body');
  if(userBody) {
    userBody.innerHTML = USERS.map(u => `
      <tr>
        <td class="fw-semibold"><span class="avatar-sm">${escapeHtml(initials(u.name))}</span>${escapeHtml(u.name)}</td>
        <td class="text-secondary">${escapeHtml(u.email)}</td>
        <td>
          <select class="role-select" onchange="changeRole(${u.id}, this.value)">
            <option value="viewer" ${u.role==='viewer'?'selected':''}>${escapeHtml(dict.roleViewer)}</option>
            <option value="admin" ${u.role==='admin'?'selected':''}>${escapeHtml(dict.roleAdmin)}</option>
          </select>
        </td>
        <td class="text-secondary"><span class="status-dot" style="background:var(--ok);"></span>${escapeHtml(dict.statusActive)}</td>
        <td><button type="button" class="btn-remove" onclick="removeUser(${u.id})">${escapeHtml(dict.remove)}</button></td>
      </tr>`).join('');
  }
}

function initials(name){
  return name.replace('dr.','').trim().split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
}

// Catatan: pakai splice() in-place (bukan reassignment "PENDING = ...")
// supaya tetap aman walau PENDING/USERS dideklarasikan dengan `const` di config.js
function approveUser(id){
  const idx = PENDING.findIndex(x => x.id === id);
  if(idx === -1) return;
  const p = PENDING[idx];
  USERS.push({ id:p.id, name:p.name, email:p.email, role:'viewer' });
  PENDING.splice(idx, 1);
  renderUserManagement();
}

function rejectUser(id){
  const idx = PENDING.findIndex(x => x.id === id);
  if(idx !== -1) PENDING.splice(idx, 1);
  renderUserManagement();
}

function changeRole(id, role){
  const u = USERS.find(x=>x.id===id);
  if(u) u.role = role;
  renderUserManagement();
}

function removeUser(id){
  const idx = USERS.findIndex(x => x.id === id);
  if(idx !== -1) USERS.splice(idx, 1);
  renderUserManagement();
}

function formatDate(iso){
  if(!iso) return '-';
  const d = new Date(iso);
  const monthsId = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const monthsEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const m = currentLang === 'id' ? monthsId[d.getMonth()] : monthsEn[d.getMonth()];
  return `${d.getDate()} ${m} ${d.getFullYear()}`;
}

function setPage(page, cat){
  currentPage = page;
  currentCat = cat || 'all';
  
  // Update nav links
  document.querySelectorAll('.menu-item[data-page]').forEach(el=>{
    el.classList.toggle('active', el.dataset.page === page);
  });
  document.querySelectorAll('.menu-sub a[data-cat]').forEach(el=>{
    el.classList.toggle('active', page === 'tracker' && el.dataset.cat === currentCat);
  });

  const dict = I18N[currentLang];
  const isUserMgmt = page === 'userManagement';
  const blocked = isUserMgmt && currentRole !== 'admin';

  const catFilters = document.getElementById('cat-filters');
  const dashboardBody = document.getElementById('dashboard-body');
  const usermgmtBody = document.getElementById('usermgmt-body');
  const lockedMsg = document.getElementById('locked-msg');
  
  if(catFilters) catFilters.style.display = (!blocked && page === 'tracker') ? 'flex' : 'none';
  if(dashboardBody) dashboardBody.style.display = (!blocked && !isUserMgmt) ? 'block' : 'none';
  if(usermgmtBody) usermgmtBody.style.display = (!blocked && isUserMgmt) ? 'block' : 'none';
  if(lockedMsg) lockedMsg.style.display = blocked ? 'flex' : 'none';

  const greetingTitle = document.getElementById('greeting-title');
  const viewCaption = document.getElementById('view-caption');
  
  if(isUserMgmt){
    if(greetingTitle) greetingTitle.textContent = dict.userMgmtGreeting;
    if(viewCaption) viewCaption.textContent = dict.userMgmtCaption;
    if(!blocked && typeof RT === 'undefined') renderUserManagement();
  } else {
    if(greetingTitle) greetingTitle.textContent = dict.greeting;
  }

  if(!isUserMgmt && typeof RT === 'undefined') render();
}

function setRole(role){
  currentRole = role;
  const btnViewer = document.getElementById('btn-viewer');
  const btnAdmin = document.getElementById('btn-admin');
  const roleCaption = document.getElementById('role-caption');
  
  if(btnViewer) btnViewer.classList.toggle('active', role==='viewer');
  if(btnAdmin) btnAdmin.classList.toggle('active', role==='admin');
  if(roleCaption) roleCaption.textContent = role==='admin' ? 'Admin' : 'Viewer';
  
  document.querySelectorAll('[data-admin-only]').forEach(el=>{ 
    el.classList.toggle('locked', role!=='admin'); 
  });

  // Simpan ke localStorage + kirim custom event, supaya halaman lain
  // (mis. penelitian-klinis.html) yang punya script terpisah dari main.js
  // bisa ikut bereaksi terhadap perubahan role tanpa reload halaman.
  try { localStorage.setItem('userRole', role); } catch(e) {}
  document.dispatchEvent(new CustomEvent('roleChanged', { detail: role }));

  setPage(currentPage, currentCat);
}

// =========================================================
// INITIALIZATION - Gabungan dengan template
// =========================================================
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.nav-link-c').forEach(el=>{ 
    if(el.querySelector('.chev')) {
      el.addEventListener('click', function(e) {
        e.preventDefault();
        toggleSub(this);
      });
    }
  });

  currentPage = document.body.dataset.initialPage || 'myDashboard';
  currentCat  = document.body.dataset.initialCat  || 'all';

  var savedRole = (localStorage.getItem('userRole') === 'admin') ? 'admin' : 'viewer';
  setRole(savedRole);

  applyI18n();

  if (document.getElementById('dashboard-body')) {
    buildCatFilters();
    setPage(currentPage, currentCat);
  }
});