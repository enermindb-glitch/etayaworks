/* ══════════════════════════════════════════════
   ETAYAWORKS — MAIN.JS
   Full admin: logo, colours, hero bg, content,
   team, services, testimonials, FAQ, messages
══════════════════════════════════════════════ */

/* ── STORAGE HELPERS ── */
const store = {
  get: (k, def = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; }
    catch { return def; }
  },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} }
};

/* ── STATE ── */
let adminLoggedIn = false;
let adminPassword = store.get('adminPassword', 'etaya2024');
let currentTestimonialIdx = 0;
let lightboxImages = [];
let lightboxIndex  = 0;
let editingPostId    = null;
let editingProjectId = null;
let editingTeamId    = null;
let editingServiceId = null;

/* ════════════════════════════════════════
   INIT
════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initReveal();
  initProjectFilter();
  initGalleryFilter();
  initFAQ();
  initContactForm();
  initTestimonialsSlider();
  applyStoredBranding();
  applyStoredContent();
  renderAllDynamic();
  loadAdminForms();
  initEnterKeyLogin();
});

/* ════════════════════════════════════════
   NAV
════════════════════════════════════════ */
function initNav() {
  const navbar = document.getElementById('navbar');
  const backTop = document.getElementById('backTop');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 80);
    backTop.classList.toggle('visible', window.scrollY > 400);
  });

  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Active nav on scroll
  const sections = document.querySelectorAll('section[id]');
  const navItems  = document.querySelectorAll('.nav-links a[href^="#"]');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.getAttribute('id');
        navItems.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${id}` && !a.classList.contains('nav-cta')) {
            a.style.color = 'var(--amber)';
          }
        });
      }
    });
  }, { threshold: 0.35, rootMargin: '-80px 0px 0px 0px' });
  sections.forEach(s => secObs.observe(s));

  // Hero text animation
  document.querySelectorAll('.hero-title .line').forEach((line, i) => {
    Object.assign(line.style, { opacity:'0', transform:'translateY(40px)',
      transition:`opacity .8s ease ${i*.18}s, transform .8s ease ${i*.18}s` });
    setTimeout(() => { line.style.opacity='1'; line.style.transform='translateY(0)'; }, 200);
  });
  document.querySelectorAll('.hero-eyebrow, .hero-sub, .hero-actions').forEach((el, i) => {
    Object.assign(el.style, { opacity:'0', transform:'translateY(20px)',
      transition:`opacity .7s ease ${.5+i*.15}s, transform .7s ease ${.5+i*.15}s` });
    setTimeout(() => { el.style.opacity='1'; el.style.transform='translateY(0)'; }, 200);
  });
}

/* ════════════════════════════════════════
   SCROLL REVEAL
════════════════════════════════════════ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

function observeNewReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => obs.observe(el));
}

/* ════════════════════════════════════════
   PROJECT FILTER
════════════════════════════════════════ */
function initProjectFilter() {
  const filterBtns   = document.querySelectorAll('.projects-filter .filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.project-card').forEach(card => {
        card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });
}

/* ════════════════════════════════════════
   GALLERY FILTER
════════════════════════════════════════ */
function initGalleryFilter() {
  document.querySelectorAll('[data-gfilter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-gfilter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.gfilter;
      document.querySelectorAll('.gallery-item').forEach(item => {
        item.classList.toggle('hidden', filter !== 'all' && item.dataset.gcategory !== filter);
      });
    });
  });
}

/* ════════════════════════════════════════
   LIGHTBOX
════════════════════════════════════════ */
function openLightbox(el) {
  lightboxImages = Array.from(document.querySelectorAll('.gallery-item:not(.hidden)'));
  lightboxIndex  = lightboxImages.indexOf(el);
  showLightboxImage(lightboxIndex);
  document.getElementById('lightbox').classList.add('open');
}

function showLightboxImage(idx) {
  const item = lightboxImages[idx];
  if (!item) return;
  document.getElementById('lightboxImg').src = item.querySelector('img').src;
  document.getElementById('lightboxCaption').textContent = item.dataset.caption || '';
}

function closeLightbox() { document.getElementById('lightbox').classList.remove('open'); }

function lightboxNav(dir) {
  lightboxIndex = (lightboxIndex + dir + lightboxImages.length) % lightboxImages.length;
  showLightboxImage(lightboxIndex);
}

/* ════════════════════════════════════════
   FAQ
════════════════════════════════════════ */
function initFAQ() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    item.classList.toggle('open');
  });
}

/* ════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    // Save to messages
    const data = Object.fromEntries(new FormData(form));
    const msgs = store.get('messages', []);
    msgs.unshift({
      id: Date.now(),
      name: (form.querySelector('input[type="text"]')?.value || '') + ' ' + (form.querySelectorAll('input[type="text"]')[1]?.value || ''),
      email: form.querySelector('input[type="email"]')?.value || '',
      phone: form.querySelector('input[type="tel"]')?.value || '',
      service: form.querySelector('select')?.value || '',
      message: form.querySelector('textarea')?.value || '',
      date: new Date().toLocaleDateString()
    });
    store.set('messages', msgs);
    updateDashboardStats();

    setTimeout(() => {
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
      const s = document.getElementById('formSuccess');
      s.style.display = 'block';
      setTimeout(() => s.style.display = 'none', 5000);
    }, 1200);
  });
}

/* ════════════════════════════════════════
   TESTIMONIALS SLIDER
════════════════════════════════════════ */
function initTestimonialsSlider() {
  buildSlider();
}

function buildSlider() {
  const cards = Array.from(document.querySelectorAll('#testimonialsSlider .testimonial-card'))
    .concat(Array.from(document.querySelectorAll('#dynamicTestimonials .testimonial-card')));
  const dots  = document.getElementById('sliderDots');
  if (!dots) return;
  dots.innerHTML = '';
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToSlide(i);
    dots.appendChild(dot);
  });
  goToSlide(currentTestimonialIdx < cards.length ? currentTestimonialIdx : 0);
}

function goToSlide(idx) {
  const cards = Array.from(document.querySelectorAll('#testimonialsSlider .testimonial-card'))
    .concat(Array.from(document.querySelectorAll('#dynamicTestimonials .testimonial-card')));
  if (!cards.length) return;
  idx = (idx + cards.length) % cards.length;
  currentTestimonialIdx = idx;
  cards.forEach((c, i) => c.classList.toggle('active', i === idx));
  document.querySelectorAll('.slider-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
}

function slideTestimonials(dir) {
  goToSlide(currentTestimonialIdx + dir);
}

/* ════════════════════════════════════════
   ADMIN LOGIN
════════════════════════════════════════ */
function openAdminModal() {
  if (adminLoggedIn) { openAdminPanel(); return; }
  document.getElementById('adminModal').classList.add('open');
  document.getElementById('adminUser').focus();
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.remove('open');
  document.getElementById('loginError').style.display = 'none';
}

function initEnterKeyLogin() {
  document.getElementById('adminPass')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') doAdminLogin();
  });
}

function doAdminLogin() {
  const u = document.getElementById('adminUser').value.trim();
  const p = document.getElementById('adminPass').value;
  const err = document.getElementById('loginError');
  if (u === 'admin' && p === adminPassword) {
    adminLoggedIn = true;
    err.style.display = 'none';
    closeAdminModal();
    openAdminPanel();
  } else {
    err.style.display = 'block';
    document.getElementById('adminPass').value = '';
    document.getElementById('adminPass').focus();
  }
}

function openAdminPanel() {
  document.getElementById('adminPanel').classList.add('open');
  document.body.style.overflow = 'hidden';
  updateDashboardStats();
  renderAdminLists();
  loadAdminForms();
  showAdminTab('dashboard');
}

function adminLogout() {
  document.getElementById('adminPanel').classList.remove('open');
  document.body.style.overflow = '';
  adminLoggedIn = false;
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
}

/* ════════════════════════════════════════
   ADMIN TABS
════════════════════════════════════════ */
function showAdminTab(name) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`tab-${name}`)?.classList.add('active');
  const btns = document.querySelectorAll('.admin-nav-btn');
  btns.forEach(b => { if (b.textContent.toLowerCase().includes(name.substring(0,3))) b.classList.add('active'); });
}

/* ════════════════════════════════════════
   DASHBOARD STATS
════════════════════════════════════════ */
function updateDashboardStats() {
  const posts = store.get('posts', []);
  const projects = store.get('projects', []);
  const gallery = store.get('gallery', []);
  const messages = store.get('messages', []);
  const team = store.get('teamMembers', []);
  const testimonials = store.get('testimonials', []);

  setText('statPosts', posts.length);
  setText('statProjects', projects.length);
  setText('statGallery', gallery.length);
  setText('statMessages', messages.length);
  setText('statTeam', team.length);
  setText('statTestimonials', testimonials.length);

  // Recent posts in dashboard
  const rp = document.getElementById('recentPosts');
  if (rp) {
    rp.innerHTML = posts.length
      ? posts.slice(0, 3).map(p => `<div class="admin-list-item">
          <img class="ali-img" src="${p.image || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200&q=60'}" alt=""/>
          <div class="ali-body"><h4>${p.title}</h4><small>${p.author} · ${p.date} · ${p.category}</small></div>
        </div>`).join('')
      : '<p class="admin-empty">No posts yet.</p>';
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ════════════════════════════════════════
   IMAGE PREVIEW HELPER
════════════════════════════════════════ */
function previewImage(input, imgId, wrapId) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = document.getElementById(imgId);
    const wrap = document.getElementById(wrapId);
    if (img) img.src = e.target.result;
    if (wrap) wrap.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function getImageValue(urlInputId, fileInputId) {
  const fileInput = document.getElementById(fileInputId);
  if (fileInput && fileInput.files.length > 0) {
    // Return the base64 data URL already stored in preview
    const imgId = fileInputId.replace('File', 'PreviewImg').replace('file', 'PreviewImg');
    const preview = document.getElementById(imgId);
    if (preview && preview.src && preview.src.startsWith('data:')) return preview.src;
  }
  const urlInput = document.getElementById(urlInputId);
  return urlInput ? urlInput.value.trim() : '';
}

/* ════════════════════════════════════════
   BLOG POSTS
════════════════════════════════════════ */
function openPostForm(id = null) {
  editingPostId = id;
  const card = document.getElementById('postFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });

  if (id !== null) {
    const posts = store.get('posts', []);
    const p = posts.find(x => x.id === id);
    if (p) {
      document.getElementById('pTitle').value = p.title || '';
      document.getElementById('pAuthor').value = p.author || '';
      document.getElementById('pCategory').value = p.category || '';
      document.getElementById('pImage').value = p.image || '';
      document.getElementById('pExcerpt').value = p.excerpt || '';
      document.getElementById('pContent').value = p.content || '';
      document.getElementById('postFormTitle').textContent = 'Edit Blog Post';
    }
  } else {
    ['pTitle','pImage','pExcerpt','pContent'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('pAuthor').value = 'Eugene Etaya';
    document.getElementById('postFormTitle').textContent = 'New Blog Post';
    const pw = document.getElementById('pImagePreview');
    if (pw) pw.style.display = 'none';
  }
}

function cancelPostForm() {
  document.getElementById('postFormCard').style.display = 'none';
  editingPostId = null;
}

function savePost() {
  const title = document.getElementById('pTitle').value.trim();
  if (!title) { alert('Please enter a post title.'); return; }

  const image = getImageValue('pImage', 'pImageFile') || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80';
  const posts = store.get('posts', []);
  const postData = {
    id: editingPostId !== null ? editingPostId : Date.now(),
    title,
    author: document.getElementById('pAuthor').value.trim() || 'Eugene Etaya',
    category: document.getElementById('pCategory').value,
    image,
    excerpt: document.getElementById('pExcerpt').value.trim(),
    content: document.getElementById('pContent').value.trim(),
    date: editingPostId !== null
      ? (posts.find(p => p.id === editingPostId)?.date || new Date().toLocaleDateString())
      : new Date().toLocaleDateString()
  };

  if (editingPostId !== null) {
    const idx = posts.findIndex(p => p.id === editingPostId);
    if (idx > -1) posts[idx] = postData;
  } else {
    posts.unshift(postData);
  }
  store.set('posts', posts);
  cancelPostForm();
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('Post saved!');
}

function deletePost(id) {
  if (!confirm('Delete this post?')) return;
  store.set('posts', store.get('posts', []).filter(p => p.id !== id));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
}

/* ════════════════════════════════════════
   PROJECTS
════════════════════════════════════════ */
function openProjectForm(id = null) {
  editingProjectId = id;
  const card = document.getElementById('projectFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });

  if (id !== null) {
    const projects = store.get('projects', []);
    const p = projects.find(x => x.id === id);
    if (p) {
      document.getElementById('prTitle').value = p.title || '';
      document.getElementById('prCategory').value = p.category || 'residential';
      document.getElementById('prLocation').value = p.location || '';
      document.getElementById('prImage').value = p.image || '';
      document.getElementById('prDesc').value = p.desc || '';
      document.getElementById('projectFormTitle').textContent = 'Edit Project';
    }
  } else {
    ['prTitle','prImage','prDesc','prLocation'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('projectFormTitle').textContent = 'Add New Project';
    const pw = document.getElementById('prImagePreview');
    if (pw) pw.style.display = 'none';
  }
}

function cancelProjectForm() {
  document.getElementById('projectFormCard').style.display = 'none';
  editingProjectId = null;
}

function saveProject() {
  const title = document.getElementById('prTitle').value.trim();
  if (!title) { alert('Please enter a project title.'); return; }

  const image = getImageValue('prImage', 'prImageFile') || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700&q=80';
  const projects = store.get('projects', []);
  const projectData = {
    id: editingProjectId !== null ? editingProjectId : Date.now(),
    title,
    category: document.getElementById('prCategory').value,
    location: document.getElementById('prLocation').value.trim(),
    image,
    desc: document.getElementById('prDesc').value.trim()
  };

  if (editingProjectId !== null) {
    const idx = projects.findIndex(p => p.id === editingProjectId);
    if (idx > -1) projects[idx] = projectData;
  } else {
    projects.unshift(projectData);
  }
  store.set('projects', projects);
  cancelProjectForm();
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('Project saved!');
}

function deleteProject(id) {
  if (!confirm('Delete this project?')) return;
  store.set('projects', store.get('projects', []).filter(p => p.id !== id));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
}

/* ════════════════════════════════════════
   GALLERY
════════════════════════════════════════ */
function openGalleryForm() {
  const card = document.getElementById('galleryFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('gImgUrl').value = '';
  document.getElementById('gCaption').value = '';
  const pw = document.getElementById('gImgPreview');
  if (pw) pw.style.display = 'none';
}

function cancelGalleryForm() { document.getElementById('galleryFormCard').style.display = 'none'; }

function saveGalleryImage() {
  const image = getImageValue('gImgUrl', 'gImgFile');
  if (!image) { alert('Please provide an image URL or upload a photo.'); return; }

  const gallery = store.get('gallery', []);
  gallery.unshift({
    id: Date.now(),
    image,
    caption: document.getElementById('gCaption').value.trim(),
    category: document.getElementById('gCategory').value
  });
  store.set('gallery', gallery);
  cancelGalleryForm();
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('Image added to gallery!');
}

function deleteGalleryImage(id) {
  if (!confirm('Remove this image?')) return;
  store.set('gallery', store.get('gallery', []).filter(g => g.id !== id));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
}

/* ════════════════════════════════════════
   TEAM MEMBERS
════════════════════════════════════════ */
function openTeamForm(id = null) {
  editingTeamId = id;
  const card = document.getElementById('teamFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });

  if (id !== null) {
    const team = store.get('teamMembers', []);
    const m = team.find(x => x.id === id);
    if (m) {
      document.getElementById('tmName').value = m.name || '';
      document.getElementById('tmRole').value = m.role || '';
      document.getElementById('tmPhoto').value = m.photo || '';
      document.getElementById('tmBio').value = m.bio || '';
      document.getElementById('teamFormTitle').textContent = 'Edit Team Member';
    }
  } else {
    ['tmName','tmRole','tmPhoto','tmBio'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('teamFormTitle').textContent = 'Add Team Member';
    const pw = document.getElementById('tmPhotoPreview');
    if (pw) pw.style.display = 'none';
  }
}

function cancelTeamForm() {
  document.getElementById('teamFormCard').style.display = 'none';
  editingTeamId = null;
}

function saveTeamMember() {
  const name = document.getElementById('tmName').value.trim();
  if (!name) { alert('Please enter a name.'); return; }

  const photo = getImageValue('tmPhoto', 'tmPhotoFile') || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80';
  const team = store.get('teamMembers', []);
  const memberData = {
    id: editingTeamId !== null ? editingTeamId : Date.now(),
    name,
    role: document.getElementById('tmRole').value.trim(),
    photo,
    bio: document.getElementById('tmBio').value.trim()
  };

  if (editingTeamId !== null) {
    const idx = team.findIndex(m => m.id === editingTeamId);
    if (idx > -1) team[idx] = memberData;
  } else {
    team.push(memberData);
  }
  store.set('teamMembers', team);
  cancelTeamForm();
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('Team member saved!');
}

function deleteTeamMember(id) {
  if (!confirm('Remove this team member?')) return;
  store.set('teamMembers', store.get('teamMembers', []).filter(m => m.id !== id));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
}

function saveFounderProfile() {
  const name  = document.getElementById('founderNameEdit').value.trim();
  const role  = document.getElementById('founderRoleEdit').value.trim();
  const bio   = document.getElementById('founderBioEdit').value.trim();
  const photo = getImageValue('founderPhotoEdit', 'founderPhotoFile');
  const li    = document.getElementById('founderLiEdit').value.trim();
  const tw    = document.getElementById('founderTwEdit').value.trim();

  const data = { name, role, bio, photo, li, tw };
  store.set('founderProfile', data);
  applyFounderProfile(data);
  showToast('Founder profile updated!');
}

function applyFounderProfile(data) {
  if (!data) return;
  if (data.name)  { setText('founderName', data.name); setText('adminSidebarName', data.name); }
  if (data.role)  setText('founderRole', data.role);
  if (data.bio)   setText('founderBio', data.bio);
  if (data.photo) { const img = document.getElementById('founderImg'); if (img) img.src = data.photo; }
  if (data.li)    { const a = document.getElementById('founderLinkedIn'); if (a) a.href = data.li; }
  if (data.tw)    { const a = document.getElementById('founderTwitter'); if (a) a.href = data.tw; }
}

/* ════════════════════════════════════════
   SERVICES
════════════════════════════════════════ */
function openServiceForm(id = null) {
  editingServiceId = id;
  const card = document.getElementById('serviceFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });

  if (id !== null) {
    const services = store.get('extraServices', []);
    const s = services.find(x => x.id === id);
    if (s) {
      document.getElementById('svTitle').value = s.title || '';
      document.getElementById('svDesc').value = s.desc || '';
      document.getElementById('svImage').value = s.image || '';
    }
  } else {
    ['svTitle','svDesc','svImage'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    const pw = document.getElementById('svImagePreview');
    if (pw) pw.style.display = 'none';
  }
}

function cancelServiceForm() {
  document.getElementById('serviceFormCard').style.display = 'none';
  editingServiceId = null;
}

function saveService() {
  const title = document.getElementById('svTitle').value.trim();
  if (!title) { alert('Please enter a service title.'); return; }

  const image = getImageValue('svImage', 'svImageFile') || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80';
  const services = store.get('extraServices', []);
  const serviceData = { id: editingServiceId !== null ? editingServiceId : Date.now(), title, desc: document.getElementById('svDesc').value.trim(), image };

  if (editingServiceId !== null) {
    const idx = services.findIndex(s => s.id === editingServiceId);
    if (idx > -1) services[idx] = serviceData;
  } else {
    services.push(serviceData);
  }
  store.set('extraServices', services);
  cancelServiceForm();
  renderAllDynamic();
  renderAdminLists();
  showToast('Service saved!');
}

function deleteService(id) {
  if (!confirm('Delete this service?')) return;
  store.set('extraServices', store.get('extraServices', []).filter(s => s.id !== id));
  renderAllDynamic();
  renderAdminLists();
}

/* ════════════════════════════════════════
   TESTIMONIALS
════════════════════════════════════════ */
function openTestimonialForm() {
  const card = document.getElementById('testimonialFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });
  ['tsName','tsRole','tsText','tsPhoto'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  const pw = document.getElementById('tsPhotoPreview');
  if (pw) pw.style.display = 'none';
}

function cancelTestimonialForm() { document.getElementById('testimonialFormCard').style.display = 'none'; }

function saveTestimonial() {
  const name = document.getElementById('tsName').value.trim();
  if (!name) { alert('Please enter client name.'); return; }

  const photo = getImageValue('tsPhoto', 'tsPhotoFile') || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80';
  const ts = store.get('testimonials', []);
  ts.push({
    id: Date.now(),
    name,
    role: document.getElementById('tsRole').value.trim(),
    text: document.getElementById('tsText').value.trim(),
    rating: parseInt(document.getElementById('tsRating').value) || 5,
    photo
  });
  store.set('testimonials', ts);
  cancelTestimonialForm();
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('Testimonial added!');
}

function deleteTestimonial(id) {
  if (!confirm('Delete this testimonial?')) return;
  store.set('testimonials', store.get('testimonials', []).filter(t => t.id !== id));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
}

/* ════════════════════════════════════════
   FAQ
════════════════════════════════════════ */
function openFaqForm() {
  const card = document.getElementById('faqFormCard');
  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('fqQuestion').value = '';
  document.getElementById('fqAnswer').value = '';
}

function cancelFaqForm() { document.getElementById('faqFormCard').style.display = 'none'; }

function saveFaqItem() {
  const q = document.getElementById('fqQuestion').value.trim();
  const a = document.getElementById('fqAnswer').value.trim();
  if (!q || !a) { alert('Please fill in both question and answer.'); return; }

  const faqs = store.get('faqItems', []);
  faqs.push({ id: Date.now(), q, a });
  store.set('faqItems', faqs);
  cancelFaqForm();
  renderAllDynamic();
  renderAdminLists();
  showToast('FAQ item added!');
}

function deleteFaqItem(id) {
  if (!confirm('Delete this FAQ item?')) return;
  store.set('faqItems', store.get('faqItems', []).filter(f => f.id !== id));
  renderAllDynamic();
  renderAdminLists();
}

/* ════════════════════════════════════════
   MESSAGES
════════════════════════════════════════ */
function clearMessages() {
  if (!confirm('Clear all messages?')) return;
  store.del('messages');
  renderAdminLists();
  updateDashboardStats();
}

function deleteMessage(id) {
  store.set('messages', store.get('messages', []).filter(m => m.id !== id));
  renderAdminLists();
  updateDashboardStats();
}

/* ════════════════════════════════════════
   APPEARANCE — LOGO
════════════════════════════════════════ */
function saveLogo() {
  const letter = document.getElementById('logoLetter').value.trim();
  const name   = document.getElementById('logoName').value.trim();
  const fileInput = document.getElementById('logoImageFile');
  const preview   = document.getElementById('logoPreviewImg');

  let logoImg = '';
  if (fileInput.files.length > 0 && preview && preview.src.startsWith('data:')) {
    logoImg = preview.src;
  }

  const logoData = { letter, name, logoImg };
  store.set('logoData', logoData);
  applyLogo(logoData);
  showToast('Logo updated!');
}

function applyLogo(data) {
  if (!data) return;
  const marks = ['navLogoMark', 'footerLogoMark', 'adminSidebarLogo', 'modalLogoMark'];
  marks.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (data.logoImg) {
      el.innerHTML = `<img src="${data.logoImg}" alt="logo"/>`;
    } else if (data.letter) {
      el.textContent = data.letter;
    }
  });
  const texts = ['navLogoText', 'footerLogoText', 'modalLogoText'];
  texts.forEach(id => {
    const el = document.getElementById(id);
    if (el && data.name) el.textContent = data.name;
  });
}

/* ════════════════════════════════════════
   APPEARANCE — COLOURS
════════════════════════════════════════ */
function saveColours() {
  const colours = {
    accent: document.getElementById('colAccent').value,
    dark:   document.getElementById('colDark').value,
    hero1:  document.getElementById('colHero1').value,
    hero2:  document.getElementById('colHero2').value
  };
  store.set('brandColours', colours);
  applyColours(colours);
  showToast('Colours applied!');
}

function applyColours(c) {
  if (!c) return;
  const root = document.documentElement;
  if (c.accent) { root.style.setProperty('--amber', c.accent); root.style.setProperty('--amber-d', adjustBrightness(c.accent, -30)); }
  if (c.dark)   root.style.setProperty('--black', c.dark);
  if (c.hero1 && c.hero2) {
    const bg = document.getElementById('heroBg');
    if (bg) bg.style.background = `linear-gradient(135deg, ${c.hero1} 0%, ${c.hero2} 60%, ${c.hero1} 100%)`;
  }
}

function adjustBrightness(hex, amount) {
  const num = parseInt(hex.replace('#',''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xFF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xFF) + amount));
  return `#${((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}`;
}

