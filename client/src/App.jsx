import React, { useEffect, useId, useMemo, useState } from 'react';
import { api, readImage } from './api.js';

const iconPaths = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
  explore: <><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.6 5-5 2.6 2.6-5 5-2.6Z"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  heart: <path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.7 4.7 0 0 1 8.8-2.4 4.7 4.7 0 0 1 8.8 2.4Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  grid: <><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></>,
  comment: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.3-.6L4 20l1.2-3.8A7.2 7.2 0 0 1 4 12c0-4.4 3.6-8 8-8s8 3.1 8 7.5Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  send: <><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  camera: <><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></>,
  bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></>,
};

function Icon({ name, size = 23, filled = false }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name] || iconPaths.grid}
    </svg>
  );
}

function BrandMark() {
  const uid = useId().replace(/:/g, '');
  const cool = 'brand-cool-' + uid;
  const warm = 'brand-warm-' + uid;
  return (
    <span className="brand-glyph" aria-hidden="true">
      <svg className="brand-logo" viewBox="0 0 40 40" fill="none">
        <defs>
          <linearGradient id={cool} x1="30" y1="3" x2="10" y2="30" gradientUnits="userSpaceOnUse">
            <stop stopColor="#a9f2f7" />
            <stop offset="1" stopColor="#38b4c2" />
          </linearGradient>
          <linearGradient id={warm} x1="8" y1="12" x2="36" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fae4bd" />
            <stop offset="1" stopColor="#dea24f" />
          </linearGradient>
        </defs>
        <g transform="translate(40 0) scale(-1 1)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.6 5.4h6a4.8 4.8 0 0 1 4.8 4.8v3.4a4.8 4.8 0 0 1-4.8 4.8h-2.4l-4.7 3.4v-4a4.8 4.8 0 0 1-3.7-4.7v-2.9a4.8 4.8 0 0 1 4.8-4.8Z" stroke={'url(#' + cool + ')'} strokeWidth="2.3" />
          <path d="M9.2 12.4h7.4a5.8 5.8 0 0 1 5.8 5.8v4.3a5.8 5.8 0 0 1-5.8 5.8h-2.9l-5.4 4v-4a5.8 5.8 0 0 1-4.9-5.8v-4.3a5.8 5.8 0 0 1 5.8-5.8Z" stroke={'url(#' + warm + ')'} strokeWidth="2.4" />
        </g>
      </svg>
    </span>
  );
}

function BrandWordmark({ className = '' }) {
  return (
    <a className={'wordmark ' + className} href="#" aria-label="Samworg bosh sahifasi">
      <BrandMark />
      <span className="wordmark-type">samworg</span>
      <span className="wordmark-dot">.</span>
    </a>
  );
}

