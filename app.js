// --- PRESETS DE TEMAS ---
const PRESETS = {
  'gradient-purple': { background: 'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)', isLight: false },
  'gradient-sunset': { background: 'linear-gradient(135deg, #fef08a 0%, #f43f5e 100%)', isLight: false },
  'gradient-ocean': { background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 100%)', isLight: false },
  'solid-dark': { background: '#0f172a', isLight: false },
  'solid-light': { background: '#f8fafc', isLight: true }
};

// --- DATOS DEMO ---
const DEFAULT_LINKS = [
  { id: 'demo-1', title: 'Sígueme en Instagram 📸', url: 'https://instagram.com', icon: 'fa-brands fa-instagram', customIcon: '', styleType: 'solid', bgColor: '#e1306c', textColor: '#ffffff', active: true, clicks: 142, order: 0 },
  { id: 'demo-2', title: 'Código Fuente en GitHub 💻', url: 'https://github.com', icon: 'fa-brands fa-github', customIcon: '', styleType: 'gradient', bgColor: '#24292e', textColor: '#ffffff', active: true, clicks: 98, order: 1 },
  { id: 'demo-3', title: 'Canal de YouTube 🎥', url: 'https://youtube.com', icon: 'fa-brands fa-youtube', customIcon: '', styleType: 'outline', bgColor: '#ff0000', textColor: '#ff0000', active: true, clicks: 215, order: 2 },
  { id: 'demo-4', title: 'Mi Sitio Web Personal', url: 'https://ejemplo.com', icon: 'fa-solid fa-globe', customIcon: '', styleType: 'glass', bgColor: '#ffffff', textColor: '#ffffff', active: false, clicks: 34, order: 3 }
];
const DEFAULT_PROFILE = {
  name: '@flow_digital',
  bio: 'Desarrollador y Creador de Contenido. ¡Encuentra mis enlaces y recursos aquí abajo! 👇',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  themePreset: 'gradient-purple', bgType: 'gradient', bgColor1: '#6366f1', bgColor2: '#a855f7'
};

// --- ESTADO ---
let links = [], profile = { ...DEFAULT_PROFILE }, activeFilter = 'all', searchQuery = '', editingLinkId = null;

// --- DOM REFS ---
const $ = id => document.getElementById(id);
const linkForm = $('link-form'), linkIdInput = $('link-id'), linkTitleInput = $('link-title');
const linkIconSelect = $('link-icon'), customIconGroup = $('custom-icon-group'), linkCustomIconInput = $('link-custom-icon');
const linkUrlInput = $('link-url'), linkStyleTypeSelect = $('link-style-type'), bgColorGroup = $('bg-color-group');
const linkBgColorInput = $('link-bg-color'), linkTextColorInput = $('link-text-color'), linkActiveCheckbox = $('link-active');
const btnSubmitLink = $('btn-submit-link'), btnCancelEdit = $('btn-cancel-edit');
const formTitleText = $('form-title-text'), formTitleIcon = $('form-title-icon');
const searchInput = $('search-links'), dashboardLinksList = $('dashboard-links-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const profileForm = $('profile-form'), profileNameInput = $('profile-name'), profileBioInput = $('profile-bio');
const profileAvatarUrlInput = $('profile-avatar-url'), profileAvatarPreview = $('profile-avatar-preview');
const profileAvatarFileInput = $('profile-avatar-file'), avatarClickArea = $('avatar-click-area');
const avatarUrlGroup = $('avatar-url-group');
const customThemeSettings = $('custom-theme-settings'), themeBgTypeSelect = $('theme-bg-type');
const themeColor1Input = $('theme-color-1'), themeColor2Input = $('theme-color-2');
const presetBtns = document.querySelectorAll('.preset-btn');
const previewScreen = $('preview-screen'), previewAvatar = $('preview-avatar');
const previewName = $('preview-name'), previewBio = $('preview-bio'), previewLinksContainer = $('preview-links-container');
const statTotalClicks = $('stat-total-clicks'), statActiveLinks = $('stat-active-links'), statTotalLinks = $('stat-total-links');

// --- MODAL DE CONFIRMACIÓN ---
function showConfirm(title, message, onConfirm) {
  const backdrop = $('confirm-modal');
  $('confirm-modal-title').textContent = title;
  $('confirm-modal-message').textContent = message;
  backdrop.classList.remove('hidden');
  const okBtn = $('confirm-modal-ok');
  const cancelBtn = $('confirm-modal-cancel');
  const cleanup = () => { backdrop.classList.add('hidden'); okBtn.replaceWith(okBtn.cloneNode(true)); cancelBtn.replaceWith(cancelBtn.cloneNode(true)); };
  $('confirm-modal-ok').addEventListener('click', () => { cleanup(); onConfirm(); }, { once: true });
  $('confirm-modal-cancel').addEventListener('click', () => { cleanup(); }, { once: true });
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) cleanup(); }, { once: true });
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => { loadData(); setupEventListeners(); renderAll(); enterPreviewMode(); });

