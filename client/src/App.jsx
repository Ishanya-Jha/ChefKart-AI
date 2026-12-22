
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ChefHat, Home, BookOpen, CalendarDays, Sparkles, LogOut, Search,
  ShoppingCart, User, Settings, Bell, Sun, Moon, ChevronDown, ArrowRight,
  Heart, Clock, Star, Plus, Trash2, Check, Upload, Send, Utensils,
  Menu, X, Flame, Download, Edit3, RefreshCw, Bookmark, Leaf, Loader2
} from 'lucide-react';
import { api, AI } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const mealImages = {
  pasta: 'https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg',
  paneer: 'https://www.themealdb.com/images/media/meals/xxpqsy1511452222.jpg',
  biryani: 'https://thecomfypot.com/wp-content/uploads/2025/06/Restaurant_Style_Vegetable_Biryani_1.webp',
  cake: 'https://itsonly.recipes/images/recipeimages/rich-dark-chocolate-lava-cake.webp',
  salad: 'https://www.themealdb.com/images/media/meals/1543773506.jpg',
  soup: 'https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg'
};

const demoRecipes = [
  { title: 'Creamy Tomato Pasta', cuisine: 'Italian', time: 25, rating: '4.8', imageUrl: mealImages.pasta },
  { title: 'Paneer Butter Masala', cuisine: 'Indian', time: 30, rating: '4.9', imageUrl: mealImages.paneer },
  { title: 'Vegetable Biryani', cuisine: 'Indian', time: 40, rating: '4.7', imageUrl: mealImages.biryani },
  { title: 'Chocolate Lava Cake', cuisine: 'Dessert', time: 20, rating: '4.9', imageUrl: mealImages.cake }
];

const navGroups = [
  {
    title: 'MENU',
    links: [
      ['Home', '/', Home],
      ['My Recipes', '/recipes', BookOpen],
      ['AI Kitchen', '/ai', Sparkles],
      ['Meal Planner', '/planner', CalendarDays],
      ['Shopping List', '/shopping', ShoppingCart],
      ['Cookbook AI', '/cookbook', BookOpen]
    ]
  },
  {
    title: 'PERSONAL',
    links: [
      ['Profile', '/profile', User],
      ['Settings', '/settings', Settings]
    ]
  }
];

function PageHeading({ eyebrow, title, desc, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {action}
    </div>
  );
}

function PrimaryButton({ children, ...props }) {
  return <button className="primary-btn" {...props}>{children}</button>;
}

function EmptyState({ icon: Icon = ChefHat, title, desc, action }) {
  return (
    <div className="empty-state">
      <Icon size={34} />
      <h3>{title}</h3>
      <p>{desc}</p>
      {action}
    </div>
  );
}

function FoodImage({ src, title, className = '' }) {
  const [failed, setFailed] = useState(false);

  return src && !failed
    ? <img className={className} src={src} alt={title || 'Food'} onError={() => setFailed(true)} />
    : <div className={`food-placeholder ${className}`}>
        <Utensils size={30} />
        <span>{title || 'ChefKart recipe'}</span>
      </div>;
}

function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const { data } = await api.post('/auth/' + (mode === 'login' ? 'login' : 'register'), form);
      localStorage.setItem('chefkart_token', data.token);
      setUser(data.user);
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to continue. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-art">
        <div className="login-brand">
          <ChefHat size={44} />
          <b>ChefKart <i>AI</i></b>
        </div>
        <h1>Cook smart.<br />Live better.</h1>
        <p>Your little corner of delicious possibilities.</p>
        <div className="login-food">🍝 🥗 🍅</div>
      </div>

      <div className="login-panel">
        <span className="eyebrow">WELCOME TO YOUR KITCHEN</span>
        <h1>{mode === 'login' ? 'Welcome back!' : 'Create your account'}</h1>
        <p>Sign in and let's make something delicious.</p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          )}

          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />

          <input
            required
            minLength="8"
            type="password"
            placeholder="Password (minimum 8 characters)"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />

          {error && <div className="error">{error}</div>}

          <PrimaryButton disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            <ArrowRight size={17} />
          </PrimaryButton>
        </form>

        <p className="switch-auth">
          {mode === 'login' ? 'New to ChefKart?' : 'Already have an account?'}
          {' '}
          <button
            className="text-btn"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('chefkart_token');

    if (!token) {
      setChecking(false);
      return;
    }

    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem('chefkart_token'))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="loading-screen">
        <ChefHat size={42} />
        <span>Preparing your kitchen…</span>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {!user ? (
        <Login />
      ) : (
        <Routes>
          <Route element={<Layout />}>
            <Route path="/*" element={<RoutesContent />} />
          </Route>
        </Routes>
      )}
    </AuthContext.Provider>
  );
}

