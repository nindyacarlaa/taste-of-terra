/* ============================================================
   TASTE OF TERRA — app.js — FIXED v4
   Fix 1: Foto profil — uploadAvatar pakai _compressImage lalu Storage
   Fix 2: Gambar double di detail — hapus detail-body-img sebelum insert
   Fix 3: Profil — saveProfile update currentUser + re-render header
   Fix 4: Komentar — bisa hapus (milik sendiri) + balas komentar
   Fix 5: countByUser tidak bergantung allIds (pakai collectionGroup)
   ============================================================ */

const SEED_RECIPES = [
  {
    id:'rendang', name:'Rendang', image: null,
    desc:'Rendang adalah masakan khas Indonesia berbahan dasar daging sapi yang dimasak lama dengan santan dan rempah-rempah hingga bumbu meresap. Rasanya gurih, pedas, dan kaya rempah.',
    ingredients:['1 kg daging sapi, potong-potong','1 liter santan kental dari 2 butir kelapa','2 lembar daun kunyit','4 lembar daun jeruk','2 batang serai, memarkan','2 lembar daun salam','Garam secukupnya','10 siung bawang merah','5 siung bawang putih','10 buah cabai merah','3 cm jahe','3 cm lengkuas','3 cm kunyit'],
    steps:['Haluskan semua bumbu halus.','Tumis bumbu halus hingga harum dan matang.','Masukkan serai, daun jeruk, daun salam, dan daun kunyit.','Masukkan potongan daging sapi, aduk hingga berubah warna.','Tuang santan kental, masak dengan api sedang sambil diaduk.','Masak hingga santan menyusut dan bumbu meresap.','Terus masak api kecil sampai rendang cokelat gelap dan berminyak.'],
    author:'Chef Nusantara', authorId:'seed'
  },
  {
    id:'carbonara', name:'Fettucine Carbonara', image: null,
    desc:'Fettucine carbonara adalah hidangan pasta khas Italia dengan saus creamy berbahan telur, keju, dan daging asap. Rasanya gurih, lembut, dan lezat.',
    ingredients:['200 gr fettuccine','2 butir telur utuh + 1 kuning telur','80 gr keju parmesan','100 gr daging asap / smoked beef','2 siung bawang putih','Garam secukupnya','Lada hitam secukupnya'],
    steps:['Rebus fettuccine hingga al dente. Sisakan air rebusan.','Kocok telur + keju parmesan + lada hitam hingga kental.','Masak daging asap hingga keluar minyaknya, tambah bawang putih.','Masukkan fettuccine ke wajan, aduk. Matikan api.','Tuang campuran telur + keju, aduk cepat. Tambah air rebusan jika perlu.','Sajikan hangat dengan taburan keju.'],
    author:'Chef Italia', authorId:'seed'
  },
  {
    id:'ayamgeprek', name:'Ayam Geprek', image: null,
    desc:'Ayam geprek adalah hidangan ayam goreng renyah yang dihancurkan lalu dicampur sambal pedas.',
    ingredients:['2-4 potong ayam','3 siung bawang putih halus','Garam & lada secukupnya','1 butir telur','Tepung terigu secukupnya','Minyak untuk menggoreng','5-10 cabai rawit','2 siung bawang putih untuk sambal'],
    steps:['Marinasi ayam dengan bawang putih, garam, lada. Diamkan 30 menit.','Celupkan ayam ke telur kocok, balur tepung. Goreng hingga renyah.','Ulek cabai, bawang putih, garam, gula. Siram minyak panas.','Geprek ayam di atas sambal hingga tercampur.','Sajikan dengan nasi hangat dan lalapan.'],
    author:'Chef Geprek', authorId:'seed'
  },
  {
    id:'ramen', name:'Ramen', image: null,
    desc:'Ramen adalah makanan khas Jepang berupa mi kuah gurih dengan berbagai topping lezat.',
    ingredients:['200 gr mie ramen','1 liter kaldu ayam','2 sdm kecap asin','1 sdm mirin','1 sdt minyak wijen','Chashu, telur ramen, nori, daun bawang'],
    steps:['Rebus tulang ayam 2-4 jam untuk kaldu.','Campur kecap asin, mirin, gula sebagai tare.','Rebus mie ramen 2-3 menit, tiriskan.','Tuang kaldu ke mangkuk berisi tare + minyak wijen.','Masukkan mie, tambah topping. Sajikan.'],
    author:'Chef Osaka', authorId:'seed'
  },
  {
    id:'martabak', name:'Martabak Manis', image: null,
    desc:'Martabak manis adalah kue tebal lembut dengan pinggiran renyah dan topping beragam.',
    ingredients:['250 gr tepung terigu','1 sdm gula','½ sdt garam','½ sdt baking soda','½ sdt baking powder','300 ml air','1 butir telur','Margarin, cokelat, keju, kacang'],
    steps:['Campur tepung, gula, garam, baking powder, air. Diamkan 1 jam.','Tambah telur dan baking soda, aduk rata.','Panaskan teflon, tuang adonan, putar agar pinggiran renyah.','Tunggu pori-pori muncul, taburi gula, tutup hingga matang.','Olesi margarin, beri topping, lipat dan potong.'],
    author:'Chef Bandung', authorId:'seed'
  },
  {
    id:'brownies', name:'Brownies', image: null,
    desc:'Brownies adalah kue cokelat lembut dan padat yang populer sebagai camilan atau hidangan penutup.',
    ingredients:['150 gr dark chocolate','100 gr mentega','2 butir telur','150 gr gula','100 gr tepung terigu','30 gr cokelat bubuk','½ sdt garam','1 sdt vanili'],
    steps:['Lelehkan dark chocolate dan mentega bersama.','Kocok telur dan gula hingga rata.','Tuang cokelat leleh ke adonan telur, aduk.','Masukkan tepung, cokelat bubuk, garam, vanili. Aduk lipat.','Tuang ke loyang, panggang 170°C selama 25-30 menit.','Dinginkan sebelum dipotong. Sajikan.'],
    author:'Chef Bakery', authorId:'seed'
  }
];

