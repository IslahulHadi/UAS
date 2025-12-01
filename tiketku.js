// tiketku.js
// JS native global untuk semua halaman TiketKU

document.addEventListener('DOMContentLoaded', () => {
  setupGlobalNav();
  setupHomePage();
  setupAllEventPage();
  setupNearestEventPage();
  setupDetailTicketPage();
  setupJualTiketPage();
  setupKategoriPage();
});

/* ===========================
   Helper umum
   =========================== */

function getCurrentFileName() {
  const path = window.location.pathname;
  const file = path.split('/').pop();
  return file || 'home.html';
}

function formatRupiah(number) {
  const n = Number(number) || 0;
  return 'Rp ' + n.toLocaleString('id-ID');
}

function parseRupiah(text) {
  if (!text) return 0;
  const digits = text.toString().replace(/[^\d]/g, '');
  return Number(digits || '0');
}

/* ===========================
   1. NAVBAR GLOBAL
   =========================== */

function setupGlobalNav() {
  const navMap = {
    'TiketKU': 'home.html',
    'Beranda': 'home.html',
    'Semua Acara': 'allevent.html',
    'Kategori': 'kategori.html',
    'Jual Tiket': 'jualtiket.html',
    'Acara Terdekat': 'acaraterdekat.html'
  };

  // Perbaiki href yang masih "#"
  const navLinks = document.querySelectorAll(
    '.nav-links a, nav.navbar a.nav-link, nav.navbar a.navbar-brand'
  );

  navLinks.forEach(link => {
    const text = link.textContent.trim();
    const currentHref = link.getAttribute('href');
    if (navMap[text] && (!currentHref || currentHref === '#')) {
      link.setAttribute('href', navMap[text]);
    }
  });

  // Set link aktif berdasarkan file saat ini
  const currentFile = getCurrentFileName();

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const targetFile = href.split('/').pop();

    link.classList.remove('active', 'nav-link-active');

    if (targetFile === currentFile) {
      // banyak css kamu pakai kedua nama class ini
      link.classList.add('active', 'nav-link-active');
    }
  });
}

/* ===========================
   2. HOME PAGE (home.html)
   =========================== */

function setupHomePage() {
  // Cek elemen khas home
  const heroTitle = document.querySelector('.hero-title');
  const searchRow = document.querySelector('.search-row');

  if (!heroTitle || !searchRow) return;

  const searchInput = document.querySelector('.search-input');
  const searchButton = document.querySelector('.btn-search');
  const nearestButton = document.querySelector('.btn-outline-custom');

  if (searchInput && searchButton) {
    attachSearchToAllEvent(searchInput, searchButton);
  }

  if (nearestButton) {
    nearestButton.addEventListener('click', () => {
      window.location.href = 'acaraterdekat.html';
    });
  }
}

/* ===========================
   3. ALL EVENT PAGE (allevent.html)
   =========================== */

function setupAllEventPage() {
  // Cek title section "Acara Tersedia" sebagai identitas halaman
  const sectionTitle = document.querySelector('.section-title');
  if (!sectionTitle || sectionTitle.textContent.trim() !== 'Acara Tersedia') return;

  const cards = Array.from(document.querySelectorAll('.event-card'));
  if (!cards.length) return;

  const searchInput = document.querySelector('.search-input');
  const searchButton = document.querySelector('.btn-search');

  function applyFilter() {
    if (!searchInput) return;

    const query = searchInput.value.trim().toLowerCase();
    cards.forEach(card => {
      const col = card.closest('[class*="col-"]') || card;
      if (!query) {
        col.style.display = '';
        return;
      }
      const text = card.textContent.toLowerCase();
      col.style.display = text.includes(query) ? '' : 'none';
    });
  }

  if (searchInput && searchButton) {
    // Filter lokal (tanpa redirect)
    searchButton.addEventListener('click', e => {
      e.preventDefault();
      applyFilter();
    });

    searchInput.addEventListener('input', () => applyFilter());
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyFilter();
      }
    });
  }

  // Kalau datang dari home/kategori dengan ?q=... / ?query=... / ?kategori=...
  const params = new URLSearchParams(window.location.search);
  const q =
    params.get('q') ||
    params.get('query') ||
    params.get('kategori');

  if (q && searchInput) {
    searchInput.value = q;
    applyFilter();
  }
}