// Mapa de migración: iconos Lucide antiguos → Font Awesome
const ICON_MIGRATION = {
  'link': 'fa-solid fa-link', 'instagram': 'fa-brands fa-instagram', 'twitter': 'fa-brands fa-x-twitter',
  'github': 'fa-brands fa-github', 'youtube': 'fa-brands fa-youtube', 'linkedin': 'fa-brands fa-linkedin-in',
  'facebook': 'fa-brands fa-facebook-f', 'twitch': 'fa-brands fa-twitch', 'globe': 'fa-solid fa-globe',
  'mail': 'fa-solid fa-envelope', 'phone': 'fa-solid fa-phone', 'music': 'fa-solid fa-music',
  'book-open': 'fa-solid fa-book-open', 'shopping-cart': 'fa-solid fa-cart-shopping', 'heart': 'fa-solid fa-heart',
  'link-2': 'fa-solid fa-link', 'edit-2': 'fa-solid fa-pen', 'trash-2': 'fa-solid fa-trash-can',
  'search': 'fa-solid fa-magnifying-glass', 'eye': 'fa-solid fa-eye', 'star': 'fa-solid fa-star',
  'award': 'fa-solid fa-award', 'coffee': 'fa-solid fa-mug-hot'
};
function migrateIcons(linkArr) {
  let changed = false;
  linkArr.forEach(l => {
    if (l.icon && !l.icon.startsWith('fa-')) {
      l.icon = ICON_MIGRATION[l.icon] || 'fa-solid fa-link';
      changed = true;
    }
  });
  return changed;
}

function loadData() {
  const sl = localStorage.getItem('linktree_links'), sp = localStorage.getItem('linktree_profile');
  links = sl ? JSON.parse(sl) : JSON.parse(JSON.stringify(DEFAULT_LINKS));
  profile = sp ? JSON.parse(sp) : { ...DEFAULT_PROFILE };
  // Migrar iconos viejos de Lucide a Font Awesome
  if (migrateIcons(links)) saveLinks();
  if (!sl) localStorage.setItem('linktree_links', JSON.stringify(links));
  if (!sp) localStorage.setItem('linktree_profile', JSON.stringify(profile));
}
function saveLinks() { localStorage.setItem('linktree_links', JSON.stringify(links)); }
function saveProfile() { localStorage.setItem('linktree_profile', JSON.stringify(profile)); }

