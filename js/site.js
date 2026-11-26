(() => {
  const initial = {
    'users.json': [], 'posts.json': [],
    'categories.json': [
      { id: 'hardware', name: 'Hardware', description: 'Componentes, periféricos, mantenimiento y armado de equipos.' },
      { id: 'software', name: 'Software', description: 'Sistemas operativos, herramientas, privacidad y productividad.' },
      { id: 'gaming', name: 'Gaming', description: 'Juegos, configuraciones, rendimiento y experiencias para jugar.' }
    ]
  };
  let folder = null, users = [], posts = [], categories = [], user = null, storageReady = false;
  const view = () => document.querySelector('#app-view');
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const date = value => new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date(value));
  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const read = async name => {
    const handle = await folder.getFileHandle(name, { create: true }); const file = await handle.getFile();
    if (file.size === 0) { await write(name, initial[name]); return structuredClone(initial[name]); }
    try { return JSON.parse(await file.text()); } catch { throw new Error(`${name} no contiene JSON válido.`); }
  };
  const write = async (name, value) => {
    const handle = await folder.getFileHandle(name, { create: true }); const stream = await handle.createWritable();
    await stream.write(JSON.stringify(value, null, 2)); await stream.close();
  };
  const refreshData = async () => {
    users = await read('users.json'); posts = await read('posts.json'); categories = await read('categories.json');
  };
  function gate(message) {
    let element = document.querySelector('#storage-gate');
    if (!element) {
      element = document.createElement('div'); element.id = 'storage-gate'; element.className = 'storage-gate';
      element.innerHTML = '<section class="panel"><h2>Conectar los archivos JSON</h2><p>Selecciona la carpeta del proyecto o su carpeta <strong>data</strong>. Los usuarios y las publicaciones se guardarán ahí.</p><p id="storage-message" role="status"></p><button id="storage-connect" type="button">Seleccionar carpeta</button></section>';
      document.body.prepend(element);
      element.querySelector('button').addEventListener('click', async event => {
        const button = event.currentTarget; button.disabled = true;
        try {
          if (!window.showDirectoryPicker) throw new Error('Abre index.html con una versión reciente de Chrome o Edge.');
          const picked = await window.showDirectoryPicker({ mode: 'readwrite' });
          folder = picked.name.toLowerCase() === 'data' ? picked : await picked.getDirectoryHandle('data', { create: true });
          if (await folder.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new Error('No se concedió permiso para escribir los JSON.');
          await refreshData(); storageReady = true; element.remove(); render();
        } catch (error) { document.querySelector('#storage-message').textContent = error.name === 'AbortError' ? 'Selecciona la carpeta para continuar.' : error.message; button.disabled = false; }
      });
    }
    const target = document.querySelector('#storage-message'); if (target) target.textContent = message;
  }
  const saveSessionUser = value => { user = value; updateNav(); };
  function updateNav() {
    const nav = document.querySelector('#user-nav');
    nav.innerHTML = user
      ? `<ul><li><a href="#profile/me">Mi perfil</a></li><li>Hola, ${escapeHtml(user.username)}</li><li><button id="logout" type="button">Cerrar sesión</button></li></ul>`
      : '<ul><li><a href="#login">Ingresar</a></li><li><a href="#register">Registrarse</a></li></ul>';
    const logout = document.querySelector('#logout');
    if (logout) logout.addEventListener('click', () => { saveSessionUser(null); location.hash = '#home'; render(); });
  }
  const message = text => { const target = document.querySelector('#form-message'); if (target) target.textContent = text; };
  const route = () => (location.hash.slice(1) || 'home').split('/');
  function renderHome() {
    const postItems = [...posts].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(post => {
      const author = users.find(item => item.id === post.authorId)?.username || post.author;
      return `<li class="topic-item"><div><h3><a href="#post/${encodeURIComponent(post.id)}">${escapeHtml(post.title)}</a></h3><div class="topic-meta">${escapeHtml(post.category)} · por ${escapeHtml(author)} · ${date(post.createdAt)}</div></div></li>`;
    }).join('');
    const categoryItems = categories.map(cat => `<li class="category-item"><h3><a href="#category/${encodeURIComponent(cat.id)}">${escapeHtml(cat.name)}</a></h3><p>${escapeHtml(cat.description)}</p><div class="category-meta">${posts.filter(p => p.categoryId === cat.id).length} temas</div></li>`).join('');
    view().innerHTML = `<main class="page-shell"><div class="layout"><div class="content-column"><section class="panel"><h1>Foro Nexo Tech</h1><p class="intro">Un espacio tranquilo para preguntar, compartir experiencias y aprender sobre tecnología.</p><p><a class="button" href="#new">Crear nuevo tema</a></p></section><section class="panel"><h2 class="section-heading">Categorías</h2><ul class="category-list">${categoryItems}</ul>${user ? '<p><a class="button" href="#new-category">Crear categoría</a></p>' : ''}</section><section class="panel"><h2 class="section-heading">Temas recientes</h2>${postItems ? `<ul class="topic-list">${postItems}</ul>` : '<p>Aún no hay publicaciones. ¡Comparte el primer tema!</p>'}</section></div><aside class="sidebar"><section class="sidebar-card"><h2>Sobre la comunidad</h2><p>Nexo Tech es un espacio para conversar y aprender sobre tecnología.</p><p class="small">Explora temas de hardware, software y gaming.</p></section></aside></div></main>`;
  }
  function renderCategory(id) {
    const cat = categories.find(item => item.id === id);
    if (!cat) { view().innerHTML = '<main class="page-shell"><section class="panel"><h1>No se encontró la categoría.</h1><a href="#home">Volver al foro</a></section></main>'; return; }
    const items = posts.filter(post => post.categoryId === id).sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(post => `<li class="topic-item"><div><h3><a href="#post/${encodeURIComponent(post.id)}">${escapeHtml(post.title)}</a></h3><div class="topic-meta">por ${escapeHtml(post.author)} · ${date(post.createdAt)}</div></div></li>`).join('');
    view().innerHTML = `<main class="page-shell"><p class="breadcrumb"><a href="#home">Foro</a> / Categoría</p><section class="panel"><h1>${escapeHtml(cat.name)}</h1><p>${escapeHtml(cat.description)}</p><a class="button" href="#new">Crear nuevo tema</a></section><section class="panel"><h2>Publicaciones</h2>${items ? `<ul class="topic-list">${items}</ul>` : '<p>Todavía no hay publicaciones en esta categoría.</p>'}</section></main>`;
  }
  function renderPost(id) {
    const post = posts.find(item => item.id === id);
    if (!post) { view().innerHTML = '<main class="page-shell"><section class="panel"><h1>No se encontró la publicación.</h1><a href="#home">Volver al foro</a></section></main>'; return; }
    post.comments ||= [];
    const actions = user && user.id === post.authorId ? `<div class="form-actions"><a class="button" href="#edit/${encodeURIComponent(post.id)}">Editar</a><button id="delete-post" type="button">Eliminar</button></div>` : '';
    const postAuthor = users.find(item => item.id === post.authorId)?.username || post.author;
    const author = post.authorId ? `<a href="#profile/${encodeURIComponent(post.authorId)}">${escapeHtml(postAuthor)}</a>` : escapeHtml(postAuthor);
    const comments = post.comments.map(comment => {
      const commentAuthor = users.find(item => item.id === comment.authorId)?.username || comment.author || 'Invitado';
      const name = comment.authorId ? `<a href="#profile/${encodeURIComponent(comment.authorId)}">${escapeHtml(commentAuthor)}</a>` : escapeHtml(commentAuthor);
      return `<article class="comment"><p class="meta">${name} · ${date(comment.createdAt)}</p><div class="post-content">${escapeHtml(comment.content)}</div></article>`;
    }).join('');
    const commentForm = `<section class="comments-section"><h2>Comentarios <span class="comment-count">${post.comments.length}</span></h2>${comments || '<p class="comments-empty">Todavía no hay respuestas. Puedes iniciar la conversación.</p>'}<form id="comment-form" class="comment-form"><div class="comment-form-heading"><div><h3>Deja tu comentario</h3><p>Comparte una respuesta útil y respetuosa.</p></div>${user ? `<a class="comment-user-pill" href="#profile/me">Comentando como <strong>${escapeHtml(user.username)}</strong></a>` : '<span class="comment-user-pill">Comentario público</span>'}</div>${user ? '' : '<div><label for="comment-author">Nombre <span>(opcional)</span></label><input id="comment-author" name="author" maxlength="40" placeholder="Invitado"></div>'}<div><label for="comment-content">Tu comentario</label><textarea id="comment-content" name="content" required maxlength="3000" placeholder="Escribe aquí tu respuesta..."></textarea></div><div class="comment-submit-row"><p id="comment-message" role="status"></p><button type="submit">Enviar comentario</button></div></form></section>`;
    view().innerHTML = `<main class="page-shell"><p class="breadcrumb"><a href="#home">Foro</a> / ${escapeHtml(post.category)}</p><article class="panel"><h1>${escapeHtml(post.title)}</h1><p class="meta">${escapeHtml(post.category)} · Publicado por ${author} · ${date(post.createdAt)}${post.updatedAt ? ` · Editado ${date(post.updatedAt)}` : ''}</p><div class="post-content">${escapeHtml(post.content)}</div>${actions}${commentForm}</article></main>`;
    document.querySelector('#comment-form').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget, content = form.elements.content.value.trim();
      if (!content) return;
      const comment = { id: randomId(), authorId: user?.id || null, author: user?.username || form.elements.author.value.trim() || 'Invitado', content, createdAt: new Date().toISOString() };
      const updated = { ...post, comments: [...post.comments, comment] };
      const index = posts.findIndex(item => item.id === post.id);
      try { posts[index] = updated; await write('posts.json', posts); renderPost(post.id); }
      catch (error) { posts[index] = post; document.querySelector('#comment-message').textContent = `No se pudo guardar el comentario: ${error.message}`; }
    });
    const remove = document.querySelector('#delete-post');
    if (remove) remove.addEventListener('click', async () => {
      if (!confirm('¿Eliminar esta publicación?')) return;
      const remaining = posts.filter(item => item.id !== post.id);
      try { await write('posts.json', remaining); posts = remaining; location.hash = '#home'; render(); }
      catch (error) { alert(`No se pudo eliminar: ${error.message}`); }
    });
  }
  function renderProfile(id) {
    const profileUser = id === 'me' ? users.find(item => item.id === user?.id) : users.find(item => item.id === id);
    if (!profileUser) {
      view().innerHTML = `<main class="page-shell"><section class="panel"><h1>Perfil no disponible</h1><p>${user ? 'No se encontró ese usuario.' : 'Inicia sesión para ver tu perfil.'}</p><a class="button" href="${user ? '#home' : '#login'}">${user ? 'Volver al foro' : 'Ingresar'}</a></section></main>`;
      return;
    }
    const authored = posts.filter(post => post.authorId === profileUser.id).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    const activity = authored.map(post => `<li class="topic-item"><div><h3><a href="#post/${encodeURIComponent(post.id)}">${escapeHtml(post.title)}</a></h3><div class="topic-meta">${escapeHtml(post.category)} · ${date(post.createdAt)}</div></div></li>`).join('');
    const initials = Array.from(profileUser.username).slice(0, 2).join('').toUpperCase();
    const editLink = user?.id === profileUser.id ? '<p><a class="button" href="#edit-profile">Editar perfil</a></p>' : '';
    view().innerHTML = `<main class="page-shell"><p class="breadcrumb"><a href="#home">Foro</a> / Perfil</p><section class="panel"><div class="profile-summary"><div class="avatar" aria-label="Avatar textual">${escapeHtml(initials)}</div><div><h1>${escapeHtml(profileUser.username)}</h1><p>${escapeHtml(profileUser.biography || 'Miembro de Nexo Tech')}</p><dl class="definition-list"><dt>Nombre de usuario</dt><dd>${escapeHtml(profileUser.username)}</dd><dt>Fecha de registro</dt><dd>${profileUser.createdAt ? date(profileUser.createdAt) : 'No disponible'}</dd><dt>Publicaciones</dt><dd>${authored.length}</dd></dl></div></div>${editLink}</section><section class="panel"><h2>Publicaciones de ${escapeHtml(profileUser.username)}</h2>${activity ? `<ul class="topic-list">${activity}</ul>` : '<p>Este usuario todavía no ha publicado temas.</p>'}</section></main>`;
  }
  function renderAuth(isRegister) {
    const fields = isRegister ? `<div><label for="username">Nombre de usuario</label><input id="username" name="username" required minlength="3" maxlength="30" autocomplete="username"></div><div><label for="email">Correo electrónico</label><input id="email" name="email" type="email" required autocomplete="email"></div><div><label for="password">Contraseña</label><input id="password" name="password" type="password" minlength="8" required autocomplete="new-password"><small>Debe tener al menos 8 caracteres.</small></div><div><label for="confirm">Confirmar contraseña</label><input id="confirm" name="confirm" type="password" minlength="8" required autocomplete="new-password"></div>` : `<div><label for="identity">Usuario o correo electrónico</label><input id="identity" name="identity" required autocomplete="username"></div><div><label for="password">Contraseña</label><input id="password" name="password" type="password" required autocomplete="current-password"></div>`;
    view().innerHTML = `<main class="page-shell"><section class="panel form-panel"><h1>${isRegister ? 'Crear una cuenta' : 'Ingresar'}</h1><p id="form-message" role="status"></p><form id="auth-form">${fields}<div class="form-actions"><button type="submit">${isRegister ? 'Crear cuenta' : 'Ingresar'}</button></div></form><p>${isRegister ? '¿Ya tienes cuenta? <a href="#login">Ingresa.</a>' : '¿No tienes cuenta? <a href="#register">Regístrate.</a>'}</p>${isRegister ? '' : '<p><a href="#recover">¿Olvidaste tu contraseña?</a></p>'}</section></main>`;
    document.querySelector('#auth-form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget; message('');
      try {
        if (isRegister) {
          const username = form.elements.username.value.trim(), email = form.elements.email.value.trim().toLowerCase(), password = form.elements.password.value;
          if (password !== form.elements.confirm.value) throw new Error('Las contraseñas no coinciden.');
          if (Array.from(username).length < 3 || Array.from(username).length > 30 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) throw new Error('Revisa los datos ingresados.');
          const existingIndex = users.findIndex(item => item.username.toLowerCase() === username.toLowerCase() || item.email === email);
          const record = { id: randomId(), username, email, password, biography: '', createdAt: new Date().toISOString() };
          if (existingIndex >= 0 && !users[existingIndex].password) {
            record.id = users[existingIndex].id;
            record.createdAt = users[existingIndex].createdAt || record.createdAt;
            record.biography = users[existingIndex].biography || '';
            users[existingIndex] = record;
          } else if (existingIndex >= 0) throw new Error('Ese usuario o correo ya está registrado.');
          else users.push(record);
          await write('users.json', users); saveSessionUser({ id: record.id, username, email });
        } else {
          const identity = form.elements.identity.value.trim().toLowerCase(); const record = users.find(item => item.username.toLowerCase() === identity || item.email === identity);
          if (!record || record.password !== form.elements.password.value) throw new Error('Usuario/correo o contraseña incorrectos.');
          saveSessionUser({ id: record.id, username: record.username, email: record.email });
        }
        location.hash = '#home'; render();
      } catch (error) { message(error.message); }
    });
  }
  function renderEditProfile() {
    if (!user) { location.hash = '#login'; render(); return; }
    const account = users.find(item => item.id === user.id);
    if (!account) { location.hash = '#login'; render(); return; }
    view().innerHTML = `<main class="page-shell"><section class="panel form-panel"><h1>Editar perfil</h1><p id="form-message" role="status"></p><form id="profile-form"><div><label for="profile-name">Nombre visible</label><input id="profile-name" name="username" required minlength="3" maxlength="30" value="${escapeHtml(account.username)}"></div><div><label for="profile-email">Correo electrónico</label><input id="profile-email" name="email" type="email" required value="${escapeHtml(account.email)}"></div><div><label for="profile-bio">Biografía</label><textarea id="profile-bio" name="biography" maxlength="300">${escapeHtml(account.biography || '')}</textarea></div><div class="form-actions"><button type="submit">Guardar cambios</button><a href="#profile/me">Cancelar</a></div></form></section></main>`;
    document.querySelector('#profile-form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget;
      const username = form.elements.username.value.trim(), email = form.elements.email.value.trim().toLowerCase();
      if (Array.from(username).length < 3 || Array.from(username).length > 30 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { message('Revisa el nombre y el correo.'); return; }
      if (users.some(item => item.id !== account.id && (item.username.toLowerCase() === username.toLowerCase() || item.email === email))) { message('Ese nombre o correo ya pertenece a otra cuenta.'); return; }
      const previous = { username: account.username, email: account.email, biography: account.biography };
      Object.assign(account, { username, email, biography: form.elements.biography.value.trim() });
      try {
        await write('users.json', users); saveSessionUser({ id: account.id, username, email });
        location.hash = '#profile/me'; render();
      } catch (error) { Object.assign(account, previous); message(`No se pudo guardar: ${error.message}`); }
    });
  }
  function renderRecovery() {
    view().innerHTML = '<main class="page-shell"><section class="panel form-panel"><h1>Recuperar contraseña</h1><p>El foro funciona sin correo externo. Ingresa el correo de tu cuenta y establece una nueva contraseña localmente.</p><p id="form-message" role="status"></p><form id="recovery-form"><div><label for="recovery-email">Correo electrónico</label><input id="recovery-email" name="email" type="email" required autocomplete="email"></div><div><label for="recovery-password">Nueva contraseña</label><input id="recovery-password" name="password" type="password" required minlength="8" autocomplete="new-password"></div><div><label for="recovery-confirm">Confirmar nueva contraseña</label><input id="recovery-confirm" name="confirm" type="password" required minlength="8" autocomplete="new-password"></div><div class="form-actions"><button type="submit">Guardar contraseña</button><a href="#login">Volver a ingresar</a></div></form></section></main>';
    document.querySelector('#recovery-form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget, email = form.elements.email.value.trim().toLowerCase();
      if (form.elements.password.value !== form.elements.confirm.value) { message('Las contraseñas no coinciden.'); return; }
      const account = users.find(item => item.email === email);
      if (!account) { message('No encontramos una cuenta con ese correo.'); return; }
      const previousPassword = account.password;
      account.password = form.elements.password.value;
      try { await write('users.json', users); view().innerHTML = '<main class="page-shell"><section class="panel"><h1>Contraseña actualizada</h1><p>Ya puedes ingresar con tu nueva contraseña.</p><a class="button" href="#login">Ingresar</a></section></main>'; }
      catch (error) { account.password = previousPassword; message(`No se pudo actualizar: ${error.message}`); }
    });
  }
  function renderEditor(editId) {
    if (!user) { location.hash = '#login'; render(); return; }
    const post = editId ? posts.find(item => item.id === editId) : null;
    if (editId && (!post || post.authorId !== user.id)) { view().innerHTML = '<main class="page-shell"><section class="panel"><p>Solo puedes editar tus propias publicaciones.</p><a href="#home">Volver</a></section></main>'; return; }
    const opts = categories.map(cat => `<option value="${escapeHtml(cat.id)}" ${post?.categoryId === cat.id ? 'selected' : ''}>${escapeHtml(cat.name)}</option>`).join('');
    view().innerHTML = `<main class="page-shell"><section class="panel form-panel"><h1>${post ? 'Editar publicación' : 'Crear un nuevo tema'}</h1><p id="form-message" role="status"></p><form id="post-form"><div><label for="title">Título del tema</label><input id="title" name="title" required minlength="4" maxlength="120" value="${escapeHtml(post?.title || '')}"></div><div><label for="category">Categoría</label><select id="category" name="categoryId" required><option value="">Selecciona una categoría</option>${opts}</select></div><div><label for="content">Contenido</label><textarea id="content" name="content" maxlength="10000" required>${escapeHtml(post?.content || '')}</textarea></div><div class="form-actions"><button type="submit">${post ? 'Guardar cambios' : 'Publicar tema'}</button><a href="#home">Cancelar</a></div></form></section></main>`;
    document.querySelector('#post-form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget, title = form.elements.title.value.trim(), content = form.elements.content.value.trim(), category = categories.find(cat => cat.id === form.elements.categoryId.value);
      if (Array.from(title).length < 4 || !content || !category) { message('Completa un título, contenido y una categoría.'); return; }
      if (post) Object.assign(post, { title, content, categoryId: category.id, category: category.name, updatedAt: new Date().toISOString() });
      else posts.push({ id: randomId(), title, content, authorId: user.id, author: user.username, categoryId: category.id, category: category.name, createdAt: new Date().toISOString(), updatedAt: null, comments: [] });
      try { await write('posts.json', posts); const saved = post || posts[posts.length - 1]; location.hash = `#post/${encodeURIComponent(saved.id)}`; render(); }
      catch (error) { message(`No se pudo guardar: ${error.message}`); }
    });
  }
  function renderCategoryEditor() {
    if (!user) { location.hash = '#login'; render(); return; }
    view().innerHTML = '<main class="page-shell"><section class="panel form-panel"><h1>Crear una categoría</h1><p id="form-message" role="status"></p><form id="category-form"><div><label for="category-name">Nombre</label><input id="category-name" required maxlength="40"></div><div><label for="category-description">Descripción</label><textarea id="category-description" required maxlength="240"></textarea></div><div class="form-actions"><button type="submit">Guardar categoría</button><a href="#home">Cancelar</a></div></form></section></main>';
    document.querySelector('#category-form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget, name = form.querySelector('#category-name').value.trim(), description = form.querySelector('#category-description').value.trim();
      if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) { message('Ya existe una categoría con ese nombre.'); return; }
      const id = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!id || categories.some(cat => cat.id === id)) { message('Usa otro nombre para evitar una categoría duplicada.'); return; }
      categories.push({ id, name, description });
      try { await write('categories.json', categories); location.hash = `#category/${encodeURIComponent(id)}`; render(); }
      catch (error) { message(`No se pudo guardar: ${error.message}`); }
    });
  }
  function render() {
    updateNav();
    if (!storageReady) return;
    const [page, id] = route();
    if (page === 'home') renderHome();
    else if (page === 'category') renderCategory(decodeURIComponent(id || ''));
    else if (page === 'post') renderPost(decodeURIComponent(id || ''));
    else if (page === 'profile') renderProfile(decodeURIComponent(id || ''));
    else if (page === 'register') renderAuth(true);
    else if (page === 'login') renderAuth(false);
    else if (page === 'new') renderEditor(null);
    else if (page === 'edit') renderEditor(decodeURIComponent(id || ''));
    else if (page === 'edit-profile') renderEditProfile();
    else if (page === 'recover') renderRecovery();
    else if (page === 'new-category') renderCategoryEditor();
    else { location.hash = '#home'; renderHome(); }
  }
  document.addEventListener('DOMContentLoaded', () => {
    updateNav(); gate('Selecciona la carpeta del proyecto o data/.');
    window.addEventListener('hashchange', render);
    view().innerHTML = '<main class="page-shell"><section class="panel"><p>Conecta los JSON para abrir el foro.</p></section></main>';
  });
})();