/* ════════════════════════════════════════
   APPEARANCE — HERO BACKGROUND
════════════════════════════════════════ */
function saveHeroBg() {
  const url = document.getElementById('heroBgUrl').value.trim();
  const fileInput = document.getElementById('heroBgFile');
  const preview   = document.getElementById('heroBgPreviewImg');

  let imgSrc = '';
  if (fileInput.files.length > 0 && preview && preview.src.startsWith('data:')) {
    imgSrc = preview.src;
  } else if (url) {
    imgSrc = url;
  }

  if (!imgSrc) { alert('Please provide an image URL or upload a photo.'); return; }
  store.set('heroBgImage', imgSrc);
  applyHeroBg(imgSrc);
  showToast('Hero background updated!');
}

function applyHeroBg(src) {
  if (!src) return;
  const bg = document.getElementById('heroBg');
  if (bg) {
    bg.style.backgroundImage = `url(${src})`;
    bg.style.backgroundSize = 'cover';
    bg.style.backgroundPosition = 'center';
    bg.style.background = `url(${src}) center/cover no-repeat`;
  }
}

/* ════════════════════════════════════════
   FAVICON
════════════════════════════════════════ */
function saveFavicon(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
    link.href = e.target.result;
    store.set('favicon', e.target.result);
    showToast('Favicon updated!');
  };
  reader.readAsDataURL(file);
}