// --- EVENTOS ---
function setupEventListeners() {
  linkIconSelect.addEventListener('change', e => customIconGroup.classList.toggle('hidden', e.target.value !== 'custom'));
  linkStyleTypeSelect.addEventListener('change', e => bgColorGroup.classList.toggle('hidden', e.target.value === 'glass'));
  linkBgColorInput.addEventListener('input', e => e.target.nextElementSibling.textContent = e.target.value);
  linkTextColorInput.addEventListener('input', e => e.target.nextElementSibling.textContent = e.target.value);
  themeColor1Input.addEventListener('input', e => { e.target.nextElementSibling.textContent = e.target.value; applyProfileTheme(); });
  themeColor2Input.addEventListener('input', e => { e.target.nextElementSibling.textContent = e.target.value; applyProfileTheme(); });
  linkForm.addEventListener('submit', handleLinkFormSubmit);
  btnCancelEdit.addEventListener('click', resetLinkForm);
  searchInput.addEventListener('input', e => { searchQuery = e.target.value.toLowerCase().trim(); renderLinksList(); });
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active')); btn.classList.add('active');
    activeFilter = btn.dataset.filter; renderLinksList();
  }));
  profileNameInput.addEventListener('input', e => previewName.textContent = e.target.value || '@tu_usuario');
  profileBioInput.addEventListener('input', e => previewBio.textContent = e.target.value || '');

  // Avatar: clic en foto abre selector de archivo
  avatarClickArea.addEventListener('click', () => profileAvatarFileInput.click());
  profileAvatarFileInput.addEventListener('change', handleAvatarFileSelect);

  // Avatar tabs
  document.querySelectorAll('.avatar-tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.avatar-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    avatarUrlGroup.classList.toggle('hidden', tab.dataset.source !== 'url');
  }));
  $('btn-apply-avatar-url')?.addEventListener('click', () => {
    const url = profileAvatarUrlInput.value.trim();
    if (url) { setAvatarImage(url); showToast('Imagen de perfil actualizada.', 'success'); }
  });

  // Presets de Tema
  presetBtns.forEach(btn => btn.addEventListener('click', () => {
    presetBtns.forEach(b => b.classList.remove('selected')); btn.classList.add('selected');
    profile.themePreset = btn.dataset.theme;
    customThemeSettings.classList.toggle('visible', btn.dataset.theme === 'custom');
    if (btn.dataset.theme !== 'custom') customThemeSettings.classList.remove('visible');
    applyProfileTheme();
  }));
  themeBgTypeSelect.addEventListener('change', e => {
    $('theme-color-2-group').classList.toggle('hidden', e.target.value === 'solid');
    $('theme-color-1-label').textContent = e.target.value === 'solid' ? 'Color Sólido' : 'Color Inicial';
    applyProfileTheme();
  });

  profileForm.addEventListener('submit', e => {
    e.preventDefault();
    profile.name = profileNameInput.value; profile.bio = profileBioInput.value;
    if (profile.themePreset === 'custom') {
      profile.bgType = themeBgTypeSelect.value; profile.bgColor1 = themeColor1Input.value; profile.bgColor2 = themeColor2Input.value;
    }
    saveProfile(); showToast('¡Configuración de perfil guardada!', 'success');
  });

  // Botón para cambiar PIN desde el perfil
  $('btn-change-pin')?.addEventListener('click', () => {
    $('pin-setup-modal').classList.remove('hidden');
    clearPinInputs('pin-setup-');
    setTimeout(() => $('pin-setup-1').focus(), 100);
  });

  // Previsualización en Vivo
  $('btn-preview-mode').addEventListener('click', () => { enterPreviewMode(); });

  // Modo Edición (volver al panel) — requiere PIN
  $('btn-edit-mode').addEventListener('click', () => { requestPin(); });

  // PIN setup & auto-focus logic
  setupPinInputs('pin-digit-', 4);
  setupPinInputs('pin-setup-', 4);

  $('pin-modal-ok').addEventListener('click', validatePin);
  $('pin-modal-cancel').addEventListener('click', () => $('pin-modal').classList.add('hidden'));
  $('pin-setup-ok').addEventListener('click', saveNewPin);

  // Allow Enter key on PIN inputs
  document.querySelectorAll('#pin-modal .pin-digit').forEach(d => d.addEventListener('keydown', e => { if (e.key === 'Enter') validatePin(); }));
  document.querySelectorAll('#pin-setup-modal .pin-digit').forEach(d => d.addEventListener('keydown', e => { if (e.key === 'Enter') saveNewPin(); }));
}