// ================================================================
//  GLOBAL STATE
// ================================================================
let currentUser         = null;
let currentRecipeId     = null;
let deleteTargetId      = null;
let addImgFile          = null;
let recipesUnsubscribe  = null;
let commentsUnsubscribe = null;
let allFirebaseRecipes  = [];
// State untuk reply
let replyTargetId       = null; // commentId yang sedang di-reply

// ================================================================
//  DOM UTILS
// ================================================================
const $ = id => document.getElementById(id);

const showPage = id => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(id).classList.add('active');
  window.scrollTo(0, 0);
};

function toast(msg, type = '') {
  const t = $('toast');
  t.textContent = msg;
  t.className   = 'toast show ' + type;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function initials(name = '') {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
}

function fmtDate(val) {
  if (!val) return 'baru saja';
  try {
    const d = val?.toDate ? val.toDate() : new Date(val);
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  } catch { return '-'; }
}

// ================================================================
//  ALL RECIPES
// ================================================================
function getAllRecipes() {
  const fbIds = new Set(allFirebaseRecipes.map(r => r.id));
  const seeds = SEED_RECIPES.filter(r => !fbIds.has(r.id));
  return [...allFirebaseRecipes, ...seeds];
}

function getRecipe(id) {
  return getAllRecipes().find(r => r.id === id) || null;
}

// ================================================================
//  BOOT
// ================================================================
window.addEventListener('DOMContentLoaded', () => {
  const brandImgEl = $('login-brand-svg');
  if (brandImgEl && window.FoodImages) brandImgEl.innerHTML = FoodImages.brandSVG;

  AuthService.onAuthStateChanged(async user => {
    if (user) {
      currentUser = user;
      await onLogin();
    } else {
      currentUser = null;
      showPage('page-login');
    }
  });
});

// ================================================================
//  AUTH
// ================================================================
function switchTab(tab) {
  $('form-login').style.display    = tab === 'login'    ? 'block' : 'none';
  $('form-register').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.tab-btn').forEach((b, i) => {
    b.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
}

async function login() {
  const email = $('l-email').value.trim().toLowerCase();
  const pass  = $('l-pass').value;
  if (!email || !pass) return toast('Isi email dan password!', 'err');
  try {
    await AuthService.login(email, pass);
  } catch (e) {
    if (e.code === 'auth/user-not-found')     return toast('Email tidak terdaftar!', 'err');
    if (e.code === 'auth/wrong-password')     return toast('Password salah!', 'err');
    if (e.code === 'auth/invalid-credential') return toast('Email atau password salah!', 'err');
    if (e.code === 'auth/invalid-email')      return toast('Format email tidak valid!', 'err');
    toast('Login gagal: ' + e.message, 'err');
  }
}

async function register() {
  const name  = $('r-name').value.trim();
  const email = $('r-email').value.trim().toLowerCase();
  const pass  = $('r-pass').value;
  const bday  = $('r-bday').value;
  if (!name)           return toast('Masukkan nama kamu!', 'err');
  if (!email)          return toast('Masukkan email!', 'err');
  if (pass.length < 6) return toast('Password minimal 6 karakter!', 'err');
  try {
    await AuthService.register(email, pass, name, bday);
    toast('Akun berhasil dibuat! 🎉', 'ok');
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') return toast('Email sudah terdaftar!', 'err');
    toast('Registrasi gagal: ' + e.message, 'err');
  }
}

async function logout() {
  if (recipesUnsubscribe)  { recipesUnsubscribe();  recipesUnsubscribe  = null; }
  if (commentsUnsubscribe) { commentsUnsubscribe(); commentsUnsubscribe = null; }
  await AuthService.logout();
  currentUser        = null;
  currentRecipeId    = null;
  allFirebaseRecipes = [];
  $('l-email').value = '';
  $('l-pass').value  = '';
  toast('Sampai jumpa! 👋');
}

async function onLogin() {
  renderHeader();
  showPage('page-home');
  startFeedListener();
}

// ================================================================
//  HEADER
// ================================================================
function renderHeader() {
  const ids = ['hdr-ava', 'hdr-ava-detail'];
  ids.forEach(id => {
    const el = $(id);
    if (!el) return;
    if (currentUser?.avatarUrl) {
      el.innerHTML = `<img src="${currentUser.avatarUrl}" alt="ava" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      el.textContent = initials(currentUser?.name || currentUser?.email || '?');
    }
    el.onclick = () => goProfile();
    el.style.cursor = 'pointer';
  });
}

// ================================================================
//  FEED — REALTIME
// ================================================================
function startFeedListener() {
  if (recipesUnsubscribe) recipesUnsubscribe();
  recipesUnsubscribe = RecipeService.onRecipesChanged(recipes => {
    allFirebaseRecipes = recipes;
    const term = $('search-input')?.value?.trim() || '';
    renderFeed(term);
  });
}

function goHome() {
  if (commentsUnsubscribe) { commentsUnsubscribe(); commentsUnsubscribe = null; }
  currentRecipeId = null;
  replyTargetId   = null;
  showPage('page-home');
  renderFeed($('search-input')?.value?.trim() || '');
}

function renderFeed(term = '') {
  const feed = $('recipe-feed');
  if (!feed) return;

  let recipes = getAllRecipes();
  if (term) {
    const q = term.toLowerCase();
    recipes = recipes.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.desc.toLowerCase().includes(q) ||
      (r.author || '').toLowerCase().includes(q)
    );
  }

  if (!recipes.length) {
    feed.innerHTML = `<div class="no-results">🔍 Tidak ada resep "<strong>${term}</strong>"</div>`;
    return;
  }

  // FIX 2: Tombol More hanya buka detail — tidak ada onclick ganda di card
  feed.innerHTML = recipes.map((r, i) => `
    <div class="recipe-card" onclick="openRecipe('${r.id}')">
      <div class="rc-img">${FoodImages.renderCardImage(r, i)}</div>
      <div class="rc-body">
        <div class="rc-name">${r.name}</div>
        <div class="rc-desc">${r.desc.substring(0, 100)}…</div>
        <div class="rc-footer">
          <span class="rc-author">${r.author || 'Anonim'}</span>
          <button class="more-btn" onclick="event.stopPropagation();openRecipe('${r.id}')">Lihat</button>
        </div>
      </div>
    </div>
  `).join('');
}

function doSearch() {
  renderFeed($('search-input').value.trim());
}

// ================================================================
//  DETAIL
//  FIX 2: heroEl dikosongkan total, detail-body-img dihapus sebelum insert
//         Gambar di hero dan body tidak double
// ================================================================
async function openRecipe(id) {
  if (commentsUnsubscribe) { commentsUnsubscribe(); commentsUnsubscribe = null; }

  let r = getRecipe(id);
  if (!r) r = await RecipeService.getById(id);
  if (!r) return toast('Resep tidak ditemukan', 'err');

  currentRecipeId = id;
  replyTargetId   = null;

  // Bangun ulang hero dari nol
  const heroEl = document.querySelector('.detail-hero');
  heroEl.innerHTML = `
    <button class="back-fab" onclick="goHome()">←</button>
    ${FoodImages.renderHeroImage(r)}
    <div class="detail-hero-overlay">
      <div class="detail-hero-title">${r.name}</div>
    </div>
  `;

  $('detail-author').textContent = r.author || 'Anonim';

  // FIX 2: Selalu hapus gambar body lama terlebih dahulu
  const oldBodyImg = $('detail-body-img');
  if (oldBodyImg) oldBodyImg.remove();

  // Hanya tampilkan gambar di body jika ada & bukan gambar yang sama dengan hero
  // (hero sudah menampilkan gambar, cukup sekali)
  // → gambar body dihapus untuk menghindari double; hero sudah cukup

  $('detail-ingredients').innerHTML = (r.ingredients || []).map(i => `<li>${i}</li>`).join('');
  $('detail-steps').innerHTML = (r.steps || []).map((s, i) =>
    `<li><div class="step-n">${i+1}</div><span>${s}</span></li>`
  ).join('');

  // Update avatar di comment input
  renderHeader();
  startCommentsListener(id);
  showPage('page-detail');
}

// ================================================================
//  COMMENTS — REALTIME + REPLY + DELETE
// ================================================================
function startCommentsListener(recipeId) {
  if (commentsUnsubscribe) { commentsUnsubscribe(); commentsUnsubscribe = null; }

  const list = $('comments-list');
  if (list) {
    list.innerHTML = '<div class="no-cmt">Memuat komentar… 💬</div>';

    // FIX v5: Event delegation — satu listener untuk semua aksi komentar
    // Hapus listener lama dulu jika ada
    if (list._cmtHandler) list.removeEventListener('click', list._cmtHandler);
    list._cmtHandler = function(e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      e.stopPropagation();
      const action = btn.dataset.action;
      const cmtId  = btn.dataset.cmt;
      const repId  = btn.dataset.rep;
      const author = btn.dataset.author;

      if (action === 'del-cmt')   deleteComment(cmtId);
      if (action === 'del-reply') deleteReply(cmtId, repId);
      if (action === 'reply')     startReply(cmtId, author);
    };
    list.addEventListener('click', list._cmtHandler);
  }

  commentsUnsubscribe = CommentService.onCommentsChanged(recipeId, cmts => {
    if (currentRecipeId !== recipeId) return;
    renderComments(cmts);
  });
}

// FIX v5: renderComments — pakai data-* attrs, bukan onclick inline (aman untuk semua Firestore ID)
function renderComments(cmts) {
  const list     = $('comments-list');
  const cmtAvaEl = $('cmt-ava');
  if (!list || !cmtAvaEl) return;

  if (currentUser?.avatarUrl) {
    cmtAvaEl.innerHTML = `<img src="${currentUser.avatarUrl}" alt="ava" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
  } else {
    cmtAvaEl.textContent = initials(currentUser?.name || '');
  }

  if (!cmts || !cmts.length) {
    list.innerHTML = '<div class="no-cmt">Belum ada komentar. Jadilah yang pertama! 💬</div>';
    return;
  }

  const esc = s => String(s).replace(/"/g, '&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  list.innerHTML = cmts.map(c => {
    const isOwn = currentUser && c.uid === currentUser.uid;
    const userAva = c.avatarUrl
      ? `<img src="${esc(c.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
      : initials(c.author || '?');
    const avaStyle = c.avatarUrl ? '' : 'background:var(--maroon);color:white';

    // Render replies
    const repliesHtml = (c.replies || []).map(rep => {
      const repIsOwn = currentUser && rep.uid === currentUser.uid;
      const repAva   = rep.avatarUrl
        ? `<img src="${esc(rep.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
        : initials(rep.author || '?');
      const repAvaStyle = rep.avatarUrl ? '' : 'background:var(--maroon-mid);color:white';
      return `
        <div class="comment-item reply-item" style="margin-left:38px;margin-top:6px;">
          <div class="c-ava" style="${repAvaStyle}">${repAva}</div>
          <div class="c-body">
            <div class="c-name">${esc(rep.author || 'Anonim')}</div>
            <div class="c-text">${esc(rep.text)}</div>
            <div class="c-time">${fmtDate(rep.at)}</div>
          </div>
          ${repIsOwn ? `<button class="c-del-btn" data-action="del-reply" data-cmt="${esc(c.id)}" data-rep="${esc(rep.id)}" title="Hapus">🗑</button>` : ''}
        </div>`;
    }).join('');

    return `
      <div class="comment-item" id="cmt-${esc(c.id)}">
        <div class="c-ava" style="${avaStyle}">${userAva}</div>
        <div class="c-body">
          <div class="c-name">${esc(c.author || 'Anonim')}</div>
          <div class="c-text">${esc(c.text)}</div>
          <div class="c-time">${fmtDate(c.at)}
            <button class="c-reply-btn" data-action="reply" data-cmt="${esc(c.id)}" data-author="${esc(c.author || '')}">Balas</button>
          </div>
        </div>
        ${isOwn ? `<button class="c-del-btn" data-action="del-cmt" data-cmt="${esc(c.id)}" title="Hapus">🗑</button>` : ''}
      </div>
      ${repliesHtml}`;
  }).join('');

  list.scrollTop = list.scrollHeight;
}