/* ════════════════════════════════════════
   SITE CONTENT EDITORS
════════════════════════════════════════ */
function saveHeroContent() {
  const data = {
    eyebrow: document.getElementById('cHeroEyebrow').value,
    line1:   document.getElementById('cHeroLine1').value,
    line2:   document.getElementById('cHeroLine2').value,
    sub:     document.getElementById('cHeroSub').value,
    stat1:   document.getElementById('cStat1').value,
    stat1l:  document.getElementById('cStat1l').value,
    stat2:   document.getElementById('cStat2').value,
    stat2l:  document.getElementById('cStat2l').value,
    stat3:   document.getElementById('cStat3').value,
    stat3l:  document.getElementById('cStat3l').value,
    stat4:   document.getElementById('cStat4').value,
    stat4l:  document.getElementById('cStat4l').value
  };
  store.set('heroContent', data);
  applyHeroContent(data);
  showToast('Hero content saved!');
}

function applyHeroContent(d) {
  if (!d) return;
  const map = {
    heroEyebrow: d.eyebrow, heroSub: d.sub,
    stat1: d.stat1, stat1l: d.stat1l, stat2: d.stat2, stat2l: d.stat2l,
    stat3: d.stat3, stat3l: d.stat3l, stat4: d.stat4, stat4l: d.stat4l
  };
  Object.entries(map).forEach(([id, val]) => { if (val) { const el = document.getElementById(id); if (el) el.textContent = val; }});

  const titleEl = document.getElementById('heroTitle');
  if (titleEl) {
    const lines = titleEl.querySelectorAll('.line');
    if (d.line1 && lines[0]) lines[0].textContent = d.line1;
    if (d.line2 && lines[1]) lines[1].textContent = d.line2;
  }
}