// --- AVATAR ---
function handleAvatarFileSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('Por favor selecciona un archivo de imagen válido.', 'error'); return; }
  if (file.size > 5 * 1024 * 1024) { showToast('La imagen no debe superar los 5 MB.', 'error'); return; }
  const reader = new FileReader();
  reader.onload = (ev) => { setAvatarImage(ev.target.result); showToast('Imagen de perfil cargada correctamente.', 'success'); };
  reader.readAsDataURL(file);
}
function setAvatarImage(src) {
  profileAvatarPreview.src = src; previewAvatar.src = src; profile.avatar = src; saveProfile();
}

// --- TABS ---
window.switchTab = function(tabName) {
  $('tab-links').classList.toggle('active', tabName === 'links');
  $('tab-profile').classList.toggle('active', tabName !== 'links');
  $('content-links').classList.toggle('active', tabName === 'links');
  $('content-profile').classList.toggle('active', tabName !== 'links');
};

// --- CRUD: CREAR / EDITAR ---
function handleLinkFormSubmit(e) {
  e.preventDefault();
  const title = linkTitleInput.value.trim();
  let url = linkUrlInput.value.trim();
  const icon = linkIconSelect.value, customIcon = linkCustomIconInput.value.trim();
  const styleType = linkStyleTypeSelect.value, bgColor = linkBgColorInput.value;
  const textColor = linkTextColorInput.value, active = linkActiveCheckbox.checked;
  let hasError = false;
  if (!title) { $('error-title').classList.add('visible'); hasError = true; } else { $('error-title').classList.remove('visible'); }
  if (!url) { $('error-url').textContent = 'La dirección URL es requerida.'; $('error-url').classList.add('visible'); hasError = true;
  } else {
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    try { new URL(url); $('error-url').classList.remove('visible'); }
    catch (_) { $('error-url').textContent = 'Ingresa una URL válida (ej. https://ejemplo.com).'; $('error-url').classList.add('visible'); hasError = true; }
  }
  if (hasError) return;
  const iconVal = icon === 'custom' ? parseIconInput(customIcon) : icon;
  if (editingLinkId) {
    const idx = links.findIndex(l => l.id === editingLinkId);
    if (idx !== -1) { links[idx] = { ...links[idx], title, url, icon: iconVal, customIcon: icon === 'custom' ? customIcon : '', styleType, bgColor, textColor, active }; showToast('¡Enlace actualizado!', 'success'); }
  } else {
    links.push({ id: 'link-' + Date.now(), title, url, icon: iconVal, customIcon: icon === 'custom' ? customIcon : '', styleType, bgColor, textColor, active, clicks: 0, order: links.length });
    showToast('¡Enlace creado!', 'success');
  }
  saveLinks(); resetLinkForm(); renderAll();
}

function resetLinkForm() {
  editingLinkId = null; linkIdInput.value = ''; linkTitleInput.value = '';
  linkIconSelect.value = 'fa-solid fa-link'; customIconGroup.classList.add('hidden'); linkCustomIconInput.value = '';
  linkUrlInput.value = ''; linkStyleTypeSelect.value = 'solid'; bgColorGroup.classList.remove('hidden');
  linkBgColorInput.value = '#6366f1'; linkBgColorInput.nextElementSibling.textContent = '#6366f1';
  linkTextColorInput.value = '#ffffff'; linkTextColorInput.nextElementSibling.textContent = '#ffffff';
  linkActiveCheckbox.checked = true;
  $('error-title').classList.remove('visible'); $('error-url').classList.remove('visible');
  formTitleText.textContent = 'Crear Nuevo Enlace';
  formTitleIcon.className = 'fa-solid fa-circle-plus';
  $('btn-submit-icon').className = 'fa-solid fa-plus';
  $('btn-submit-text').textContent = 'Agregar Enlace';
  btnCancelEdit.classList.add('hidden');
}