// FIX v5: mulai mode reply
function startReply(commentId, authorName) {
  replyTargetId = commentId;
  const input = $('cmt-input');
  if (input) {
    input.placeholder = `Membalas ${authorName || 'komentar ini'}…`;
    input.focus();
  }
  // Tampilkan label reply aktif
  let replyLabel = $('reply-label');
  if (!replyLabel) {
    replyLabel = document.createElement('div');
    replyLabel.id = 'reply-label';
    replyLabel.className = 'reply-label';
    const inputRow = document.querySelector('.comment-input-row');
    if (inputRow) inputRow.insertBefore(replyLabel, inputRow.firstChild);
  }
  replyLabel.innerHTML = `<span>↩ Membalas ${authorName ? '<strong>' + authorName + '</strong>' : 'komentar'}</span><button onclick="cancelReply()">✕</button>`;
}

function cancelReply() {
  replyTargetId = null;
  const input = $('cmt-input');
  if (input) input.placeholder = 'Tulis komentar…';
  const lbl = $('reply-label');
  if (lbl) lbl.remove();
}

async function deleteComment(commentId) {
  if (!currentUser || !currentRecipeId) return;
  if (!commentId) return toast('ID komentar tidak valid', 'err');
  try {
    await CommentService.deleteComment(currentRecipeId, commentId);
    toast('Komentar dihapus.', 'ok');
  } catch (e) {
    console.error('deleteComment error:', e);
    toast('Gagal hapus komentar: ' + e.message, 'err');
  }
}