function saveAboutContent() {
  const image = getImageValue('cAboutMainImg', 'cAboutMainFile');
  const data = {
    title:    document.getElementById('cAboutTitle').value,
    para1:    document.getElementById('cAboutP1').value,
    para2:    document.getElementById('cAboutP2').value,
    vision:   document.getElementById('cVision').value,
    badgeNum: document.getElementById('cBadgeNum').value,
    badgeTxt: document.getElementById('cBadgeTxt').value,
    mainImg:  image || document.getElementById('cAboutMainImg').value
  };
  store.set('aboutContent', data);
  applyAboutContent(data);
  showToast('About content saved!');
}

function applyAboutContent(d) {
  if (!d) return;
  if (d.title)    { const el = document.getElementById('aboutTitle'); if (el) el.textContent = d.title; }
  if (d.para1)    { const el = document.getElementById('aboutPara1'); if (el) el.textContent = d.para1; }
  if (d.para2)    { const el = document.getElementById('aboutPara2'); if (el) el.textContent = d.para2; }
  if (d.vision)   { const el = document.getElementById('visionText'); if (el) el.textContent = d.vision; }
  if (d.badgeNum) { const el = document.getElementById('aboutBadgeNum'); if (el) el.textContent = d.badgeNum; }
  if (d.badgeTxt) { const el = document.getElementById('aboutBadgeTxt'); if (el) el.innerHTML = d.badgeTxt; }
  if (d.mainImg)  { const el = document.getElementById('aboutMainImg'); if (el) el.src = d.mainImg; }
}