function initials(person) {
  return [person?.firstName, person?.lastName]
    .filter(Boolean)
    .map((part) => part.trim().charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'G';
}

function Avatar({ person, size = 'medium', ring = false }) {
  const avatar = person?.avatar;
  const safeAvatar = typeof avatar === 'string' && (/^https?:\/\//i.test(avatar) || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(avatar));
  return (
    <span className={'avatar avatar-' + size + (ring ? ' avatar-ring' : '')}>
      {safeAvatar
        ? <img src={avatar} alt="" onError={(event) => event.currentTarget.remove()} />
        : <span>{initials(person)}</span>}
    </span>
  );
}

function displayName(person) {
  return [person?.firstName, person?.lastName].filter(Boolean).join(' ') || 'Samworg a’zosi';
}

function ago(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return 'hozir';
  if (minutes < 60) return minutes + ' daqiqa oldin';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + ' soat oldin';
  return Math.floor(hours / 24) + ' kun oldin';
}

function AuthScreen({ onLogin, onSignup, message, busy }) {
  const [mode, setMode] = useState('login');
  const [signupMessage, setSignupMessage] = useState('');

  async function submitSignup(event) {
    event.preventDefault();
    setSignupMessage('');
    const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    const result = await onSignup(form);
    if (result?.message) {
      setSignupMessage(result.message);
      setMode('login');
      document.getElementById('login-email').value = form.email;
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <BrandWordmark className="wordmark-light" />
        <div className="auth-brand-copy">
          <span className="eyebrow">LAHZALARINGIZ UCHUN JOY</span>
          <h1>Yaqinlaringiz bilan<br />birga bo‘ling.</h1>
          <p>Suratlar, storylar va kundalik lahzalarni ulashing. Do‘stlaringiz bilan aloqada qoling.</p>
        </div>
        <div className="auth-photo-stack" aria-hidden="true">
          <div className="stack-photo stack-photo-one"></div>
          <div className="stack-photo stack-photo-two"></div>
          <div className="stack-photo stack-photo-three"></div>
          <span className="floating-heart">♥</span>
          <span className="floating-spark">✦</span>
        </div>
        <span className="auth-copyright">@ samworg — lahzalarni ulashing</span>
      </section>

      <section className="auth-form-panel">
        <div className="auth-box">
          <BrandWordmark className="wordmark-mobile" />
          <div className="auth-heading">
            <span className="eyebrow">{mode === 'login' ? 'QAYTA KO‘RISHGANIMIZDAN XURSANDMIZ' : 'HAMJAMIYATGA QO‘SHILING'}</span>
            <h2>{mode === 'login' ? 'Hisobingizga kiring' : 'Yangi hisob yarating'}</h2>
            <p>{mode === 'login' ? 'Do‘stlaringiz ulashgan yangiliklar sizni kutmoqda.' : 'Bir necha qadamda Samworg’ga qo‘shiling.'}</p>
          </div>
          <div className="auth-mode-switch">
            <button className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')} type="button">Kirish</button>
            <button className={mode === 'signup' ? 'selected' : ''} onClick={() => setMode('signup')} type="button">Ro‘yxatdan o‘tish</button>
          </div>
          {mode === 'login' ? (
            <form className="auth-form" onSubmit={(event) => {
              event.preventDefault();
              onLogin(Object.fromEntries(new FormData(event.currentTarget).entries()));
            }}>
              <label>Email<input id="login-email" name="email" type="email" autoComplete="email" placeholder="siz@example.com" required /></label>
              <label>Parol<input name="password" type="password" autoComplete="current-password" placeholder="Parolingiz" required /></label>
              <button className="primary-button full-button" disabled={busy}>{busy ? 'Kirilmoqda…' : 'Kirish'} <Icon name="arrow" size={18} /></button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={submitSignup}>
              <div className="input-pair">
                <label>Ism<input name="firstName" autoComplete="given-name" placeholder="Ism" minLength="3" maxLength="20" required /></label>
                <label>Familiya<input name="lastName" autoComplete="family-name" placeholder="Familiya" minLength="3" maxLength="20" required /></label>
              </div>
              <label>Email<input name="email" type="email" autoComplete="email" placeholder="siz@example.com" required /></label>
              <div className="input-pair">
                <label>Telefon<input name="phoneNumber" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" required /></label>
                <label>Jins<select name="gender" required defaultValue=""><option value="" disabled>Tanlang</option><option value="male">Erkak</option><option value="female">Ayol</option></select></label>
              </div>
              <label>Parol<input name="password" type="password" autoComplete="new-password" minLength="8" placeholder="Kamida 8 ta belgi" required /></label>
              <p className="form-hint">Katta-kichik harf, raqam va belgi qatnashgan parol tanlang.</p>
              <button className="primary-button full-button" disabled={busy}>{busy ? 'Hisob yaratilmoqda…' : 'Hisob yaratish'} <Icon name="arrow" size={18} /></button>
            </form>
          )}
          {(message || signupMessage) && <p className={'auth-message' + (signupMessage ? ' success' : '')}>{signupMessage || message}</p>}
          <p className="auth-terms">Davom etish orqali hamjamiyat qoidalariga rozilik bildirasiz.</p>
        </div>
      </section>
    </main>
  );
}

function Overlay({ children, onClose, className = '' }) {
  return (
    <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={'overlay-card ' + className} role="dialog" aria-modal="true">
        <button className="overlay-close" onClick={onClose} aria-label="Yopish"><Icon name="close" size={22} /></button>
        {children}
      </section>
    </div>
  );
}

function StoryTray({ person, stories, groups, onNew, onOpen }) {
  return (
    <section className="story-tray" aria-label="Storylar">
      <button className="story-item own-story" onClick={onNew}>
        <span className="story-avatar-wrap"><Avatar person={person} size="story" /><span className="story-add">+</span></span>
        <span className="story-label">Story qo‘shish</span>
      </button>
      {groups.map((group) => (
        <button className="story-item" key={group.user._id} onClick={() => onOpen(group)}>
          <span className="story-avatar-wrap"><Avatar person={group.user} size="story" ring={!group.seen} /></span>
          <span className="story-label">{group.user._id === person?._id ? 'Storyim' : group.user.firstName}</span>
        </button>
      ))}
      {!groups.length && <span className="story-empty-hint">Do‘stlaringiz story ulashganda shu yerda ko‘rinadi.</span>}
    </section>
  );
}

function PostCard({ post, currentUser, onLike, onComment, onDelete }) {
  const [comment, setComment] = useState('');
  const author = post.userId || {};
  const liked = (post.likes || []).some((id) => String(id?._id || id) === String(currentUser?._id));
  const comments = post.comments || [];

  async function submitComment(event) {
    event.preventDefault();
    const text = comment.trim();
    if (!text) return;
    await onComment(post._id, text);
    setComment('');
  }

  return (
    <article className="post-card">
      <header className="post-header">
        <div className="post-author">
          <Avatar person={author} size="small" ring />
          <div><strong>{displayName(author)}</strong><span>{ago(post.createdAt)}</span></div>
        </div>
        {String(author._id) === String(currentUser?._id) && <button className="bare-icon post-menu" onClick={() => onDelete(post._id)} aria-label="Postni o‘chirish"><Icon name="more" /></button>}
      </header>
      <div className="post-image-wrap"><img className="post-image" src={post.imageUrl} alt={post.caption || 'Ulashilgan surat'} loading="lazy" /></div>
      <div className="post-content">
        <div className="post-actions">
          <div className="post-action-group">
            <button className={'bare-icon like-button' + (liked ? ' is-liked' : '')} onClick={() => onLike(post._id)} aria-label={liked ? 'Yoqtirishni bekor qilish' : 'Yoqtirish'}><Icon name="heart" filled={liked} /></button>
            <button className="bare-icon" onClick={() => document.getElementById('comment-' + post._id)?.focus()} aria-label="Izoh yozish"><Icon name="comment" /></button>
            <button className="bare-icon" aria-label="Ulashish"><Icon name="send" /></button>
          </div>
          <button className="bare-icon bookmark-button" aria-label="Saqlash"><Icon name="bookmark" /></button>
        </div>
        <strong className="like-count">{(post.likes || []).length.toLocaleString('uz-UZ')} ta yoqtirish</strong>
        {post.caption && <p className="post-caption"><strong>{author.firstName || 'A’zo'}</strong> {post.caption}</p>}
        {comments.length > 0 && <div className="comment-list">
          {comments.slice(-2).map((item) => <p key={item._id}><strong>{item.userId?.firstName || 'A’zo'}</strong> {item.text}</p>)}
        </div>}
        {comments.length > 2 && <button className="view-comments" onClick={() => document.getElementById('comment-' + post._id)?.focus()}>Barcha {comments.length} ta izohni ko‘rish</button>}
        <form className="comment-form" onSubmit={submitComment}>
          <input id={'comment-' + post._id} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Izoh qoldiring..." maxLength="500" />
          <button disabled={!comment.trim()}>Ulashish</button>
        </form>
      </div>
    </article>
  );
}

function UserLine({ person, action, subtitle }) {
  return (
    <div className="user-line">
      <Avatar person={person} size="small" />
      <div className="user-line-copy"><strong>{displayName(person)}</strong><span>{subtitle || 'Samworg a’zosi'}</span></div>
      {action}
    </div>
  );
}

function EmptyState({ icon = 'camera', title, description, action }) {
  return (
    <div className="empty-feed">
      <span className="empty-feed-icon"><Icon name={icon} size={26} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [explorePosts, setExplorePosts] = useState([]);
  const [profilePosts, setProfilePosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [stories, setStories] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [connections, setConnections] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [requestTab, setRequestTab] = useState('received');
  const [page, setPage] = useState('home');
  const [query, setQuery] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [postOpen, setPostOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [viewer, setViewer] = useState(null);
  const [photo, setPhoto] = useState('');
  const [caption, setCaption] = useState('');
  const [storyCaption, setStoryCaption] = useState('');
  const [profileForm, setProfileForm] = useState({});
  const [uploadBusy, setUploadBusy] = useState(false);

  const pendingIds = useMemo(() => new Set(sent.map((item) => String(item.user?._id))), [sent]);
  const incomingIds = useMemo(() => new Set(received.map((item) => String(item.user?._id))), [received]);
  const connectedIds = useMemo(() => new Set(connections.map((item) => String(item.user?._id))), [connections]);
  const storyGroups = useMemo(() => {
    const grouped = new Map();
    stories.forEach((story) => {
      const storyUser = story.userId;
      if (!storyUser?._id) return;
      const key = String(storyUser._id);
      if (!grouped.has(key)) grouped.set(key, { user: storyUser, stories: [] });
      grouped.get(key).stories.push(story);
    });
    return Array.from(grouped.values());
  }, [stories]);

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 3000);
  }

  async function refreshSocial() {
    const [feedResult, storyResult, userResult, requestResult, sentResult, connectionResult, acceptedResult, rejectedResult] = await Promise.all([
      api('/posts/feed'),
      api('/stories'),
      api('/users'),
      api('/connection/requests/received'),
      api('/connection/requests/sent'),
      api('/connection/connections'),
      api('/connection/accepted'),
      api('/connection/rejected'),
    ]);
    setPosts(feedResult.posts || []);
    setStories(storyResult.stories || []);
    setUsers(userResult.users || []);
    setReceived(requestResult.requests || []);
    setSent(sentResult.requests || []);
    setConnections(connectionResult.users || []);
    setAccepted(acceptedResult.users || []);
    setRejected(rejectedResult.users || []);
  }

  async function startSession(profile) {
    setUser(profile);
    setPage('home');
    try {
      await refreshSocial();
    } catch (error) {
      notify(error.message);
    }
  }

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const result = await api('/profile');
        if (active) await startSession(result.user);
      } catch (_error) {
        // Tizimga kirilmagan foydalanuvchi kirish oynasida qoladi.
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  async function login(form) {
    setBusy(true);
    setAuthMessage('');
    try {
      const result = await api('/auth/login', { method: 'POST', body: form });
      await startSession(result.user);
    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function signup(form) {
    setBusy(true);
    setAuthMessage('');
    try {
      const result = await api('/auth/signup', { method: 'POST', body: form });
      return result;
    } catch (error) {
      setAuthMessage(error.message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } catch (_error) { /* Mahalliy ko‘rinishni baribir tozalaymiz. */ }
    setUser(null);
    setPosts([]);
    setStories([]);
    setReceived([]);
    setSent([]);
    setConnections([]);
    setAccepted([]);
    setRejected([]);
    setRequestTab('received');
    setPage('home');
  }

  async function follow(person) {
    try {
      const result = await api('/connection/request/followRequest/' + encodeURIComponent(person._id), { method: 'POST' });
      await refreshSocial();
      notify(result.message);
    } catch (error) { notify(error.message); }
  }

  async function decideRequest(request, status) {
    try {
      const result = await api('/connection/requests/' + encodeURIComponent(request.id) + '/' + status, { method: 'POST' });
      await refreshSocial();
      notify(result.message);
    } catch (error) { notify(error.message); }
  }

  async function cancelRequest(request) {
    try {
      const result = await api('/connection/requests/' + encodeURIComponent(request.id), { method: 'DELETE' });
      await refreshSocial();
      notify(result.message);
    } catch (error) { notify(error.message); }
  }

  async function unfollow(personId) {
    if (!window.confirm('Aloqani uzmoqchimisiz?')) return;
    try {
      const result = await api('/connection/connections/' + encodeURIComponent(personId), { method: 'DELETE' });
      await refreshSocial();
      notify(result.message);
    } catch (error) { notify(error.message); }
  }

  async function likePost(postId) {
    try {
      const result = await api('/posts/' + encodeURIComponent(postId) + '/like', { method: 'POST' });
      const update = (items) => items.map((post) => post._id === postId
        ? { ...post, likes: result.liked
          ? [...(post.likes || []), user._id]
          : (post.likes || []).filter((id) => String(id?._id || id) !== String(user._id)) }
        : post);
      setPosts(update);
      setExplorePosts(update);
      setProfilePosts(update);
    } catch (error) { notify(error.message); }
  }

  async function addComment(postId, text) {
    try {
      const result = await api('/posts/' + encodeURIComponent(postId) + '/comments', { method: 'POST', body: { text } });
      const update = (items) => items.map((post) => post._id === postId ? { ...post, comments: result.comments } : post);
      setPosts(update);
      setExplorePosts(update);
      setProfilePosts(update);
    } catch (error) { notify(error.message); }
  }

  async function deletePost(postId) {
    if (!window.confirm('Ushbu postni o‘chirmoqchimisiz?')) return;
    try {
      await api('/posts/' + encodeURIComponent(postId), { method: 'DELETE' });
      const remove = (items) => items.filter((post) => post._id !== postId);
      setPosts(remove);
      setExplorePosts(remove);
      setProfilePosts(remove);
      notify('Post o‘chirildi.');
    } catch (error) { notify(error.message); }
  }

  async function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try { setPhoto(await readImage(file)); }
    catch (error) { notify(error.message); event.target.value = ''; }
  }

  async function createPost(event) {
    event.preventDefault();
    if (!photo) { notify('Post uchun rasm tanlang.'); return; }
    setUploadBusy(true);
    try {
      const result = await api('/posts', { method: 'POST', body: { imageUrl: photo, caption } });
      setPosts((current) => [result.post, ...current]);
      setProfilePosts((current) => [result.post, ...current]);
      setPostOpen(false);
      setPhoto('');
      setCaption('');
      notify(result.message);
    } catch (error) { notify(error.message); }
    finally { setUploadBusy(false); }
  }

  async function createStory(event) {
    event.preventDefault();
    if (!photo) { notify('Story uchun rasm tanlang.'); return; }
    setUploadBusy(true);
    try {
      const result = await api('/stories', { method: 'POST', body: { imageUrl: photo, caption: storyCaption } });
      setStories((current) => [...current, result.story]);
      setStoryOpen(false);
      setPhoto('');
      setStoryCaption('');
      notify(result.message);
    } catch (error) { notify(error.message); }
    finally { setUploadBusy(false); }
  }

  function openProfileEditor() {
    setProfileForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      about: user.about || '',
      skills: Array.isArray(user.skills) ? user.skills.join(', ') : '',
      age: user.age || '',
      phoneNumber: user.phoneNumber || '',
      avatar: user.avatar || '',
    });
    setProfileOpen(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    const payload = {
      ...profileForm,
      skills: profileForm.skills.split(',').map((item) => item.trim()).filter(Boolean),
    };
    if (payload.age) payload.age = Number(payload.age);
    else delete payload.age;
    try {
      const result = await api('/profile/update', { method: 'PATCH', body: payload });
      setUser(result.user);
      setProfileOpen(false);
      notify(result.message);
    } catch (error) { notify(error.message); }
  }

  async function openExplore() {
    setPage('explore');
    try {
      const result = await api('/posts/explore');
      setExplorePosts(result.posts || []);
    } catch (error) { notify(error.message); }
  }

  async function openProfile() {
    setPage('profile');
    try {
      const result = await api('/posts/user/' + encodeURIComponent(user._id));
      setProfilePosts(result.posts || []);
    } catch (error) { notify(error.message); }
  }

  function openStory(group) {
    setViewer({ stories: group.stories, index: 0 });
  }

  async function copyInviteLink() {
    const link = window.location.origin;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        const area = document.createElement('textarea');
        area.value = link;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      notify('Taklif havolasi nusxalandi.');
    } catch (_error) {
      notify('Havolani nusxalab bo‘lmadi. Manzilni qo‘lda ko‘chiring: ' + link);
    }
  }

  function shareTelegram() {
    const link = window.location.origin;
    const text = displayName(user) + ' sizni Samworg’ga taklif qiladi. Havola: ';
    window.open(
      'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text),
      '_blank',
      'noopener',
    );
  }

  const matchingUsers = users.filter((person) => displayName(person).toLowerCase().includes(query.toLowerCase()));
  const suggestions = users.filter((person) => !pendingIds.has(String(person._id)) && !incomingIds.has(String(person._id)) && !connectedIds.has(String(person._id)));

  if (loading) return <div className="app-loading"><BrandMark /><span>Samworg ochilmoqda...</span></div>;
  if (!user) return <AuthScreen onLogin={login} onSignup={signup} message={authMessage} busy={busy} />;

  const nav = [
    { id: 'home', label: 'Bosh sahifa', icon: 'home' },
    { id: 'search', label: 'Qidiruv', icon: 'search' },
    { id: 'explore', label: 'Kashf etish', icon: 'explore' },
    { id: 'requests', label: 'So‘rovlar', icon: 'heart', count: received.length },
    { id: 'create', label: 'Yangi post', icon: 'plus' },
    { id: 'profile', label: 'Profil', icon: 'user' },
  ];

  function navigate(item) {
    if (item === 'create') { setPhoto(''); setPostOpen(true); return; }
    if (item === 'explore') { openExplore(); return; }
    if (item === 'profile') { openProfile(); return; }
    setPage(item);
    if (item === 'search') setQuery('');
  }

  return (
    <div className="social-app">
      <aside className="left-sidebar">
        <BrandWordmark className="app-wordmark" />
        <nav className="main-nav" aria-label="Asosiy menyu">
          {nav.map((item) => <button key={item.id} className={'nav-link' + ((page === item.id || (item.id === 'profile' && page === 'profile')) ? ' active' : '')} onClick={() => navigate(item.id)}>
            <Icon name={item.icon} filled={item.id === 'requests' && received.length > 0} /><span>{item.label}</span>{item.count > 0 && <b className="nav-badge">{item.count}</b>}
          </button>)}
        </nav>
        <button className="account-switch" onClick={logout}><Avatar person={user} size="small" /><span>{displayName(user)}<small>Chiqish</small></span><Icon name="logout" size={18} /></button>
        <div className="sidebar-foot">Lahzalarni ulashing <span>© 2026 Samworg</span></div>
      </aside>

      <main className="main-column">
        <header className="mobile-header"><BrandWordmark /><span className="mobile-header-actions"><button className="bare-icon" onClick={copyInviteLink} aria-label="Do‘stni taklif qilish" title="Do‘stni taklif qilish"><Icon name="send" /></button><button className="bare-icon" onClick={() => navigate('requests')} aria-label="So‘rovlar"><Icon name="heart" />{received.length > 0 && <i className="notification-dot" />}</button></span></header>

        {page === 'home' && <>
          <StoryTray person={user} stories={stories} groups={storyGroups} onNew={() => { setPhoto(''); setStoryOpen(true); }} onOpen={openStory} />
          <div className="feed-heading-row"><span>Yangiliklar lentasi</span><button onClick={refreshSocial} title="Yangilash">Yangilash</button></div>
          {posts.length ? <div className="post-list">{posts.map((post) => <PostCard key={post._id} post={post} currentUser={user} onLike={likePost} onComment={addComment} onDelete={deletePost} />)}</div> : <EmptyState title="Lentangiz endi boshlanmoqda" description="Birinchi postingizni ulashing yoki do‘stlaringizni topib, ularning yangiliklarini kuzating." action={<button className="text-action" onClick={() => setPostOpen(true)}>Birinchi postni ulashish</button>} />}
        </>}

        {page === 'requests' && <section className="page-section"><PageTitle eyebrow="ALOQALAR" title="Kuzatish so‘rovlari" subtitle="Kelgan, yuborilgan, qabul qilingan va rad etilgan so‘rovlar." />
          <div className="request-tabs">
            <button className={requestTab === 'received' ? 'selected' : ''} onClick={() => setRequestTab('received')} type="button">Kelgan <b>{received.length}</b></button>
            <button className={requestTab === 'sent' ? 'selected' : ''} onClick={() => setRequestTab('sent')} type="button">Yuborilgan <b>{sent.length}</b></button>
            <button className={requestTab === 'accepted' ? 'selected' : ''} onClick={() => setRequestTab('accepted')} type="button">Qabul qilingan <b>{accepted.length}</b></button>
            <button className={requestTab === 'rejected' ? 'selected' : ''} onClick={() => setRequestTab('rejected')} type="button">Rad etilgan <b>{rejected.length}</b></button>
          </div>
          {requestTab === 'received' && (received.length ? <div className="request-list">{received.map((request) => <UserLine key={request.id} person={request.user} subtitle="Sizni kuzatmoqchi" action={<span className="request-actions"><button className="primary-button compact" onClick={() => decideRequest(request, 'accepted')}>Qabul</button><button className="secondary-button compact" onClick={() => decideRequest(request, 'rejected')}>Rad etish</button></span>} />)}</div> : <EmptyState icon="heart" title="Yangi so‘rov yo‘q" description="Sizga kelgan kuzatish so‘rovlari shu yerda ko‘rinadi." />)}
          {requestTab === 'sent' && (sent.length ? <div className="request-list">{sent.map((request) => <UserLine key={request.id} person={request.user} subtitle="So‘rov yuborildi" action={<button className="secondary-button compact" onClick={() => cancelRequest(request)}>Bekor qilish</button>} />)}</div> : <EmptyState icon="send" title="Yuborilgan so‘rov yo‘q" description="Siz yuborgan kuzatish so‘rovlari shu yerda ko‘rinadi." />)}
          {requestTab === 'accepted' && (accepted.length ? <div className="request-list">{accepted.map((request) => <UserLine key={request.id} person={request.user} subtitle="Siz qabul qilgansiz" action={<span className="request-actions"><span className="connected-label">Ulangan</span><button className="secondary-button compact" onClick={() => unfollow(request.user._id)}>Uzish</button></span>} />)}</div> : <EmptyState icon="check" title="Qabul qilingan so‘rov yo‘q" description="Qabul qilgan kuzatish so‘rovlaringiz shu yerda ko‘rinadi." />)}
          {requestTab === 'rejected' && (rejected.length ? <div className="request-list">{rejected.map((request) => <UserLine key={request.id} person={request.user} subtitle="Siz rad etgansiz" action={<button className="primary-button compact" onClick={() => follow(request.user)}>Qayta kuzatish</button>} />)}</div> : <EmptyState icon="close" title="Rad etilgan so‘rov yo‘q" description="Rad etgan kuzatish so‘rovlaringiz shu yerda ko‘rinadi." />)}
        </section>}

        {page === 'explore' && <section className="page-section"><PageTitle eyebrow="SAMWORGNI KASHF ETING" title="Siz uchun" subtitle="A’zolar ulashgan yangi suratlar." />
          {explorePosts.length ? <div className="explore-grid">{explorePosts.map((post) => <button className="explore-tile" key={post._id} onClick={() => setViewer({ post })}><img src={post.imageUrl} alt={post.caption || 'Ulashilgan surat'} loading="lazy" /><span><Icon name="heart" size={17} /> {(post.likes || []).length} <Icon name="comment" size={17} /> {(post.comments || []).length}</span></button>)}</div> : <EmptyState icon="explore" title="Kashf etish lentasi bo‘sh" description="Boshqa a’zolar post ulashganda shu yerda ko‘rasiz." />}
        </section>}

        {page === 'search' && <section className="page-section"><PageTitle eyebrow="YANGI INSONLAR" title="Qidiruv" subtitle="Ism bo‘yicha Samworg a’zolarini toping." />
          <div className="search-field"><Icon name="search" size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ism yoki familiyani yozing" autoFocus /></div>
          <div className="request-list">{matchingUsers.map((person) => {
            const incomingRequest = received.find((request) => String(request.user?._id) === String(person._id));
            const action = connectedIds.has(String(person._id))
              ? <span className="connected-label">Ulangan</span>
              : incomingRequest
                ? <span className="request-actions"><button className="primary-button compact" onClick={() => decideRequest(incomingRequest, 'accepted')}>Qabul</button><button className="secondary-button compact" onClick={() => decideRequest(incomingRequest, 'rejected')}>Rad etish</button></span>
                : pendingIds.has(String(person._id))
                  ? <span className="connected-label">Kutilmoqda</span>
                  : <button className="text-action" onClick={() => follow(person)}>Kuzatish</button>;
            return <UserLine key={person._id} person={person} subtitle={person.about || 'Samworg a’zosi'} action={action} />;
          })}</div>
          {!matchingUsers.length && <EmptyState icon="search" title="A’zo topilmadi" description="Boshqa ism bilan qidirib ko‘ring." />}
        </section>}

        {page === 'profile' && <section className="page-section profile-page"><div className="profile-header"><Avatar person={user} size="profile" /><div className="profile-info"><div className="profile-topline"><h1>{user.firstName}{user.lastName ? ' ' + user.lastName : ''}</h1><button className="secondary-button" onClick={openProfileEditor}>Profilni tahrirlash</button></div><div className="profile-stats"><span><b>{profilePosts.length}</b> post</span><span><b>{connections.length}</b> aloqa</span><span><b>{sent.length}</b> so‘rov</span></div><p>{user.about || 'O‘zingiz haqingizda qisqacha yozing.'}</p>{Array.isArray(user.skills) && <div className="profile-skills">{user.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}</div></div>
          <div className="profile-tabs"><span className="selected"><Icon name="grid" size={15} /> POSTLAR</span></div>
          {profilePosts.length ? <div className="profile-grid">{profilePosts.map((post) => <button className="profile-tile" key={post._id} onClick={() => setViewer({ post })}><img src={post.imageUrl} alt={post.caption || 'Post'} loading="lazy" /><span><Icon name="heart" size={18} /> {post.likes?.length || 0}</span></button>)}</div> : <EmptyState icon="grid" title="Hali post yo‘q" description="Ulashgan suratlaringiz shu yerda paydo bo‘ladi." action={<button className="text-action" onClick={() => setPostOpen(true)}>Post ulashish</button>} />}
        </section>}
      </main>

      <aside className="right-column">
        <div className="current-user-card"><Avatar person={user} size="small" /><div><strong>{displayName(user)}</strong><span>@{user.firstName?.toLowerCase() || 'samworg'}</span></div><button className="text-action" onClick={openProfile}>Profil</button></div>
        <div className="invite-card"><strong>Do‘stlarni taklif qiling</strong><p>Havolani yuboring. Do‘stingiz ro‘yxatdan o‘tib sizni kuzatadi.</p><div className="invite-actions"><button className="primary-button compact" onClick={copyInviteLink}>Havolani nusxalash</button><button className="secondary-button compact" onClick={shareTelegram}>Telegram</button></div></div>
        <div className="suggestions-header"><strong>Sizga tavsiya qilamiz</strong><button onClick={() => { setPage('search'); setQuery(''); }}>Barchasi</button></div>
        <div className="suggestions-list">{suggestions.slice(0, 6).map((person) => <UserLine key={person._id} person={person} subtitle="Siz uchun tavsiya" action={<button className="text-action" onClick={() => follow(person)}>Kuzatish</button>} />)}</div>
        {!suggestions.length && <p className="suggestion-note">Yangi a’zolar qo‘shilganda tavsiyalar chiqadi.</p>}
        <div className="right-foot">Haqida · Yordam · Maxfiylik<br />© 2026 SAMWORG</div>
      </aside>

      <nav className="mobile-nav" aria-label="Mobil menyu">{nav.filter((item) => ['home', 'search', 'explore', 'create', 'profile'].includes(item.id)).map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)} aria-label={item.label}><Icon name={item.icon} /></button>)}</nav>

      {postOpen && <Overlay onClose={() => { setPostOpen(false); setPhoto(''); }} className="composer-modal"><form onSubmit={createPost}><header className="modal-title"><h2>Yangi post</h2></header><div className="composer-body">{photo ? <div className="photo-preview"><img src={photo} alt="Tanlangan surat" /><button type="button" onClick={() => setPhoto('')}>Suratni almashtirish</button></div> : <label className="upload-drop"><Icon name="camera" size={42} /><strong>Surat tanlang</strong><span>JPG, PNG, GIF yoki WebP · 4 MB gacha</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={choosePhoto} /></label>}<textarea value={caption} onChange={(event) => setCaption(event.target.value)} maxLength="2200" placeholder="Nima bilan bo‘lishmoqchisiz?" /><div className="composer-footer"><span>{caption.length}/2200</span><button className="primary-button" disabled={!photo || uploadBusy}>{uploadBusy ? 'Ulashilmoqda…' : 'Ulashish'}</button></div></div></form></Overlay>}

      {storyOpen && <Overlay onClose={() => { setStoryOpen(false); setPhoto(''); }} className="composer-modal story-modal"><form onSubmit={createStory}><header className="modal-title"><h2>Yangi story</h2></header><div className="composer-body">{photo ? <div className="photo-preview story-preview"><img src={photo} alt="Tanlangan story" /><button type="button" onClick={() => setPhoto('')}>Suratni almashtirish</button></div> : <label className="upload-drop story-drop"><Icon name="camera" size={42} /><strong>Story uchun surat tanlang</strong><span>Story 24 soatdan keyin yo‘qoladi · 4 MB gacha</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={choosePhoto} /></label>}<input className="story-caption" value={storyCaption} onChange={(event) => setStoryCaption(event.target.value)} maxLength="300" placeholder="Qisqa izoh qo‘shing" /><div className="composer-footer"><span>24 soat ko‘rinadi</span><button className="primary-button" disabled={!photo || uploadBusy}>{uploadBusy ? 'Ulashilmoqda…' : 'Story ulashish'}</button></div></div></form></Overlay>}

      {profileOpen && <Overlay onClose={() => setProfileOpen(false)} className="profile-modal"><form onSubmit={saveProfile}><header className="modal-title"><h2>Profilni tahrirlash</h2></header><div className="profile-edit-fields"><div className="input-pair"><label>Ism<input value={profileForm.firstName || ''} onChange={(event) => setProfileForm({ ...profileForm, firstName: event.target.value })} minLength="3" maxLength="20" required /></label><label>Familiya<input value={profileForm.lastName || ''} onChange={(event) => setProfileForm({ ...profileForm, lastName: event.target.value })} minLength="3" maxLength="20" required /></label></div><label>Haqingizda<textarea value={profileForm.about || ''} onChange={(event) => setProfileForm({ ...profileForm, about: event.target.value })} maxLength="500" /></label><label>Qiziqishlar, vergul bilan ajrating<input value={profileForm.skills || ''} onChange={(event) => setProfileForm({ ...profileForm, skills: event.target.value })} placeholder="Sayohat, musiqa, kitoblar" /></label><label>Avatar havolasi<input value={profileForm.avatar || ''} onChange={(event) => setProfileForm({ ...profileForm, avatar: event.target.value })} placeholder="https://..." /></label><div className="input-pair"><label>Yosh<input type="number" min="13" max="120" value={profileForm.age || ''} onChange={(event) => setProfileForm({ ...profileForm, age: event.target.value })} /></label><label>Telefon<input type="tel" required value={profileForm.phoneNumber || ''} onChange={(event) => setProfileForm({ ...profileForm, phoneNumber: event.target.value })} /></label></div><button className="primary-button full-button">Saqlash</button></div></form></Overlay>}

      {viewer && (viewer.post ? <Overlay onClose={() => setViewer(null)} className="post-viewer"><div className="viewer-post"><img src={viewer.post.imageUrl} alt={viewer.post.caption || 'Post'} /><div><button className="bare-icon" onClick={() => setViewer(null)} aria-label="Yopish"><Icon name="close" /></button><p>{viewer.post.caption}</p><button className="primary-button" onClick={() => likePost(viewer.post._id)}>♥ {(viewer.post.likes || []).length} yoqtirish</button></div></div></Overlay> : <Overlay onClose={() => setViewer(null)} className="story-viewer"><div className="story-viewer-frame"><div className="story-progress"><span /></div><header><Avatar person={viewer.stories[viewer.index]?.userId} size="small" /><strong>{displayName(viewer.stories[viewer.index]?.userId)}</strong><time>{ago(viewer.stories[viewer.index]?.createdAt)}</time><button onClick={() => setViewer(null)} aria-label="Yopish"><Icon name="close" /></button></header><img src={viewer.stories[viewer.index]?.imageUrl} alt="Story" /><p>{viewer.stories[viewer.index]?.caption}</p><button className="story-next" onClick={() => setViewer((current) => current.index + 1 < current.stories.length ? { ...current, index: current.index + 1 } : null)} aria-label="Keyingi story"><Icon name="arrow" /></button></div></Overlay>)}

      {toast && <div className="toast-message">{toast}</div>}
    </div>
  );
}

function PageTitle({ eyebrow, title, subtitle }) {
  return <header className="page-title"><span>{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></header>;
}

export default App;