async function deleteReply(commentId, replyId) {
  if (!currentUser || !currentRecipeId) return;
  if (!commentId || !replyId) return toast('ID tidak valid', 'err');
  try {
    await CommentService.deleteReply(currentRecipeId, commentId, replyId);
    toast('Balasan dihapus.', 'ok');
  } catch (e) {
    console.error('deleteReply error:', e);
    toast('Gagal hapus balasan: ' + e.message, 'err');
  }
}

async function sendComment() {
  if (!currentUser)     return toast('Login dulu untuk berkomentar!', 'err');
  if (!currentRecipeId) return toast('Pilih resep dulu!', 'err');

  const input = $('cmt-input');
  const text  = input.value.trim();
  if (!text) return;

  try {
    const payload = {
      author:    currentUser.name || currentUser.email,
      uid:       currentUser.uid,
      avatarUrl: currentUser.avatarUrl || null,
      text
    };

    if (replyTargetId) {
      // FIX 4: kirim sebagai reply
      await CommentService.addReply(currentRecipeId, replyTargetId, payload);
      cancelReply();
    } else {
      await CommentService.add(currentRecipeId, payload);
    }
    input.value = '';
  } catch (e) {
    toast('Gagal kirim: ' + e.message, 'err');
  }
}

function cmtKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendComment(); }
}