// --- CRUD: EDITAR ---
window.startEditLink = function(id) {
  const link = links.find(l => l.id === id);
  if (!link) return;
  editingLinkId = id; linkIdInput.value = link.id; linkTitleInput.value = link.title; linkUrlInput.value = link.url;
  linkStyleTypeSelect.value = link.styleType;
  bgColorGroup.classList.toggle('hidden', link.styleType === 'glass');
  linkBgColorInput.value = link.bgColor; linkBgColorInput.nextElementSibling.textContent = link.bgColor;
  linkTextColorInput.value = link.textColor; linkTextColorInput.nextElementSibling.textContent = link.textColor;
  linkActiveCheckbox.checked = link.active;
  // Check if icon is a known select value
  const selectOptions = Array.from(linkIconSelect.options).map(o => o.value);
  if (selectOptions.includes(link.icon)) {
    linkIconSelect.value = link.icon; customIconGroup.classList.add('hidden');
  } else {
    linkIconSelect.value = 'custom'; customIconGroup.classList.remove('hidden');
    linkCustomIconInput.value = link.icon || link.customIcon || '';
  }
  formTitleText.textContent = 'Editar Enlace';
  formTitleIcon.className = 'fa-solid fa-pen-to-square';
  $('btn-submit-icon').className = 'fa-solid fa-floppy-disk';
  $('btn-submit-text').textContent = 'Guardar Cambios';
  btnCancelEdit.classList.remove('hidden');
  document.querySelector('.link-editor-card').scrollIntoView({ behavior: 'smooth' });
};

// --- CRUD: ELIMINAR (con modal) ---
window.deleteLink = function(id) {
  const link = links.find(l => l.id === id);
  if (!link) return;
  showConfirm('Eliminar Enlace', `¿Estás seguro de que deseas eliminar "${link.title}"? Esta acción no se puede deshacer.`, () => {
    links = links.filter(l => l.id !== id);
    links.sort((a, b) => a.order - b.order);
    links.forEach((l, i) => l.order = i);
    saveLinks();
    if (editingLinkId === id) resetLinkForm();
    renderAll();
    showToast('Enlace eliminado.', 'error');
  });
};

// --- TOGGLE ACTIVO ---
window.toggleActiveQuick = function(id, checked) {
  const idx = links.findIndex(l => l.id === id);
  if (idx !== -1) { links[idx].active = checked; saveLinks(); renderAll(); showToast(`Enlace ${checked ? 'activado' : 'desactivado'}.`, 'info'); }
};

// --- REORDENAR ---
window.moveLinkOrder = function(id, dir) {
  links.sort((a, b) => a.order - b.order);
  const idx = links.findIndex(l => l.id === id);
  if (idx === -1) return;
  const target = dir === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= links.length) return;
  const tmp = links[idx].order; links[idx].order = links[target].order; links[target].order = tmp;
  links.sort((a, b) => a.order - b.order);
  saveLinks(); renderAll(); showToast('Orden actualizado.', 'info');
};

// --- RENDER LISTA ---
function renderLinksList() {
  dashboardLinksList.innerHTML = '';
  links.sort((a, b) => a.order - b.order);
  const filtered = links.filter(link => {
    const match = link.title.toLowerCase().includes(searchQuery) || link.url.toLowerCase().includes(searchQuery);
    if (activeFilter === 'active') return match && link.active;
    if (activeFilter === 'inactive') return match && !link.active;
    return match;
  });
  if (!filtered.length) {
    dashboardLinksList.innerHTML = '<div class="empty-state"><i class="fa-solid fa-magnifying-glass empty-icon"></i><p>No se encontraron enlaces.</p></div>';
    return;
  }
  filtered.forEach((link, idx) => {
    const isFirst = idx === 0, isLast = idx === filtered.length - 1;
    const iconClass = link.icon || 'fa-solid fa-link';
    const card = document.createElement('div');
    card.className = 'link-item-card' + (link.active ? '' : ' inactive');
    card.id = 'card-' + link.id;
    card.innerHTML = `
      <div class="link-drag-handle">
        <button class="btn-order" onclick="moveLinkOrder('${link.id}','up')" ${isFirst ? 'disabled' : ''} title="Subir"><i class="fa-solid fa-chevron-up"></i></button>
        <button class="btn-order" onclick="moveLinkOrder('${link.id}','down')" ${isLast ? 'disabled' : ''} title="Bajar"><i class="fa-solid fa-chevron-down"></i></button>
      </div>
      <div class="link-item-icon-display"><i class="${iconClass}"></i></div>
      <div class="link-item-details">
        <div class="link-item-title">${esc(link.title)}</div>
        <div class="link-item-url"><a href="${esc(link.url)}" target="_blank">${esc(link.url)}</a></div>
      </div>
      <div class="link-item-stats" title="Visitas"><i class="fa-solid fa-eye"></i><span>${link.clicks} clics</span></div>
      <div class="link-item-actions">
        <label class="toggle-switch" title="Activar/Desactivar"><input type="checkbox" onchange="toggleActiveQuick('${link.id}',this.checked)" ${link.active ? 'checked' : ''}><span class="slider"></span></label>
        <button class="btn btn-secondary btn-icon" onclick="startEditLink('${link.id}')" title="Editar"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-danger btn-icon" onclick="deleteLink('${link.id}')" title="Eliminar"><i class="fa-solid fa-trash-can"></i></button>
      </div>`;
    dashboardLinksList.appendChild(card);
  });
}