function Layout() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('chefkart_theme') || 'light');
  useEffect(() => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('chefkart_theme', theme);
}, [theme]);
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [notificationsLoading, setNotificationsLoading] = useState(false);
const loadNotifications = async () => {
  try {
    setNotificationsLoading(true);

    const { data } = await api.get('/notifications');

    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  } catch (error) {
    console.error('Failed to load notifications:', error);
  } finally {
    setNotificationsLoading(false);
  }

};
const markNotificationRead = async (id) => {
  const selected = notifications.find(item => item._id === id);

  if (!selected || selected.read) return;

  // Update UI immediately
  setNotifications(prev =>
    prev.map(item =>
      item._id === id ? { ...item, read: true } : item
    )
  );

  setUnreadCount(prev => Math.max(0, prev - 1));

  try {
    await api.patch(`/notifications/${id}/read`);
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    await loadNotifications();
  }
};

const markAllNotificationsRead = async () => {
  try {
    await api.patch('/notifications/read-all');

    setNotifications(prev =>
      prev.map(item => ({ ...item, read: true }))
    );

    setUnreadCount(0);
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error);
  }
};

useEffect(() => {
  loadNotifications();
}, []);

  const logout = () => {
    localStorage.removeItem('chefkart_token');
    setUser(null);
  };

  const runSearch = e => {
    if (e.key === 'Enter' && search.trim()) {
      navigate('/recipes?search=' + encodeURIComponent(search.trim()));
      setSearch('');
    }
  };

  useEffect(() => {
    const shortcut = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
    };

    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <Link to="/" className="brand">
          <span className="brand-icon"><ChefHat size={35} /></span>
          <b>ChefKart <i>AI</i></b>
          <small>Cook Smart. Live Better.</small>
        </Link>

        <button className="mobile-close" onClick={() => setMobileOpen(false)}>
          <X />
        </button>

        {navGroups.map(group => (
          <div className="nav-group" key={group.title}>
            <span className="nav-label">{group.title}</span>
            {group.links.map(([label, path, Icon]) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={`nav-link ${location.pathname === path ? 'active' : ''}`}
              >
                <Icon size={19} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}

        <div className="sidebar-note">
          <ChefHat size={28} />
          <p>Good food,<br />good mood! <span>♥</span></p>
          <div>🥬 🥕 🍅</div>
        </div>

        <div className="sidebar-user">
          <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'C'}</div>
          <div>
            <b>{user?.name}</b>
            <small>Home Chef</small>
          </div>
          <button title="Sign out" onClick={logout}><LogOut size={17} /></button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>

          <div className="global-search">
            <Search size={20} />
            <input
              id="global-search"
              placeholder="Search recipes, ingredients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={runSearch}
            />
            <kbd>Ctrl + K</kbd>
          </div>

          <div className="top-actions">
           
<div className="notification-wrap">
  <button
    className="icon-btn notification-btn"
    onClick={() => {
      const nextOpen = !notificationsOpen;
      setNotificationsOpen(nextOpen);
      if (nextOpen) loadNotifications();
    }}
    aria-label="Notifications"
  >
    <Bell size={21} />
    {unreadCount > 0 && (
      <span className="notification-dot">
        {unreadCount > 99 ? '99+' : unreadCount}
      </span>
    )}
  </button>

  {notificationsOpen && (
    <div className="notification-pop">
      <div className="notification-header">
        <b>Notifications</b>
        {unreadCount > 0 && (
          <button
            className="notification-mark-all"
            onClick={markAllNotificationsRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      {notificationsLoading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>You're all caught up.</p>
      ) : (
        <div className="notification-list">
          {notifications.map(item => (
            <button
              key={item._id}
              className={`notification-item ${item.read ? 'read' : 'unread'}`}
              onClick={() => {
                if (!item.read) markNotificationRead(item._id);
              }}
            >
              <span className="notification-indicator" />
              <span className="notification-content">
                <strong>{item.title}</strong>
                <span>{item.message}</span>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )}
</div>
            <button
  className="theme-toggle"
  onClick={() => setTheme(current => current === 'light' ? 'dark' : 'light')}
  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
>
  {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
  <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
</button>
          </div>
        </header>

        <div className="content-area"><RoutesContent /></div>
      </main>
    </div>
  );
}

function RoutesContent() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/recipes" element={<Recipes />} />
      <Route path="/planner" element={<Planner />} />
      <Route path="/shopping" element={<Shopping />} />
      <Route path="/ai" element={<KitchenAI />} />
      <Route path="/cookbook" element={<Cookbook />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function useLoad(path, key) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await api.get(path);
      setItems(data[key] || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [path]);

  return { items, setItems, loading, error, reload };
}

function Dashboard() {
  const { user } = useAuth();
  const recipes = useLoad('/recipes', 'recipes');
  const meals = useLoad('/meal-plans', 'meals');
  const lists = useLoad('/shopping-lists', 'lists');
  const [saved, setSaved] = useState([]);

  const today = new Date().toISOString().slice(0, 10);
  const firstList = lists.items[0];
  const checked = firstList?.items?.filter(i => i.checked).length || 0;
  const total = firstList?.items?.length || 0;

  return (
    <div className="dashboard-page">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow">YOUR PERSONAL KITCHEN</span>
          <h1>Welcome back,<br />{user?.name?.split(' ')[0] || 'Chef'}! <span>👋</span></h1>
          <p>Let's cook something amazing today.</p>
          <Link to="/ai" className="primary-btn">
            Generate Recipe <Sparkles size={17} /> <ArrowRight size={17} />
          </Link>
        </div>
        <div className="hero-dish"><FoodImage src={mealImages.pasta} title="Fresh pasta" /></div>
        <div className="hero-script">Cook<br />Create<br />Enjoy ♡</div>
      </section>

      <section className="stats-grid">
        <StatCard icon={ChefHat} number={recipes.items.length} label="Recipes Saved" />
        <StatCard icon={CalendarDays} number={meals.items.length} label="Meal Plans" />
        <StatCard icon={ShoppingCart} number={lists.items.length} label="Shopping Lists" />
        <StatCard icon={Star} number="AI" label="Your Kitchen Assistant" />
      </section>

      <div className="dashboard-columns">
        <div className="dashboard-main-col">
          <section className="surface popular-panel">
            <div className="section-title">
              <h2><Flame /> Popular Recipes</h2>
              <Link to="/recipes">View All <ArrowRight size={16} /></Link>
            </div>

            <div className="recipe-grid dashboard-recipe-grid">
              {demoRecipes.map((r, i) => (
                <article className="recipe-card" key={r.title}>
                  <div className="recipe-photo">
                    <FoodImage src={r.imageUrl} title={r.title} />
                    <button
                      className="heart-btn"
                      onClick={() => setSaved(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i])}
                    >
                      <Heart size={18} fill={saved.includes(i) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="recipe-card-body">
                    <h3>{r.title}</h3>
                    <div className="recipe-meta">
                      <span><Star size={14} fill="currentColor" /> {r.rating}</span>
                      <span><Clock size={14} /> {r.time} min</span>
                    </div>
                    <Link to="/ai" className="round-arrow"><ArrowRight size={17} /></Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="dashboard-lower">
            <section className="surface shopping-preview">
              <div className="section-title">
                <h2><ShoppingCart /> Shopping List</h2>
                <Link to="/shopping">View All <ArrowRight size={16} /></Link>
              </div>

              {firstList ? (
                <>
                  <p className="progress-label">Progress: {checked} / {total} items</p>
                  <div className="progress-track">
                    <span style={{ width: `${total ? checked / total * 100 : 0}%` }} />
                  </div>
                  {(firstList.items || []).slice(0, 6).map((item, i) => (
                    <div className="mini-shopping-item" key={i}>
                      <span className={item.checked ? 'mini-check checked' : 'mini-check'}>
                        {item.checked && <Check size={13} />}
                      </span>
                      {item.name} {item.quantity && `(${item.quantity})`}
                    </div>
                  ))}
                </>
              ) : (
                <EmptyState
                  icon={ShoppingCart}
                  title="Your list is empty"
                  desc="Add ingredients to get started."
                  action={<Link to="/shopping" className="text-btn">Create a list</Link>}
                />
              )}
            </section>

            <section className="surface cookbook-preview">
              <div className="section-title">
                <h2><BookOpen /> Cookbook RAG Chat <span className="beta-tag">BETA</span></h2>
              </div>
              <p>Ask anything about your cookbook!</p>
              <div className="chat-preview-bubble">Try asking: "How do I make paneer butter masala?"</div>
              <Link to="/cookbook" className="chat-link">Open Cookbook AI <ArrowRight size={16} /></Link>
            </section>
          </div>
        </div>

        <div className="dashboard-side-col">
          <section className="surface weekly-panel">
            <div className="section-title">
              <h2><CalendarDays /> Weekly Meal Planner</h2>
              <Link to="/planner">View Calendar <ArrowRight size={16} /></Link>
            </div>

            {meals.loading ? <p>Loading meals…</p> : meals.items.slice(0, 4).map(m => (
              <div className="weekly-meal" key={m._id}>
                <div className="weekly-date">
                  {new Date(m.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
                </div>
                <div className="weekly-thumb">🍲</div>
                <div className="weekly-meal-info">
                  <b>{m.recipe?.title || m.customTitle || 'Planned meal'}</b>
                  <small>{m.mealType}</small>
                </div>
                <span className="meal-status"><Check size={14} /></span>
              </div>
            ))}

            {!meals.loading && !meals.items.length && (
              <EmptyState
                icon={CalendarDays}
                title="No meals planned"
                desc="Plan your meals for the week."
                action={<Link to="/planner" className="text-btn">Plan meals</Link>}
              />
            )}

            <div className="planner-note">Plan ahead,<br />eat better! ♡</div>
          </section>

          <section className="ai-promo">
            <div>
              <span className="eyebrow">A LITTLE HELP FROM AI</span>
              <h2>AI-Powered<br />Recipe Generator</h2>
              <p>Turn your ingredients into delicious recipes!</p>
              <Link to="/ai" className="primary-btn">Try Now <ArrowRight size={16} /></Link>
            </div>
            <div className="promo-emoji">👩‍🍳</div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, number, label }) {
  return (
    <article className="stat-card">
      <span className="stat-icon"><Icon size={27} /></span>
      <div><b>{number}</b><small>{label}</small></div>
    </article>
  );
}

function Recipes() {
  const { items: recipes, loading, error, reload } = useLoad('/recipes', 'recipes');
  const [search, setSearch] = useState(new URLSearchParams(window.location.search).get('search') || '');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: '', cuisine: '', description: '', ingredients: '', instructions: '', imageUrl: ''
  });

  const filtered = recipes.filter(r =>
    `${r.title} ${r.cuisine || ''} ${r.ingredients?.map(i => i.name).join(' ')}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = r => {
    setEditing(r);
    setForm({
      title: r.title || '',
      cuisine: r.cuisine || '',
      description: r.description || '',
      ingredients: (r.ingredients || []).map(i => `${i.name}${i.quantity ? ':' + i.quantity : ''}`).join('\n'),
      instructions: (r.instructions || []).join('\n'),
      imageUrl: r.imageUrl || ''
    });
    setShowForm(true);
  };

  const save = async e => {
    e.preventDefault();
    setBusy(true);

    const payload = {
      ...form,
      ingredients: form.ingredients.split('\n').filter(Boolean).map(line => {
        const [name, ...q] = line.split(':');
        return { name: name.trim(), quantity: q.join(':').trim() };
      }),
      instructions: form.instructions.split('\n').filter(Boolean)
    };

    try {
      if (editing) await api.put('/recipes/' + editing._id, payload);
      else await api.post('/recipes', payload);

      setShowForm(false);
      setEditing(null);
      setForm({ title: '', cuisine: '', description: '', ingredients: '', instructions: '', imageUrl: '' });
      reload();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not save recipe.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async id => {
    if (!window.confirm('Delete this recipe?')) return;

    try {
      await api.delete('/recipes/' + id);
      reload();
    } catch {
      alert('Could not delete recipe.');
    }
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="YOUR COLLECTION"
        title="My Recipes"
        desc="All your favourite dishes, saved in one place."
        action={
          <PrimaryButton onClick={() => {
            setEditing(null);
            setForm({ title: '', cuisine: '', description: '', ingredients: '', instructions: '', imageUrl: '' });
            setShowForm(!showForm);
          }}>
            <Plus size={17} /> Add Recipe
          </PrimaryButton>
        }
      />

      <div className="toolbar">
        <div className="field-search">
          <Search size={18} />
          <input placeholder="Search your recipes..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <span>{filtered.length} recipes</span>
      </div>

      {showForm && (
        <form className="surface recipe-form" onSubmit={save}>
          <div className="section-title">
            <h2>{editing ? 'Edit Recipe' : 'Add a Recipe'}</h2>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)}><X /></button>
          </div>

          <div className="form-grid">
            <label>Recipe name
              <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>Cuisine
              <input value={form.cuisine} onChange={e => setForm({ ...form, cuisine: e.target.value })} />
            </label>
            <label className="full-field">Image URL
              <input type="url" placeholder="https://..." value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
            </label>
            <label className="full-field">Description
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>Ingredients (one per line, quantity after colon)
              <textarea placeholder={'Paneer: 200g\nTomatoes: 3'} value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} />
            </label>
            <label>Instructions (one step per line)
              <textarea value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} />
            </label>
          </div>

          <PrimaryButton disabled={busy}>{busy ? 'Saving…' : 'Save Recipe'}</PrimaryButton>
        </form>
      )}

      {loading ? (
        <div className="loading-inline"><Loader2 className="spin" /> Loading recipes…</div>
      ) : error ? (
        <div className="error">{error} <button className="text-btn" onClick={reload}>Retry</button></div>
      ) : filtered.length ? (
        <div className="recipe-grid full-recipe-grid">
          {filtered.map(r => (
            <article className="recipe-card" key={r._id}>
              <div className="recipe-photo">
                <FoodImage src={r.imageUrl} title={r.title} />
                <span className="cuisine-pill">{r.cuisine || 'Homemade'}</span>
              </div>
              <div className="recipe-card-body">
                <h3>{r.title}</h3>
                <p>{r.description || `${r.ingredients?.length || 0} ingredients`}</p>
                <div className="card-actions">
                  <button className="secondary-btn" onClick={() => openEdit(r)}><Edit3 size={15} /> Edit</button>
                  <button className="danger-btn" onClick={() => remove(r._id)}><Trash2 size={15} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No recipes found"
          desc="Save your first recipe or try another search."
          action={<PrimaryButton onClick={() => setShowForm(true)}><Plus size={16} /> Add Recipe</PrimaryButton>}
        />
      )}
    </div>
  );
}

function Planner() {
  const { items: meals, loading, reload } = useLoad('/meal-plans', 'meals');
  const { items: recipes } = useLoad('/recipes', 'recipes');
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    mealType: 'lunch',
    recipe: '',
    customTitle: '',
    servings: 1,
    notes: ''
  });
  const [busy, setBusy] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  const addMeal = async e => {
    e.preventDefault();
    setBusy(true);

    const payload = {
      ...form,
      recipe: form.recipe || undefined,
      customTitle: form.recipe ? undefined : form.customTitle
    };

    try {
      await api.post('/meal-plans', payload);
      setForm({ ...form, recipe: '', customTitle: '', notes: '' });
      reload();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not add meal.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async id => {
    if (!window.confirm('Remove this meal?')) return;
    try {
      await api.delete('/meal-plans/' + id);
      reload();
    } catch {
      alert('Could not remove meal.');
    }
  };

  const start = new Date();
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const dateKey = d => d.toISOString().slice(0, 10);

  return (
    <div className="page">
      <PageHeading
        eyebrow="PLAN YOUR WEEK"
        title="Meal Planner"
        desc="A little planning makes every day more delicious."
        action={<button className="secondary-btn" onClick={() => setWeekOffset(0)}><RefreshCw size={16} /> This week</button>}
      />

      <section className="surface planner-calendar">
        <div className="calendar-heading">
          <button className="secondary-btn" onClick={() => setWeekOffset(x => x - 1)}>← Previous</button>
          <h2>{days[0].toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
          <button className="secondary-btn" onClick={() => setWeekOffset(x => x + 1)}>Next →</button>
        </div>

        <div className="calendar-grid">
          {days.map(d => (
            <div className="calendar-day" key={dateKey(d)}>
              <div className="calendar-day-label">
                {d.toLocaleDateString('en-IN', { weekday: 'short' })}
                <b>{d.getDate()}</b>
              </div>

              {['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
                const match = meals.find(m => m.date === dateKey(d) && m.mealType === type);

                return (
                  <div className="calendar-meal" key={type}>
                    <small>{type}</small>
                    {match ? (
                      <div className="calendar-meal-name">
                        {match.recipe?.title || match.customTitle}
                        <button onClick={() => remove(match._id)} title="Remove"><X size={13} /></button>
                      </div>
                    ) : (
                      <span className="calendar-empty">+ Add</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <div className="planner-bottom">
        <form className="surface planner-form" onSubmit={addMeal}>
          <h2><Plus size={20} /> Plan a meal</h2>

          <label>Date
            <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </label>

          <label>Meal type
            <select value={form.mealType} onChange={e => setForm({ ...form, mealType: e.target.value })}>
              {['breakfast', 'lunch', 'dinner', 'snack'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>

          <label>Choose a saved recipe
            <select value={form.recipe} onChange={e => setForm({ ...form, recipe: e.target.value })}>
              <option value="">Choose later / custom meal</option>
              {recipes.map(r => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </label>

          {!form.recipe && (
            <label>Custom meal name
              <input placeholder="e.g. Vegetable khichdi" value={form.customTitle} onChange={e => setForm({ ...form, customTitle: e.target.value })} />
            </label>
          )}

          <label>Servings
            <input type="number" min="1" value={form.servings} onChange={e => setForm({ ...form, servings: Number(e.target.value) })} />
          </label>

          <label>Notes
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </label>

          <PrimaryButton disabled={busy}>{busy ? 'Adding…' : 'Add to Meal Plan'}</PrimaryButton>
        </form>

        <section className="surface upcoming-meals">
          <h2>Upcoming meals</h2>

          {loading ? <p>Loading…</p> : meals.length ? (
            meals.slice().sort((a, b) => a.date.localeCompare(b.date)).map(m => (
              <div className="upcoming-row" key={m._id}>
                <div className="upcoming-date">{new Date(m.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                <div>
                  <b>{m.recipe?.title || m.customTitle || 'Meal'}</b>
                  <small>{m.mealType}</small>
                </div>
                <button className="danger-icon" onClick={() => remove(m._id)}><Trash2 size={16} /></button>
              </div>
            ))
          ) : (
            <EmptyState icon={CalendarDays} title="Nothing planned yet" desc="Add your first meal using the form." />
          )}

          <PrimaryButton
            onClick={async () => {
              try {
                await api.post('/shopping-lists/from-meals');
                alert('Shopping list generated!');
              } catch (e) {
                alert(e.response?.data?.message || 'Could not generate list.');
              }
            }}
          >
            <ShoppingCart size={16} /> Generate Shopping List
          </PrimaryButton>
        </section>
      </div>
    </div>
  );
}

function Shopping() {
  const { items: lists, loading, reload } = useLoad('/shopping-lists', 'lists');
  const [active, setActive] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newItem, setNewItem] = useState({ name: '', quantity: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (lists.length && !active) setActive(lists[0]._id);
  }, [lists, active]);

  const current = lists.find(x => x._id === active) || lists[0];
  const items = current?.items || [];
  const done = items.filter(i => i.checked).length;

  const categories = [
    ['Produce', /tomato|onion|spinach|garlic|potato|carrot|pepper|fruit|vegetable|lemon|herb/i],
    ['Dairy & chilled', /milk|cheese|paneer|butter|cream|yogurt|curd/i],
    ['Pantry', /oil|rice|flour|sugar|salt|spice|pasta|lentil|bean/i],
    ['Other', /.*/]
  ];

  const categoryFor = name =>
    categories.find(([label, re]) => label !== 'Other' && re.test(name))?.[0] || 'Other';

  const saveList = async updated => {
    if (!current) return;
    setBusy(true);

    try {
      await api.put('/shopping-lists/' + current._id, {
        title: current.title,
        items: updated
      });
      await reload();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not update shopping list.');
    } finally {
      setBusy(false);
    }
  };

  const toggleItem = i =>
    saveList(items.map((x, index) => index === i ? { ...x, checked: !x.checked } : x));

  const addItem = async e => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    await saveList([
      ...items,
      { ...newItem, name: newItem.name.trim(), checked: false }
    ]);

    setNewItem({ name: '', quantity: '' });
  };

  const createList = async e => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const { data } = await api.post('/shopping-lists', { title: newTitle, items: [] });
      setNewTitle('');
      await reload();
      setActive(data.list._id);
    } catch (e) {
      alert(e.response?.data?.message || 'Could not create list.');
    }
  };

  const deleteItem = i => saveList(items.filter((_, index) => index !== i));

  return (
    <div className="page">
      <PageHeading
        eyebrow="YOUR GROCERY COMPANION"
        title="Shopping List"
        desc="Keep track of everything your next delicious meal needs."
      />

      <div className="shopping-layout">
        <aside className="surface list-selector">
          <h2>My lists</h2>
          {lists.map(l => (
            <button
              key={l._id}
              className={`list-choice ${current?._id === l._id ? 'selected' : ''}`}
              onClick={() => setActive(l._id)}
            >
              <ShoppingCart size={17} />
              <span>{l.title}</span>
              <small>{l.items?.length || 0}</small>
            </button>
          ))}

          <form className="new-list-form" onSubmit={createList}>
            <input placeholder="New list name" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
            <button aria-label="Create list"><Plus size={18} /></button>
          </form>
        </aside>

        <section className="surface shopping-main">
          {current ? (
            <>
              <div className="shopping-heading">
                <div>
                  <span className="eyebrow">YOUR CHECKLIST</span>
                  <h2>{current.title}</h2>
                </div>
                <span className="shopping-count">{done}/{items.length} done</span>
              </div>

              <div className="progress-track large">
                <span style={{ width: `${items.length ? done / items.length * 100 : 0}%` }} />
              </div>

              <form className="add-shopping-item" onSubmit={addItem}>
                <input required placeholder="Add an ingredient..." value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                <input placeholder="Qty" value={newItem.quantity} onChange={e => setNewItem({ ...newItem, quantity: e.target.value })} />
                <PrimaryButton disabled={busy}><Plus size={17} /> Add</PrimaryButton>
              </form>

              {categories.map(([category]) => {
                const group = items
                  .map((item, index) => ({ ...item, index }))
                  .filter(item => categoryFor(item.name) === category);

                if (!group.length) return null;

                return (
                  <div className="shopping-category" key={category}>
                    <h3>{category} <span>{group.length}</span></h3>
                    {group.map(item => (
                      <div className={`shopping-item ${item.checked ? 'is-checked' : ''}`} key={item.index}>
                        <button className="check-button" onClick={() => toggleItem(item.index)}>
                          {item.checked && <Check size={15} />}
                        </button>
                        <span>{item.name}</span>
                        <small>{item.quantity}</small>
                        <button className="danger-icon" onClick={() => deleteItem(item.index)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}

              {!items.length && (
                <EmptyState
                  icon={ShoppingCart}
                  title="Your list is empty"
                  desc="Add ingredients above or generate a list from your meal plan."
                />
              )}

              <div className="shopping-footer">
                <span>{items.length - done} items remaining</span>
                <button
                  className="secondary-btn"
                  onClick={() => {
                    const text = items.map(i => `${i.checked ? '[x]' : '[ ]'} ${i.name} ${i.quantity || ''}`).join('\n');
                    const blob = new Blob([`${current.title}\n\n${text}`], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'chefkart-shopping-list.txt';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download size={16} /> Download list
                </button>
              </div>
            </>
          ) : (
            <EmptyState icon={ShoppingCart} title="Create your first list" desc="Keep all your ingredients organised." />
          )}
        </section>
      </div>
    </div>
  );
}

function KitchenAI() {
  const [ingredients, setIngredients] = useState('');
  const [cuisine, setCuisine] = useState('Any');
  const [dietary, setDietary] = useState('No restrictions');
  const [servings, setServings] = useState(2);
  const [recipe, setRecipe] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const generate = async e => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setRecipe(null);

    try {
      const response = await fetch(`${AI}/api/v1/ai/recipe/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: ingredients.split(',').map(x => x.trim()).filter(Boolean),
          cuisine,
          dietary: dietary === 'No restrictions' ? [] : [dietary],
          servings: Number(servings)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Recipe generation failed.');
      }

      setRecipe(data.recipe || data);
    } catch (e) {
      setMessage(e.message || 'AI service is unavailable.');
    } finally {
      setBusy(false);
    }
  };

  const saveRecipe = async () => {
    if (!recipe) return;
    setSaving(true);

    try {
      await api.post('/recipes', { ...recipe, source: 'ai' });
      setMessage('Recipe saved to My Recipes!');
    } catch (e) {
      setMessage(e.response?.data?.message || 'Could not save recipe.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="YOUR AI SOUS-CHEF"
        title="AI Kitchen"
        desc="Tell us what is in your kitchen. We'll help with the rest."
      />

      <div className="ai-layout">
        <form className="surface ai-form" onSubmit={generate}>
          <div className="ai-form-icon"><Sparkles size={25} /></div>
          <h2>What are we cooking today?</h2>
          <p>Enter ingredients you already have and let AI create something delicious.</p>

          <label>Ingredients
            <textarea
              required
              placeholder="e.g. paneer, tomatoes, onion, cream, spinach..."
              value={ingredients}
              onChange={e => setIngredients(e.target.value)}
            />
          </label>

          <label>Preferred cuisine
            <select value={cuisine} onChange={e => setCuisine(e.target.value)}>
              {['Any', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Mediterranean', 'Thai'].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>Dietary preference
            <select value={dietary} onChange={e => setDietary(e.target.value)}>
              {['No restrictions', 'Vegetarian', 'Vegan', 'Gluten-free', 'High-protein', 'Low-carb'].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>Servings
            <input
              type="number"
              min="1"
              max="12"
              value={servings}
              onChange={e => setServings(e.target.value)}
            />
          </label>

          <PrimaryButton disabled={busy}>
            {busy ? <><Loader2 className="spin" /> Creating recipe…</> : <><Sparkles size={17} /> Generate Recipe</>}
          </PrimaryButton>

          {message && <p className="form-message">{message}</p>}
        </form>

        <section className="surface ai-result">
          {recipe ? (
            <RecipeResult recipe={recipe} onSave={saveRecipe} saving={saving} />
          ) : (
            <div className="ai-empty">
              <div className="ai-chef">👩‍🍳</div>
              <h2>Your next favourite meal is waiting.</h2>
              <p>Your AI-generated recipe will appear here with ingredients and cooking instructions.</p>
              <div className="suggestion-chips">
                {['Paneer', 'Tomatoes', 'Spinach', 'Rice'].map(x => (
                  <button
                    key={x}
                    onClick={() => setIngredients(s => s ? `${s}, ${x.toLowerCase()}` : x.toLowerCase())}
                  >
                    {x} +
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function RecipeResult({ recipe, onSave, saving }) {
  const title = recipe.title || recipe.name || 'Your AI Recipe';
  const ingredients = recipe.ingredients || [];
  const instructions = recipe.instructions || recipe.steps || [];

  return (
    <div className="generated-recipe">
      <span className="eyebrow">FRESH FROM YOUR AI KITCHEN</span>
      <h2>{title}</h2>
      {recipe.description && <p>{recipe.description}</p>}

      <div className="generated-meta">
        <span><Clock size={15} /> {recipe.prepMinutes || recipe.cookTime || '—'} min</span>
        <span><Utensils size={15} /> {recipe.servings || 2} servings</span>
      </div>

      <h3>Ingredients</h3>
      <ul>
        {ingredients.map((x, i) => (
          <li key={i}>{typeof x === 'string' ? x : `${x.name} ${x.quantity || ''}`}</li>
        ))}
      </ul>

      <h3>Instructions</h3>
      <ol>
        {instructions.map((x, i) => (
          <li key={i}>{typeof x === 'string' ? x : x.step || x.instruction}</li>
        ))}
      </ol>

      <PrimaryButton onClick={onSave} disabled={saving}>
        <Bookmark size={16} /> {saving ? 'Saving…' : 'Save to My Recipes'}
      </PrimaryButton>
    </div>
  );
}

function Cookbook() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState('');
  const [chat, setChat] = useState([]);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');

  const upload = async e => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setNotice('');

    try {
      const body = new FormData();
      body.append('file', file);
      const { data } = await fetch(`${AI}/api/v1/knowledge/ingest`, {
        method: 'POST',
        body
      }).then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Upload failed');
        return { data: result };
      });

      setNotice(`Successfully indexed ${data.chunks ?? 'your'} cookbook chunks.`);
      setFile(null);
    } catch (e) {
      setNotice(e.message || 'Could not upload document.');
    } finally {
      setUploading(false);
    }
  };

  const send = async e => {
    e.preventDefault();
    if (!question.trim()) return;

    const q = question.trim();
    setQuestion('');
    setChat(c => [...c, { role: 'user', text: q }]);
    setSending(true);

    try {
      const response = await fetch(`${AI}/api/v1/knowledge/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Cookbook chat failed');

      setChat(c => [...c, {
        role: 'assistant',
        text: data.answer || data.response || 'No answer returned.',
        sources: data.sources || []
      }]);
    } catch (e) {
      setChat(c => [...c, {
        role: 'assistant',
        text: e.message || 'The cookbook assistant is temporarily unavailable. Please try again.'
      }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="YOUR DIGITAL COOKBOOK"
        title="Cookbook AI"
        desc="Upload your recipe documents and ask questions about them."
      />

      <div className="cookbook-layout">
        <section className="surface upload-panel">
          <div className="upload-icon"><Upload size={26} /></div>
          <h2>Upload your cookbook</h2>
          <p>Upload a PDF to build your searchable recipe knowledge base.</p>

          <form onSubmit={upload}>
            <label className="file-drop">
              <input
                type="file"
                accept="application/pdf"
                onChange={e => setFile(e.target.files?.[0] || null)}
              />
              <Upload size={23} />
              <b>{file?.name || 'Choose a PDF file'}</b>
              <small>PDF documents only</small>
            </label>

            <PrimaryButton disabled={!file || uploading}>
              {uploading ? 'Uploading…' : 'Upload & Index PDF'}
            </PrimaryButton>
          </form>

          {notice && <p className="form-message">{notice}</p>}
        </section>

        <section className="surface cookbook-chat">
          <div className="chat-header">
            <div className="chat-avatar"><ChefHat /></div>
            <div>
              <b>ChefKart Cookbook Assistant</b>
              <small>Ask questions about your uploaded recipes</small>
            </div>
            <span className="beta-tag">BETA</span>
          </div>

          <div className="chat-messages">
            {!chat.length && (
              <div className="chat-welcome">
                <div>📚</div>
                <h3>Your cookbook, now conversational.</h3>
                <p>Ask about ingredients, cooking steps, substitutions or recipes in your uploaded PDF.</p>
              </div>
            )}

            {chat.map((m, i) => (
              <div className={`chat-message ${m.role}`} key={i}>
                <div className="chat-bubble">
                  {m.text}
                  {m.sources?.length > 0 && (
                    <small className="sources">
                      Sources: {m.sources.map(s => typeof s === 'string' ? s : s.source || s.filename || 'Document').join(', ')}
                    </small>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="chat-message assistant">
                <div className="chat-bubble">Thinking…</div>
              </div>
            )}
          </div>

          <form className="chat-input" onSubmit={send}>
            <input
              placeholder="Ask a question about your cookbook..."
              value={question}
              onChange={e => setQuestion(e.target.value)}
            />
            <button disabled={sending || !question.trim()}><Send size={18} /></button>
          </form>
        </section>
      </div>
    </div>
  );
}

function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  return (
    <div className="page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Your Profile"
        desc="Your kitchen, your preferences, your way."
      />

      <section className="surface profile-card">
        <div className="profile-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'C'}</div>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <span className="beta-tag">Home Chef</span>
        </div>
      </section>

      <section className="surface settings-card">
        <h2>Personal information</h2>
        <label>Display name
          <input value={name} onChange={e => setName(e.target.value)} />
        </label>
        <p className="muted-note">Email: {user?.email}. Email changes are not currently supported by the backend.</p>

        <PrimaryButton
          disabled={saving || !name.trim()}
          onClick={async () => {
            setSaving(true);
            try {
              const { data } = await api.put('/auth/profile', { name });
              setUser(data.user);
              alert('Profile updated.');
            } catch {
              alert('The current backend does not expose profile name updates yet.');
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving ? 'Saving…' : 'Save profile'}
        </PrimaryButton>
      </section>
    </div>
  );
}

function SettingsPage() {
  const { user, setUser } = useAuth();
  const [dietary, setDietary] = useState(user?.preferences?.dietary || []);
  const [allergies, setAllergies] = useState(user?.preferences?.allergies || []);
  const [cuisines, setCuisines] = useState(user?.preferences?.cuisines || []);
  const [saving, setSaving] = useState(false);

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter(x => x !== value) : [...list, value]);

  const save = async () => {
    setSaving(true);

    try {
      const { data } = await api.put('/auth/preferences', { dietary, allergies, cuisines });
      setUser(data.user);
      alert('Preferences saved!');
    } catch (e) {
      alert(e.response?.data?.message || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const choices = (title, values, selected, setter) => (
    <div className="preference-group">
      <h3>{title}</h3>
      <div className="choice-chips">
        {values.map(x => (
          <button
            type="button"
            key={x}
            className={selected.includes(x) ? 'choice-chip selected' : 'choice-chip'}
            onClick={() => toggle(selected, setter, x)}
          >
            {selected.includes(x) && <Check size={14} />} {x}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page">
      <PageHeading
        eyebrow="MAKE IT YOURS"
        title="Settings"
        desc="Tell ChefKart what you like, and what to leave out."
      />

      <section className="surface settings-card">
        <div className="settings-intro">
          <Leaf size={24} />
          <div>
            <h2>Food preferences</h2>
            <p>These preferences help personalise your recipe suggestions.</p>
          </div>
        </div>

        {choices('Dietary preferences', ['Vegetarian', 'Vegan', 'Gluten-free', 'High-protein', 'Low-carb', 'Keto'], dietary, setDietary)}
        {choices('Allergies & ingredients to avoid', ['Peanuts', 'Tree nuts', 'Dairy', 'Soy', 'Gluten', 'Shellfish', 'Eggs'], allergies, setAllergies)}
        {choices('Favourite cuisines', ['Indian', 'Italian', 'Chinese', 'Mexican', 'Thai', 'Mediterranean', 'Japanese'], cuisines, setCuisines)}

        <PrimaryButton onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save Preferences'}
        </PrimaryButton>
      </section>
    </div>
  );
}

export default App;