// ================================================================
//  ADD RECIPE
// ================================================================
function goAddRecipe() {
  if (!currentUser) return toast('Login dulu untuk menambah resep!', 'err');
  addImgFile = null;
  $('add-img-preview').style.display     = 'none';
  $('add-img-placeholder').style.display = 'none';
  $('add-img-art').style.display         = 'flex';
  ['add-name','add-desc','add-ing','add-steps','add-img-url'].forEach(id => $(id).value = '');
  showPage('page-add');
}

function previewAddImg(input) {
  const file = input.files[0];
  if (!file) return;
  addImgFile = file;
  const reader = new FileReader();
  reader.onload = e => {
    $('add-img-preview').src               = e.target.result;
    $('add-img-preview').style.display     = 'block';
    $('add-img-art').style.display         = 'none';
    $('add-img-placeholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

async function submitRecipe() {
  const name   = $('add-name').value.trim();
  const desc   = $('add-desc').value.trim();
  const ings   = $('add-ing').value.trim().split('\n').map(s => s.trim()).filter(Boolean);
  const steps  = $('add-steps').value.trim().split('\n').map(s => s.trim()).filter(Boolean);
  const imgUrl = $('add-img-url').value.trim();

  if (!name)         return toast('Masukkan nama makanan!', 'err');
  if (!desc)         return toast('Masukkan deskripsi!', 'err');
  if (!ings.length)  return toast('Masukkan minimal 1 bahan!', 'err');
  if (!steps.length) return toast('Masukkan minimal 1 langkah!', 'err');

  const btn = document.querySelector('.submit-recipe');
  btn.textContent = '⏳ Menyimpan…';
  btn.disabled    = true;

  try {
    let imageToSave = imgUrl || null;

    if (addImgFile) {
      btn.textContent = '⏳ Mengunggah foto…';
      try {
        // Kompres dulu sebelum upload ke Storage
        const compressed = await window._compressImage(addImgFile, 800, 0.75);
        const base64Data = compressed.split(',')[1];
        const byteChars  = atob(base64Data);
        const byteArr    = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i);
        const blob = new Blob([byteArr], { type: 'image/jpeg' });

        const ref = storage.ref(`recipes/${Date.now()}_${currentUser.uid}.jpg`);
        imageToSave = await Promise.race([
          ref.put(blob).then(snap => snap.ref.getDownloadURL()),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000))
        ]);
      } catch (uploadErr) {
        // Fallback: simpan base64 terkompresi langsung
        console.warn('Storage upload gagal, fallback ke base64:', uploadErr.message);
        imageToSave = await window._compressImage(addImgFile, 600, 0.65);
        toast('Foto disimpan lokal (Storage tidak tersedia)', '');
      }
    }

    btn.textContent = '⏳ Menyimpan resep…';
    await RecipeService.addDirect({
      name, desc,
      ingredients: ings,
      steps,
      image:    imageToSave,
      author:   currentUser.name || currentUser.email,
      authorId: currentUser.uid
    });

    toast('Resep berhasil dibagikan! 🍽', 'ok');
    addImgFile = null;
    goHome();

  } catch (e) {
    console.error('submitRecipe error:', e);
    toast('Gagal menyimpan: ' + (e.message || 'Coba lagi'), 'err');
  } finally {
    btn.textContent = '🍽 BAGIKAN RESEP';
    btn.disabled    = false;
  }
}