// --- RENDER PREVIEW ---
function renderPreview() {
  previewLinksContainer.innerHTML = '';
  previewName.textContent = profile.name || '@tu_usuario';
  previewBio.textContent = profile.bio || '';
  previewAvatar.src = profile.avatar || DEFAULT_PROFILE.avatar;
  links.sort((a, b) => a.order - b.order);
  const active = links.filter(l => l.active);
  if (!active.length) { previewLinksContainer.innerHTML = '<div style="text-align:center;padding:2rem 1rem;color:rgba(255,255,255,0.6);font-size:0.8rem;">No hay enlaces activos.</div>'; return; }
  active.forEach(link => {
    const iconClass = link.icon || 'fa-solid fa-link';
    const btn = document.createElement('a');
    btn.href = link.url; btn.className = 'phone-btn theme-' + link.styleType; btn.target = '_blank'; btn.rel = 'noopener';
    let style = 'color:' + link.textColor + ';';
    if (link.styleType === 'solid') style += 'background-color:' + link.bgColor + ';';
    else if (link.styleType === 'outline') style += 'border-color:' + link.bgColor + ';color:' + link.bgColor + ';';
    else if (link.styleType === 'gradient') { const dk = adjustBrightness(link.bgColor, -20); style += 'background:linear-gradient(135deg,' + link.bgColor + ' 0%,' + dk + ' 100%);'; }
    btn.setAttribute('style', style);
    btn.addEventListener('click', e => { e.preventDefault(); trackClick(link.id, link.url); });
    btn.innerHTML = '<span class="phone-btn-icon"><i class="' + iconClass + '"></i></span><span>' + esc(link.title) + '</span>';
    previewLinksContainer.appendChild(btn);
  });
}

function trackClick(id, url) {
  const idx = links.findIndex(l => l.id === id);
  if (idx !== -1) { links[idx].clicks++; saveLinks(); updateStats();
    const badge = document.querySelector('#card-' + id + ' .link-item-stats span');
    if (badge) badge.textContent = links[idx].clicks + ' clics';
    window.open(url, '_blank');
  }
}
function updateStats() {
  statTotalClicks.textContent = links.reduce((s, l) => s + l.clicks, 0);
  statActiveLinks.textContent = links.filter(l => l.active).length;
  statTotalLinks.textContent = links.length;
}
function applyProfileTheme() {
  const key = profile.themePreset || 'gradient-purple';
  previewScreen.className = 'phone-screen';
  if (key === 'custom') {
    const t = themeBgTypeSelect.value, c1 = themeColor1Input.value, c2 = themeColor2Input.value;
    previewScreen.style.background = t === 'solid' ? c1 : 'linear-gradient(135deg,' + c1 + ' 0%,' + c2 + ' 100%)';
    if (isLight(c1)) previewScreen.classList.add('light-theme');
  } else {
    const p = PRESETS[key] || PRESETS['gradient-purple'];
    previewScreen.style.background = p.background;
    if (p.isLight) previewScreen.classList.add('light-theme');
  }
}