function saveCtaContent() {
  const bg = getImageValue('cCtaBg', 'cCtaBgFile') || document.getElementById('cCtaBg').value;
  const data = {
    title: document.getElementById('cCtaTitle').value,
    text:  document.getElementById('cCtaText').value,
    bg
  };
  store.set('ctaContent', data);
  applyCtaContent(data);
  showToast('CTA saved!');
}

function applyCtaContent(d) {
  if (!d) return;
  if (d.title) { const el = document.getElementById('ctaTitle'); if (el) el.textContent = d.title; }
  if (d.text)  { const el = document.getElementById('ctaText'); if (el) el.textContent = d.text; }
  if (d.bg)    { const el = document.getElementById('ctaBgImg'); if (el) el.src = d.bg; }
}

function saveMapEmbed() {
  const url = document.getElementById('cMapUrl').value.trim();
  if (!url) { alert('Please paste a Google Maps embed src URL.'); return; }
  store.set('mapUrl', url);
  applyMapEmbed(url);
  showToast('Map updated!');
}

function applyMapEmbed(url) {
  const iframe = document.getElementById('mapEmbed');
  if (iframe && url) iframe.src = url;
}

/* ════════════════════════════════════════
   SETTINGS
════════════════════════════════════════ */
function changePassword() {
  const curr = document.getElementById('sCurrPass').value;
  const newP = document.getElementById('sNewPass').value;
  const conf = document.getElementById('sConfPass').value;
  const msg  = document.getElementById('passMsg');

  if (curr !== adminPassword) { msg.textContent = 'Current password incorrect.'; msg.className='err'; return; }
  if (!newP || newP.length < 4) { msg.textContent = 'New password must be at least 4 characters.'; msg.className='err'; return; }
  if (newP !== conf) { msg.textContent = 'Passwords do not match.'; msg.className='err'; return; }

  adminPassword = newP;
  store.set('adminPassword', newP);
  msg.textContent = '✅ Password updated successfully!';
  msg.className = 'ok';
  ['sCurrPass','sNewPass','sConfPass'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

function saveContactInfo() {
  const data = {
    phone:   document.getElementById('sPhone').value.trim(),
    wa:      document.getElementById('sWa').value.trim(),
    email:   document.getElementById('sEmail').value.trim(),
    address: document.getElementById('sAddress').value.trim(),
    hours:   document.getElementById('sHours').value.trim()
  };
  store.set('contactInfo', data);
  applyContactInfo(data);
  const msg = document.getElementById('contactInfoMsg');
  if (msg) { msg.textContent = '✅ Contact info saved!'; setTimeout(() => msg.textContent = '', 3000); }
}

function applyContactInfo(d) {
  if (!d) return;
  const setEl = (id, val) => { const el = document.getElementById(id); if (el && val) { el.textContent = val; if (el.tagName === 'A') el.href = el.href.replace(/(\+\d+|0\w+|info@\S+)/, val); } };
  if (d.phone) {
    const els = document.querySelectorAll('#contactPhone, #footerPhone');
    els.forEach(el => { el.textContent = d.phone; el.href = `tel:${d.phone.replace(/\s/g,'')}`; });
  }
  if (d.email) {
    const els = document.querySelectorAll('#contactEmail, #footerEmail');
    els.forEach(el => { el.textContent = d.email; el.href = `mailto:${d.email}`; });
  }
  if (d.address) { const el = document.getElementById('contactAddress'); if (el) el.textContent = d.address; const fe = document.getElementById('footerAddress'); if (fe) fe.textContent = d.address; }
  if (d.hours)   { const el = document.getElementById('contactHours'); if (el) el.textContent = d.hours; }
  if (d.wa) {
    const els = document.querySelectorAll('#socialWa, #footerWa');
    els.forEach(el => el.href = `https://wa.me/${d.wa}`);
  }
}

function saveSocialLinks() {
  const data = {
    fb: document.getElementById('sFb').value.trim(),
    ig: document.getElementById('sIg').value.trim(),
    li: document.getElementById('sLi').value.trim()
  };
  store.set('socialLinks', data);
  applySocialLinks(data);
  const msg = document.getElementById('socialMsg');
  if (msg) { msg.textContent = '✅ Social links saved!'; setTimeout(() => msg.textContent = '', 3000); }
}

function applySocialLinks(d) {
  if (!d) return;
  if (d.fb) { const el = document.getElementById('socialFb'); if (el) el.href = d.fb; }
  if (d.ig) { const el = document.getElementById('socialIg'); if (el) el.href = d.ig; }
  if (d.li) { const el = document.getElementById('socialLi'); if (el) el.href = d.li; }
}

function clearAllData() {
  if (!confirm('This will delete ALL admin-added content. Are you sure?')) return;
  ['posts','projects','gallery','teamMembers','extraServices','testimonials','faqItems','messages'].forEach(k => store.del(k));
  renderAllDynamic();
  renderAdminLists();
  updateDashboardStats();
  showToast('All content data cleared.');
}

/* ════════════════════════════════════════
   RENDER ALL DYNAMIC CONTENT
════════════════════════════════════════ */
function renderAllDynamic() {
  renderBlog();
  renderProjects();
  renderGallery();
  renderTeam();
  renderServices();
  renderTestimonials();
  renderFaqItems();
  setTimeout(observeNewReveal, 100);
}

function renderBlog() {
  const posts = store.get('posts', []);
  const el = document.getElementById('dynamicBlog');
  if (!el) return;
  el.innerHTML = posts.map(p => `
    <article class="blog-card reveal">
      <div class="blog-img-wrap">
        <img src="${p.image}" alt="${p.title}"/>
        <span class="blog-tag">${p.category}</span>
      </div>
      <div class="blog-body">
        <div class="blog-meta"><span>${p.author}</span><span>${p.date}</span></div>
        <h3>${p.title}</h3>
        <p>${p.excerpt || ''}</p>
        <a href="#" class="blog-read-more" onclick="showPostModal(${p.id});return false;">Read More →</a>
      </div>
    </article>
  `).join('');
}

function renderProjects() {
  const projects = store.get('projects', []);
  const el = document.getElementById('dynamicProjects');
  if (!el) return;
  el.innerHTML = projects.map(p => `
    <div class="project-card" data-category="${p.category}">
      <img src="${p.image}" alt="${p.title}"/>
      <div class="project-info">
        <span class="project-cat">${p.category.charAt(0).toUpperCase()+p.category.slice(1)}</span>
        <h3>${p.title}${p.location ? ' – '+p.location : ''}</h3>
        <p>${p.desc}</p>
      </div>
    </div>
  `).join('');
}

function renderGallery() {
  const gallery = store.get('gallery', []);
  const el = document.getElementById('dynamicGallery');
  if (!el) return;
  el.innerHTML = gallery.map(g => `
    <div class="gallery-item" data-gcategory="${g.category}" onclick="openLightbox(this)" data-caption="${g.caption}">
      <img src="${g.image}" alt="${g.caption}"/>
      <div class="gallery-overlay"><span>View</span></div>
    </div>
  `).join('');
}

function renderTeam() {
  const team = store.get('teamMembers', []);
  const el = document.getElementById('dynamicTeam');
  if (!el) return;
  el.innerHTML = team.map(m => `
    <div class="team-card reveal">
      <div class="team-img-wrap"><img src="${m.photo}" alt="${m.name}"/></div>
      <div class="team-info"><h3>${m.name}</h3><span>${m.role}</span><p>${m.bio || ''}</p></div>
    </div>
  `).join('');
}

function renderServices() {
  const services = store.get('extraServices', []);
  const el = document.getElementById('dynamicServices');
  if (!el) return;
  const base = (store.get('posts', []).length || 0); // just offset numbering
  el.innerHTML = services.map((s, i) => `
    <div class="service-card reveal">
      <div class="service-img-wrap"><img src="${s.image}" alt="${s.title}"/></div>
      <div class="service-body">
        <span class="service-num">0${7 + i}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <a href="#contact" class="service-link">Enquire →</a>
      </div>
    </div>
  `).join('');
}

function renderTestimonials() {
  const testimonials = store.get('testimonials', []);
  const el = document.getElementById('dynamicTestimonials');
  if (!el) return;
  el.innerHTML = testimonials.map(t => `
    <div class="testimonial-card">
      <div class="stars">${'★'.repeat(t.rating || 5)}</div>
      <p>"${t.text}"</p>
      <div class="t-author">
        <img src="${t.photo}" alt="${t.name}"/>
        <div><strong>${t.name}</strong><span>${t.role}</span></div>
      </div>
    </div>
  `).join('');
  buildSlider();
}

function renderFaqItems() {
  const faqs = store.get('faqItems', []);
  const el = document.getElementById('dynamicFaq');
  if (!el) return;
  el.innerHTML = faqs.map(f => `
    <div class="faq-item">
      <button class="faq-q">${f.q} <span class="faq-icon">+</span></button>
      <div class="faq-a"><p>${f.a}</p></div>
    </div>
  `).join('');
}

/* ════════════════════════════════════════
   ADMIN LISTS RENDER
════════════════════════════════════════ */
function renderAdminLists() {
  renderPostsList();
  renderProjectsList();
  renderGalleryList();
  renderTeamList();
  renderServicesList();
  renderTestimonialsList();
  renderFaqAdminList();
  renderMessagesList();
}

function renderPostsList() {
  const posts = store.get('posts', []);
  const el = document.getElementById('postsList');
  if (!el) return;
  el.innerHTML = posts.length
    ? posts.map(p => `
        <div class="admin-list-item">
          <img class="ali-img" src="${p.image}" alt=""/>
          <div class="ali-body"><h4>${p.title}</h4><small>${p.category} · ${p.author} · ${p.date}</small></div>
          <div class="ali-actions">
            <button class="ali-btn ali-btn-edit" onclick="openPostForm(${p.id})">Edit</button>
            <button class="ali-btn ali-btn-del" onclick="deletePost(${p.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No posts yet.</p>';
}

function renderProjectsList() {
  const projects = store.get('projects', []);
  const el = document.getElementById('projectsList');
  if (!el) return;
  el.innerHTML = projects.length
    ? projects.map(p => `
        <div class="admin-list-item">
          <img class="ali-img" src="${p.image}" alt=""/>
          <div class="ali-body"><h4>${p.title}</h4><small>${p.category} · ${p.location || ''}</small></div>
          <div class="ali-actions">
            <button class="ali-btn ali-btn-edit" onclick="openProjectForm(${p.id})">Edit</button>
            <button class="ali-btn ali-btn-del" onclick="deleteProject(${p.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No admin-added projects yet.</p>';
}

function renderGalleryList() {
  const gallery = store.get('gallery', []);
  const el = document.getElementById('adminGalleryList');
  if (!el) return;
  el.innerHTML = gallery.length
    ? gallery.map(g => `
        <div class="admin-gallery-item">
          <img src="${g.image}" alt="${g.caption}"/>
          <button class="admin-gallery-del" onclick="deleteGalleryImage(${g.id})" title="Remove">✕</button>
        </div>`).join('')
    : '<p class="admin-empty">No admin-added images yet.</p>';
}

function renderTeamList() {
  const team = store.get('teamMembers', []);
  const el = document.getElementById('teamList');
  if (!el) return;
  el.innerHTML = team.length
    ? team.map(m => `
        <div class="admin-list-item">
          <img class="ali-img" src="${m.photo}" alt="" style="border-radius:50%;width:56px;height:56px;"/>
          <div class="ali-body"><h4>${m.name}</h4><small>${m.role}</small></div>
          <div class="ali-actions">
            <button class="ali-btn ali-btn-edit" onclick="openTeamForm(${m.id})">Edit</button>
            <button class="ali-btn ali-btn-del" onclick="deleteTeamMember(${m.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No additional team members added yet.</p>';
}

function renderServicesList() {
  const services = store.get('extraServices', []);
  const el = document.getElementById('servicesList');
  if (!el) return;
  el.innerHTML = services.length
    ? services.map(s => `
        <div class="admin-list-item">
          <img class="ali-img" src="${s.image}" alt=""/>
          <div class="ali-body"><h4>${s.title}</h4><small>${s.desc?.substring(0,60)}…</small></div>
          <div class="ali-actions">
            <button class="ali-btn ali-btn-edit" onclick="openServiceForm(${s.id})">Edit</button>
            <button class="ali-btn ali-btn-del" onclick="deleteService(${s.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No additional services added yet.</p>';
}

function renderTestimonialsList() {
  const ts = store.get('testimonials', []);
  const el = document.getElementById('testimonialsList');
  if (!el) return;
  el.innerHTML = ts.length
    ? ts.map(t => `
        <div class="testimonial-admin-item">
          <img src="${t.photo}" alt="${t.name}"/>
          <div class="tai-body">
            <strong>${t.name}</strong>
            <small>${t.role} · ${'★'.repeat(t.rating || 5)}</small>
            <p>"${t.text?.substring(0,100)}${t.text?.length > 100 ? '…' : ''}"</p>
          </div>
          <div class="ali-actions" style="flex-shrink:0;">
            <button class="ali-btn ali-btn-del" onclick="deleteTestimonial(${t.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No admin-added testimonials yet.</p>';
}

function renderFaqAdminList() {
  const faqs = store.get('faqItems', []);
  const el = document.getElementById('faqAdminList');
  if (!el) return;
  el.innerHTML = faqs.length
    ? faqs.map(f => `
        <div class="admin-list-item">
          <div class="ali-body"><h4>${f.q}</h4><small>${f.a?.substring(0,80)}…</small></div>
          <div class="ali-actions">
            <button class="ali-btn ali-btn-del" onclick="deleteFaqItem(${f.id})">Delete</button>
          </div>
        </div>`).join('')
    : '<p class="admin-empty">No additional FAQ items added yet.</p>';
}

function renderMessagesList() {
  const msgs = store.get('messages', []);
  const el = document.getElementById('messagesList');
  if (!el) return;
  el.innerHTML = msgs.length
    ? msgs.map(m => `
        <div class="message-item">
          <button class="msg-del" onclick="deleteMessage(${m.id})">Delete</button>
          <h4>${m.name || 'Unknown'}</h4>
          <small>${m.email} · ${m.phone || ''} · ${m.service || ''} · ${m.date}</small>
          <p>${m.message}</p>
        </div>`).join('')
    : '<p class="admin-empty">No messages yet.</p>';
}

/* ════════════════════════════════════════
   LOAD ADMIN FORMS WITH STORED VALUES
════════════════════════════════════════ */
function loadAdminForms() {
  // Logo
  const logoData = store.get('logoData');
  if (logoData) {
    if (document.getElementById('logoLetter')) document.getElementById('logoLetter').value = logoData.letter || '';
    if (document.getElementById('logoName'))   document.getElementById('logoName').value = logoData.name || '';
  }
  // Colours
  const colours = store.get('brandColours');
  if (colours) {
    if (document.getElementById('colAccent')) document.getElementById('colAccent').value = colours.accent || '#E8A020';
    if (document.getElementById('colDark'))   document.getElementById('colDark').value   = colours.dark   || '#0D0D0D';
    if (document.getElementById('colHero1'))  document.getElementById('colHero1').value  = colours.hero1  || '#0D0D0D';
    if (document.getElementById('colHero2'))  document.getElementById('colHero2').value  = colours.hero2  || '#1A2A3A';
  }
  // Founder
  const fp = store.get('founderProfile');
  if (fp) {
    if (document.getElementById('founderNameEdit')) document.getElementById('founderNameEdit').value = fp.name || '';
    if (document.getElementById('founderRoleEdit')) document.getElementById('founderRoleEdit').value = fp.role || '';
    if (document.getElementById('founderBioEdit'))  document.getElementById('founderBioEdit').value  = fp.bio  || '';
    if (document.getElementById('founderPhotoEdit'))document.getElementById('founderPhotoEdit').value = fp.photo || '';
    if (document.getElementById('founderLiEdit'))   document.getElementById('founderLiEdit').value   = fp.li   || '';
    if (document.getElementById('founderTwEdit'))   document.getElementById('founderTwEdit').value   = fp.tw   || '';
  }
  // Contact
  const ci = store.get('contactInfo');
  if (ci) {
    ['sPhone','sWa','sEmail','sAddress','sHours'].forEach(id => {
      const key = { sPhone:'phone', sWa:'wa', sEmail:'email', sAddress:'address', sHours:'hours' }[id];
      const el = document.getElementById(id); if (el && ci[key]) el.value = ci[key];
    });
  }
  // Social
  const sl = store.get('socialLinks');
  if (sl) {
    if (document.getElementById('sFb') && sl.fb) document.getElementById('sFb').value = sl.fb;
    if (document.getElementById('sIg') && sl.ig) document.getElementById('sIg').value = sl.ig;
    if (document.getElementById('sLi') && sl.li) document.getElementById('sLi').value = sl.li;
  }
  // Hero content
  const hc = store.get('heroContent');
  if (hc) {
    const map = { cHeroEyebrow:'eyebrow', cHeroLine1:'line1', cHeroLine2:'line2', cHeroSub:'sub',
      cStat1:'stat1', cStat1l:'stat1l', cStat2:'stat2', cStat2l:'stat2l',
      cStat3:'stat3', cStat3l:'stat3l', cStat4:'stat4', cStat4l:'stat4l' };
    Object.entries(map).forEach(([id, key]) => { const el = document.getElementById(id); if (el && hc[key]) el.value = hc[key]; });
  }
  // About
  const ac = store.get('aboutContent');
  if (ac) {
    const map = { cAboutTitle:'title', cAboutP1:'para1', cAboutP2:'para2', cVision:'vision', cBadgeNum:'badgeNum', cBadgeTxt:'badgeTxt', cAboutMainImg:'mainImg' };
    Object.entries(map).forEach(([id, key]) => { const el = document.getElementById(id); if (el && ac[key]) el.value = ac[key]; });
  }
  // CTA
  const cta = store.get('ctaContent');
  if (cta) {
    if (document.getElementById('cCtaTitle') && cta.title) document.getElementById('cCtaTitle').value = cta.title;
    if (document.getElementById('cCtaText')  && cta.text)  document.getElementById('cCtaText').value  = cta.text;
    if (document.getElementById('cCtaBg')    && cta.bg)    document.getElementById('cCtaBg').value    = cta.bg;
  }
  // Map
  const mapUrl = store.get('mapUrl');
  if (mapUrl && document.getElementById('cMapUrl')) document.getElementById('cMapUrl').value = mapUrl;
}

/* ════════════════════════════════════════
   APPLY ALL STORED BRANDING ON PAGE LOAD
════════════════════════════════════════ */
function applyStoredBranding() {
  applyLogo(store.get('logoData'));
  applyColours(store.get('brandColours'));
  applyHeroBg(store.get('heroBgImage'));
  applyFounderProfile(store.get('founderProfile'));
  applyContactInfo(store.get('contactInfo'));
  applySocialLinks(store.get('socialLinks'));

  const fav = store.get('favicon');
  if (fav) { let l = document.querySelector("link[rel~='icon']"); if (!l) { l = document.createElement('link'); l.rel='icon'; document.head.appendChild(l); } l.href = fav; }
}

function applyStoredContent() {
  applyHeroContent(store.get('heroContent'));
  applyAboutContent(store.get('aboutContent'));
  applyCtaContent(store.get('ctaContent'));
  applyMapEmbed(store.get('mapUrl'));
}

/* ════════════════════════════════════════
   POST MODAL (read full post)
════════════════════════════════════════ */
function showPostModal(id) {
  const posts = store.get('posts', []);
  const p = posts.find(x => x.id === id);
  if (!p) return;

  let modal = document.getElementById('postReadModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'postReadModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:9998;display:flex;align-items:center;justify-content:center;padding:2rem;';
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff;border-radius:12px;max-width:720px;width:100%;max-height:90vh;overflow-y:auto;padding:2.5rem;position:relative;">
      <button onclick="document.getElementById('postReadModal').remove()" style="position:absolute;top:1rem;right:1rem;background:none;border:none;font-size:1.4rem;cursor:pointer;">✕</button>
      <span style="font-size:.7rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--amber);">${p.category}</span>
      <h2 style="font-family:'Bebas Neue',sans-serif;font-size:2rem;margin:.5rem 0 .5rem;">${p.title}</h2>
      <p style="font-size:.8rem;color:#888;margin-bottom:1.5rem;">${p.author} · ${p.date}</p>
      <img src="${p.image}" style="width:100%;height:240px;object-fit:cover;border-radius:8px;margin-bottom:1.5rem;" alt="${p.title}"/>
      <div style="font-size:.95rem;color:#5a5a5a;line-height:1.8;white-space:pre-wrap;">${p.content || p.excerpt || ''}</div>
    </div>`;
}

/* ════════════════════════════════════════
   TOAST NOTIFICATION
════════════════════════════════════════ */
function showToast(msg) {
  let toast = document.getElementById('adminToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'adminToast';
    toast.style.cssText = 'position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:#1e1e1e;color:#fff;padding:.75rem 1.75rem;border-radius:999px;font-size:.88rem;font-weight:600;z-index:99999;box-shadow:0 4px 20px rgba(0,0,0,.3);transition:opacity .3s;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.style.display = 'none', 300); }, 2500);
}