// ================================================================
//  PROFILE
//  FIX 3 & 5: saveProfile update currentUser; countByUser pakai collectionGroup
// ================================================================
async function goProfile() {
  if (!currentUser) return toast('Login dulu!', 'err');

  showPage('page-profile');

  const lgEl = $('profile-ava-lg');
  if (currentUser.avatarUrl) {
    lgEl.innerHTML = `<img src="${currentUser.avatarUrl}" alt="ava" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
  } else {
    lgEl.textContent = initials(currentUser.name || currentUser.email);
    lgEl.style.color = 'var(--maroon)';
  }

  $('profile-name-display').textContent  = currentUser.name || currentUser.email;
  $('profile-email-display').textContent = currentUser.email;
  $('pf-name').value = currentUser.name || '';
  $('pf-bday').value = currentUser.bday  || '';

  $('stat-recipes').textContent  = '…';
  $('stat-comments').textContent = '…';
  $('my-recipes-section').innerHTML = '<div class="empty-profile">Memuat…</div>';

  try {
    // Ambil resep dulu, lalu kirim recipeIds ke countByUser sebagai fallback
    const myRecipes = await RecipeService.getByUser(currentUser.uid);

    // Kumpulkan semua ID resep (milik user + seed) untuk fallback countByUser
    const allRecipeIds = getAllRecipes().map(r => r.id);

    const totalCmt = await CommentService.countByUser(currentUser.uid, allRecipeIds);

    $('stat-recipes').textContent  = myRecipes.length;
    $('stat-comments').textContent = totalCmt;

    const sec = $('my-recipes-section');
    if (!myRecipes.length) {
      sec.innerHTML = '<div class="empty-profile">Belum ada resep yang dibagikan</div>';
    } else {
      sec.innerHTML = myRecipes.map(r => {
        const thumb = r.image
          ? `<img class="my-recipe-img" src="${r.image}" onerror="this.style.display='none'" alt="${r.name}">`
          : (FoodImages.seedSVG[r.id]
              ? `<div class="my-recipe-img-svg">${FoodImages.seedSVG[r.id]}</div>`
              : '<div class="my-recipe-img-svg"></div>');
        return `
          <div class="my-recipe-item">
            ${thumb}
            <div class="my-recipe-name" onclick="openRecipe('${r.id}')">${r.name}</div>
            <button class="my-recipe-delete" onclick="event.stopPropagation();askDelete('${r.id}')" title="Hapus">🗑</button>
          </div>`;
      }).join('');
    }

  } catch (e) {
    console.error('goProfile error:', e);
    $('stat-recipes').textContent  = '–';
    $('stat-comments').textContent = '–';
    $('my-recipes-section').innerHTML = '<div class="empty-profile">Gagal memuat data</div>';
    toast('Error memuat profil: ' + e.message, 'err');
  }
}

// FIX v5: uploadAvatar — sinkronkan currentUser.avatarUrl setelah berhasil
async function uploadAvatar(input) {
  const file = input.files[0];
  if (!file) return;
  // Reset input agar bisa upload file yang sama lagi jika perlu
  input.value = '';

  const btn = document.querySelector('.profile-edit-badge');
  const prevContent = btn ? btn.innerHTML : '';
  if (btn) btn.innerHTML = '⏳';

  try {
    toast('Mengunggah foto profil…');
    const url = await AuthService.uploadAvatar(currentUser.uid, file);
    currentUser.avatarUrl = url;
    const lgEl = $('profile-ava-lg');
    if (lgEl) lgEl.innerHTML = `<img src="${url}" alt="ava" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    renderHeader();
    toast('Foto profil diperbarui! 📸', 'ok');
  } catch (e) {
    console.error('uploadAvatar error:', e);
    toast('Gagal upload foto: ' + e.message, 'err');
  } finally {
    if (btn) btn.innerHTML = prevContent;
  }
}