// --- TOAST ---
function showToast(msg, type = 'info') {
  const c = $('toast-container'), t = document.createElement('div');
  t.className = 'toast ' + type;
  const icons = { success: 'fa-circle-check', error: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  t.innerHTML = '<span class="toast-icon"><i class="fa-solid ' + (icons[type] || icons.info) + '"></i></span><span>' + msg + '</span>';
  c.appendChild(t);
  setTimeout(() => t.classList.add('show'), 50);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3500);
}

// --- UTILIDADES ---
function esc(s) { return s.replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c] || c)); }
function adjustBrightness(hex, pct) {
  let r = parseInt(hex.substring(1, 3), 16), g = parseInt(hex.substring(3, 5), 16), b = parseInt(hex.substring(5, 7), 16);
  r = Math.min(255, Math.max(0, Math.floor(r * (100 + pct) / 100)));
  g = Math.min(255, Math.max(0, Math.floor(g * (100 + pct) / 100)));
  b = Math.min(255, Math.max(0, Math.floor(b * (100 + pct) / 100)));
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
function isLight(hex) {
  const c = parseInt(hex.substring(1), 16), r = (c >> 16) & 0xff, g = (c >> 8) & 0xff, b = c & 0xff;
  return Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b) > 170;
}

// --- INIT PERFIL UI ---
const initPreset = Array.from(presetBtns).find(b => b.dataset.theme === profile.themePreset);
if (initPreset) initPreset.classList.add('selected');
profileNameInput.value = profile.name; profileBioInput.value = profile.bio;
profileAvatarPreview.src = profile.avatar;
if (profile.themePreset === 'custom') {
  customThemeSettings.classList.add('visible');
  themeBgTypeSelect.value = profile.bgType || 'gradient';
  themeColor1Input.value = profile.bgColor1 || '#6366f1'; themeColor1Input.nextElementSibling.textContent = profile.bgColor1 || '#6366f1';
  themeColor2Input.value = profile.bgColor2 || '#a855f7'; themeColor2Input.nextElementSibling.textContent = profile.bgColor2 || '#a855f7';
}

function renderAll() { renderLinksList(); renderPreview(); updateStats(); applyProfileTheme(); }

// --- PARSE CUSTOM ICON INPUT ---
// Acepta: "fa-brands fa-telegram" O "<i class=\"fa-brands fa-telegram\"></i>" O variaciones
function parseIconInput(input) {
  if (!input || !input.trim()) return 'fa-solid fa-link';
  const trimmed = input.trim();
  // Si contiene etiqueta HTML <i ... >, extraer el class
  const match = trimmed.match(/class\s*=\s*["']([^"']+)["']/i);
  if (match) return match[1].trim();
  // Si ya es una clase FA válida (empieza con fa-)
  if (trimmed.startsWith('fa-')) return trimmed;
  // Intentar como nombre simple
  return trimmed;
}