/* ===========================
   4. ACARA TERDEKAT (acaraterdekat.html)
   =========================== */

function setupNearestEventPage() {
  const filterCard = document.querySelector('.filter-card');
  const eventCards = Array.from(document.querySelectorAll('.event-card'));
  if (!filterCard || !eventCards.length) return;

  const searchInput = filterCard.querySelector('input[type="text"]');
  const kategoriSelect = filterCard.querySelector('select');
  const cariButton = filterCard.querySelector('button.btn-primary');

  // mapping kategori berdasarkan index kartu (supaya tidak mengubah HTML)
  const categoriesByIndex = [
    'Musik',          // Konser Musik Senja
    'Workshop',       // Workshop Fotografi Jalanan
    'Seni & Teater',  // Pesta Dansa 90an
    'Musik'           // Festival Jazz Tahunan
  ];

  eventCards.forEach((card, index) => {
    const category = categoriesByIndex[index] || 'Lainnya';
    card.dataset.category = category;
  });

  function applyNearestFilter() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const selectedCategory = kategoriSelect?.value || 'Semua Kategori';

    eventCards.forEach(card => {
      const col = card.closest('[class*="col-"]') || card;
      const text = card.textContent.toLowerCase();
      const cardCategory = card.dataset.category || '';

      let matchText = !q || text.includes(q);
      let matchCategory =
        selectedCategory === 'Semua Kategori' ||
        cardCategory === selectedCategory;

      col.style.display = matchText && matchCategory ? '' : 'none';
    });
  }

  if (cariButton) {
    cariButton.addEventListener('click', e => {
      e.preventDefault();
      applyNearestFilter();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyNearestFilter();
      }
    });
  }

  if (kategoriSelect) {
    kategoriSelect.addEventListener('change', applyNearestFilter);
  }
}

/* ===========================
   5. DETAIL / BELI TIKET (belitiket.html)
   =========================== */

function setupDetailTicketPage() {
  const sidebar = document.querySelector('.detail-sidebar');
  if (!sidebar) return;

  const ticketCards = Array.from(sidebar.querySelectorAll('.ticket-card'));
  const totalValueEl = sidebar.querySelector('.detail-total-value');
  const payBtn = sidebar.querySelector('.detail-pay-btn');

  if (!ticketCards.length || !totalValueEl || !payBtn) return;

  function recalcTotal() {
    let total = 0;
    ticketCards.forEach(card => {
      const qtyEl = card.querySelector('.ticket-qty-value');
      const priceEl = card.querySelector('.ticket-price');

      const qty = Number(qtyEl?.textContent || '0') || 0;
      const price = parseRupiah(priceEl?.textContent || '0');

      total += qty * price;
    });

    totalValueEl.textContent = formatRupiah(total);
    payBtn.disabled = total === 0;
  }

  ticketCards.forEach(card => {
    const qtyBtns = card.querySelectorAll('.ticket-qty-btn');
    const qtyEl = card.querySelector('.ticket-qty-value');
    if (!qtyEl || qtyBtns.length !== 2) return;

    let currentQty = Number(qtyEl.textContent || '0') || 0;

    const updateQty = newQty => {
      if (newQty < 0) newQty = 0;
      currentQty = newQty;
      qtyEl.textContent = String(currentQty);
      recalcTotal();
    };

    const minusBtn = qtyBtns[0];
    const plusBtn = qtyBtns[1];

    minusBtn.addEventListener('click', () => {
      updateQty(currentQty - 1);
    });

    plusBtn.addEventListener('click', () => {
      updateQty(currentQty + 1);
    });
  });

  // Hitung ulang awal
  recalcTotal();

  // Simulasi klik bayar (demo)
  payBtn.addEventListener('click', e => {
    e.preventDefault();
    if (payBtn.disabled) return;
    alert('Pembayaran berhasil (demo). Di versi asli bisa diarahkan ke halaman pembayaran.');
  });
}