// FIX v5: saveProfile — sinkronkan currentUser dari Firestore setelah update
async function saveProfile() {
  const name = $('pf-name').value.trim();
  const bday = $('pf-bday').value;
  if (!name) return toast('Nama tidak boleh kosong!', 'err');
  const btn = document.querySelector('.save-profile-btn');
  if (btn) { btn.textContent = 'Menyimpan…'; btn.disabled = true; }
  try {
    const updated = await AuthService.updateUser(currentUser.uid, { name, bday });
    // Sinkronkan state lokal dari hasil Firestore
    if (updated) {
      currentUser = { ...currentUser, ...updated };
    } else {
      currentUser.name = name;
      currentUser.bday = bday;
    }
    $('profile-name-display').textContent = currentUser.name || currentUser.email;
    $('pf-name').value = currentUser.name || '';
    $('pf-bday').value = currentUser.bday  || '';
    renderHeader();
    toast('Profil berhasil disimpan! ✅', 'ok');
  } catch (e) {
    console.error('saveProfile error:', e);
    toast('Gagal simpan: ' + e.message, 'err');
  } finally {
    if (btn) { btn.textContent = 'Simpan Perubahan'; btn.disabled = false; }
  }
}

// ================================================================
//  DELETE RECIPE
// ================================================================
function askDelete(id) {
  deleteTargetId = id;
  $('confirm-modal').classList.add('open');
}

function closeModal() {
  $('confirm-modal').classList.remove('open');
  deleteTargetId = null;
}

async function confirmDelete() {
  if (!deleteTargetId) return;
  try {
    await RecipeService.delete(deleteTargetId);
    closeModal();
    toast('Resep dihapus.', 'ok');
    goProfile();
  } catch (e) {
    toast('Gagal hapus: ' + e.message, 'err');
    closeModal();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const modal = $('confirm-modal');
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
});