// --- MODO PREVISUALIZACIÓN FULLSCREEN ---
function enterPreviewMode() {
  renderFullscreenPreview();
  $('fullscreen-preview').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function exitPreviewMode() {
  $('fullscreen-preview').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderFullscreenPreview() {
  const screen = $('fullscreen-preview-screen');
  const linksContainer = $('fullscreen-links');
  linksContainer.innerHTML = '';

  // Perfil
  $('fullscreen-avatar').src = profile.avatar || DEFAULT_PROFILE.avatar;
  $('fullscreen-name').textContent = profile.name || '@tu_usuario';
  $('fullscreen-bio').textContent = profile.bio || '';

  // Tema
  screen.className = 'fullscreen-preview-content';
  const key = profile.themePreset || 'gradient-purple';
  if (key === 'custom') {
    const t = profile.bgType || 'gradient', c1 = profile.bgColor1 || '#6366f1', c2 = profile.bgColor2 || '#a855f7';
    screen.style.background = t === 'solid' ? c1 : 'linear-gradient(135deg,' + c1 + ' 0%,' + c2 + ' 100%)';
    if (isLight(c1)) screen.classList.add('light-theme');
  } else {
    const p = PRESETS[key] || PRESETS['gradient-purple'];
    screen.style.background = p.background;
    if (p.isLight) screen.classList.add('light-theme');
  }

  // Fondo del overlay completo
  $('fullscreen-preview').style.background = screen.style.background;

  // Enlaces activos
  links.sort((a, b) => a.order - b.order);
  links.filter(l => l.active).forEach(link => {
    const iconClass = link.icon || 'fa-solid fa-link';
    const btn = document.createElement('a');
    btn.href = link.url; btn.className = 'phone-btn theme-' + link.styleType; btn.target = '_blank'; btn.rel = 'noopener';
    let style = 'color:' + link.textColor + ';';
    if (link.styleType === 'solid') style += 'background-color:' + link.bgColor + ';';
    else if (link.styleType === 'outline') style += 'border-color:' + link.bgColor + ';color:' + link.bgColor + ';';
    else if (link.styleType === 'gradient') { const dk = adjustBrightness(link.bgColor, -20); style += 'background:linear-gradient(135deg,' + link.bgColor + ' 0%,' + dk + ' 100%);'; }
    btn.setAttribute('style', style);
    btn.addEventListener('click', e => { e.preventDefault(); trackClick(link.id, link.url); });
    btn.innerHTML = '<span class="phone-btn-icon"><i class="' + iconClass + '"></i></span><span>' + esc(link.title) + '</span>';
    linksContainer.appendChild(btn);
  });
}

// --- PIN DE SEGURIDAD ---
function getStoredPin() { return localStorage.getItem('linktree_pin'); }
function setStoredPin(pin) { localStorage.setItem('linktree_pin', pin); }

function requestPin() {
  const stored = getStoredPin();
  if (!stored) {
    // Primera vez: pedir que configure un PIN
    $('pin-setup-modal').classList.remove('hidden');
    clearPinInputs('pin-setup-');
    setTimeout(() => $('pin-setup-1').focus(), 100);
    return;
  }
  // Pedir PIN existente
  $('pin-modal').classList.remove('hidden');
  $('pin-error').classList.remove('visible');
  clearPinInputs('pin-digit-');
  setTimeout(() => $('pin-digit-1').focus(), 100);
}

function validatePin() {
  const entered = getPinValue('pin-digit-');
  if (entered.length < 4) { $('pin-error').textContent = 'Ingresa los 4 dígitos.'; $('pin-error').classList.add('visible'); return; }
  if (entered === getStoredPin()) {
    $('pin-modal').classList.add('hidden');
    exitPreviewMode();
    showToast('Acceso concedido. Modo edición activado.', 'success');
  } else {
    $('pin-error').textContent = 'PIN incorrecto. Inténtalo de nuevo.';
    $('pin-error').classList.add('visible');
    clearPinInputs('pin-digit-');
    $('pin-digit-1').focus();
  }
}

function saveNewPin() {
  const pin = getPinValue('pin-setup-');
  if (pin.length < 4) { showToast('Debes ingresar 4 dígitos.', 'error'); return; }
  if (!/^\d{4}$/.test(pin)) { showToast('El PIN debe ser solo números.', 'error'); return; }
  setStoredPin(pin);
  $('pin-setup-modal').classList.add('hidden');
  exitPreviewMode();
  showToast('PIN configurado exitosamente. Úsalo para volver al modo edición.', 'success');
}

function getPinValue(prefix) {
  let val = '';
  for (let i = 1; i <= 4; i++) { val += ($(prefix + i).value || ''); }
  return val;
}
function clearPinInputs(prefix) {
  for (let i = 1; i <= 4; i++) { $(prefix + i).value = ''; }
}

// Auto-focus entre dígitos del PIN
function setupPinInputs(prefix, count) {
  for (let i = 1; i <= count; i++) {
    const input = $(prefix + i);
    if (!input) continue;
    input.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 1);
      if (e.target.value && i < count) $(prefix + (i + 1)).focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && i > 1) {
        $(prefix + (i - 1)).focus();
      }
    });
  }
}