/* ===========================
   6. JUAL TIKET (jualtiket.html)
   =========================== */

function setupJualTiketPage() {
  const formWrapper = document.querySelector('.card-form');
  if (!formWrapper) return;

  const form = formWrapper.querySelector('form');
  if (!form) return;

  const priceInput = form.querySelector('#ticket-price');

  // Format harga otomatis (Rupiah dengan titik)
  if (priceInput) {
    priceInput.addEventListener('input', e => {
      const raw = e.target.value.replace(/[^\d]/g, '');
      if (!raw) {
        e.target.value = '';
        return;
      }
      const num = Number(raw);
      e.target.value = num.toLocaleString('id-ID');
    });
  }

  // Validasi ringan saat submit
  form.addEventListener('submit', e => {
    const requiredIds = [
      'event-name',
      'event-date',
      'event-venue',
      'ticket-category',
      'ticket-quantity',
      'ticket-price'
    ];

    const missing = requiredIds.filter(id => {
      const field = form.querySelector('#' + id);
      if (!field) return false;
      return !String(field.value).trim();
    });

    if (missing.length) {
      e.preventDefault();
      alert('Harap lengkapi semua field wajib sebelum mengirim formulir.');
      return;
    }

    e.preventDefault();
    alert('Formulir jual tiket berhasil dikirim (demo). Di versi asli bisa dikirim ke server.');
  });
}

/* ===========================
   7. KATEGORI (kategori.html)
   =========================== */

function setupKategoriPage() {
  const sectionTitle = document.querySelector('.section-title');
  const heroTitle = document.querySelector('.hero-title');

  if (!sectionTitle || !heroTitle) return; // supaya fungsi ini hanya jalan di kategori

  // Search → redirect ke allevent.html?q=...
  const searchForm = document.querySelector('.search-form');
  const searchInput = document.querySelector('.search-input');
  const searchButton = document.querySelector('.search-button');

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      redirectToAllEvent(searchInput.value);
    });
  }

  if (searchButton && searchInput) {
    searchButton.addEventListener('click', e => {
      e.preventDefault();
      redirectToAllEvent(searchInput.value);
    });
  }

  // Klik kartu kategori → allevent.html?kategori=NamaKategori
  const categoryCards = document.querySelectorAll('.category-card');

  categoryCards.forEach(card => {
    const titleEl = card.querySelector('.category-title');
    const link = card.querySelector('a.stretched-link');

    const kategoriName = titleEl ? titleEl.textContent.trim() : '';

    const handler = e => {
      if (e) e.preventDefault();
      if (!kategoriName) return;
      const url = new URL('allevent.html', window.location.origin);
      url.searchParams.set('kategori', kategoriName);
      window.location.href = url.toString();
    };

    card.addEventListener('click', handler);
    if (link) {
      link.addEventListener('click', handler);
    }
  });
}

/* ===========================
   8. Helper untuk redirect search
   =========================== */

function redirectToAllEvent(query) {
  const url = new URL('allevent.html', window.location.origin);
  if (query && query.trim()) {
    url.searchParams.set('q', query.trim());
  }
  window.location.href = url.toString();
}

function attachSearchToAllEvent(inputEl, buttonEl) {
  if (!inputEl || !buttonEl) return;

  buttonEl.addEventListener('click', e => {
    e.preventDefault();
    redirectToAllEvent(inputEl.value);
  });

  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      redirectToAllEvent(inputEl.value);
    }
  });
}
