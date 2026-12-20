import React, { useState, useEffect, useMemo } from 'react';
import {
  Gamepad2,
  Search,
  Heart,
  Star,
  Play,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Flame,
  Filter,
  Plus,
  X,
  BookOpen,
  Info,
  TrendingUp,
  Sparkles,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import initialGames from './data/games.json';

export default function App() {
  const [games, setGames] = useState(() => {
    const saved = localStorage.getItem('arcadex_custom_games');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return [...initialGames, ...parsed];
      } catch (e) {
        console.error(e);
      }
    }
    return initialGames;
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('arcadex_favorites');
    return saved ? JSON.parse(saved) : ['2048', 'tetris'];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [activeGame, setActiveGame] = useState(null);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isPanicActive, setIsPanicActive] = useState(false);
  const [panicModeType, setPanicModeType] = useState('classroom');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // New game form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Arcade');
  const [newDesc, setNewDesc] = useState('');
  const [newControls, setNewControls] = useState('');
  const [newEmbed, setNewEmbed] = useState('');
  const [newThumbnail, setNewThumbnail] = useState('');

  useEffect(() => {
    localStorage.setItem('arcadex_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Global panic shortcut key (~ or Esc when panic ready)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '`' || e.key === 'F1') {
        e.preventDefault();
        setIsPanicActive(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categories = useMemo(() => {
    const cats = ['All', 'Favorites', ...Array.from(new Set(games.map(g => g.category)))];
    return cats;
  }, [games]);

  const filteredGames = useMemo(() => {
    return games
      .filter(game => {
        const matchesSearch =
          game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          game.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        if (selectedCategory === 'Favorites') {
          return matchesSearch && favorites.includes(game.id);
        }
        if (selectedCategory === 'All') {
          return matchesSearch;
        }
        return matchesSearch && game.category.toLowerCase() === selectedCategory.toLowerCase();
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.plays - a.plays;
        if (sortBy === 'rating') return b.rating - a.rating;
        return b.id.localeCompare(a.id);
      });
  }, [games, searchQuery, selectedCategory, favorites, sortBy]);

  const toggleFavorite = (id, e) => {
    e?.stopPropagation();
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddGame = (e) => {
    e.preventDefault();
    if (!newTitle || !newEmbed) return;

    let embedUrl = newEmbed.trim();
    // If user pasted iframe tag instead of raw url, extract src
    if (embedUrl.includes('<iframe')) {
      const srcMatch = embedUrl.match(/src="([^"]+)"/);
      if (srcMatch && srcMatch[1]) {
        embedUrl = srcMatch[1];
      }
    }

    const newGame = {
      id: `custom-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      description: newDesc || 'A custom unblocked game added by arcade user.',
      controls: newControls || 'Use mouse and keyboard.',
      thumbnail: newThumbnail || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=60',
      embedUrl,
      rating: 5.0,
      plays: Math.floor(Math.random() * 5000) + 100
    };

    const updated = [newGame, ...games];
    setGames(updated);
    
    // Save only custom games to localStorage
    const customOnly = updated.filter(g => g.id.startsWith('custom-'));
    localStorage.setItem('arcadex_custom_games', JSON.stringify(customOnly));

    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
    setNewControls('');
    setNewEmbed('');
    setNewThumbnail('');
    setActiveGame(newGame);
  };

  // PANIC SCREEN COMPONENT
  if (isPanicActive) {
    return (
      <div className="min-h-screen bg-white text-slate-900 font-sans select-none flex flex-col">
        {/* Fake Browser Top Bar */}
        <div className="bg-slate-100 border-b border-slate-300 px-4 py-2 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block"></span>
            <span className="ml-2 font-mono bg-white px-3 py-1 rounded border border-slate-300 text-slate-700 w-96">
              {panicModeType === 'classroom' ? 'https://classroom.google.com/u/0/h' : 'https://en.wikipedia.org/wiki/Main_Page'}
            </span>
          </div>
          <button
            onClick={() => setIsPanicActive(false)}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded font-medium transition-colors"
          >
            Resume Arcade (Back)
          </button>
        </div>

        {panicModeType === 'classroom' ? (
          <div className="flex-1 p-8 max-w-6xl mx-auto w-full">
            <div className="flex items-center justify-between pb-6 border-b border-slate-200 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-xl">
                  GC
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-slate-800">AP Calculus AB - Period 3</h1>
                  <p className="text-sm text-slate-500">Instructor: Dr. Henderson</p>
                </div>
              </div>
              <div className="flex gap-4 text-sm text-slate-600 font-medium">
                <span className="text-emerald-600 border-b-2 border-emerald-600 pb-1">Stream</span>
                <span>Classwork</span>
                <span>People</span>
                <span>Grades</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-1 border border-slate-200 rounded-lg p-4 h-fit">
                <h3 className="font-semibold text-slate-700 mb-3 text-sm">Upcoming Due</h3>
                <div className="space-y-3 text-xs">
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <p className="font-medium text-slate-800">Problem Set 12: Derivatives</p>
                    <p className="text-slate-500 mt-0.5">Due Tomorrow, 11:59 PM</p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <p className="font-medium text-slate-800">Midterm Chapter Review</p>
                    <p className="text-slate-500 mt-0.5">Due Friday, 3:00 PM</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 space-y-4">
                <div className="border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      H
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">Dr. Henderson posted a new assignment: Integration by Parts</p>
                      <p className="text-xs text-slate-400">Today at 8:15 AM</p>
                    </div>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded font-medium">Active</span>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      H
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">Quiz 4 Grades have been posted</p>
                      <p className="text-xs text-slate-400">Yesterday</p>
                    </div>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded font-medium">Graded</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 p-8 max-w-4xl mx-auto w-full font-serif">
            <h1 className="text-3xl font-bold text-slate-900 mb-2 border-b pb-2">Photosynthesis</h1>
            <p className="text-sm text-slate-500 italic mb-6">From Wikipedia, the free encyclopedia</p>
            <div className="space-y-4 text-slate-800 leading-relaxed text-sm">
              <p>
                <b>Photosynthesis</b> is a process used by plants and other organisms to convert light energy into chemical energy that, through cellular respiration, can later be released to fuel the organism's activities. Some of this stored chemical energy is delivered in the form of carbohydrate molecules, such as sugars and starches, which are synthesized from carbon dioxide and water.
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-4">Overview</h2>
              <p>
                Most plants, algae, and cyanobacteria perform photosynthesis; such organisms are called photoautotrophs. Photosynthesis is largely responsible for producing and maintaining the oxygen content of the Earth's atmosphere, and supplies all of the organic compounds and most of the energy necessary for life on Earth.
              </p>
            </div>
          </div>
        )}

        <div className="bg-slate-50 border-t border-slate-200 py-3 text-center text-xs text-slate-500">
          Press <kbd className="bg-white px-2 py-0.5 rounded border border-slate-300 font-mono">`</kbd> or click 'Resume Arcade' to return.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* HEADER - Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
              ARCADE<span className="text-cyan-400">X</span>
            </span>
            <span className="text-[10px] text-slate-400 block tracking-widest uppercase font-mono">Unblocked Hub</span>
          </div>
        </div>

        {/* Zone 2: Search & Quick Links */}
        <div className="hidden md:flex items-center flex-1 max-w-xl mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search 100+ unblocked games (e.g. 2048, Tetris, Snake)..."
              className="w-full bg-slate-950/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs bg-slate-800 px-1.5 py-0.5 rounded"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Zone 3: Primary Action & Panic Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="hidden sm:flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border border-slate-700"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>Add Game</span>
          </button>

          {/* Panic Button */}
          <button
            onClick={() => setIsPanicActive(true)}
            title="Instant Panic Button (Press ` or F1)"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-600/30 animate-pulse hover:animate-none"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>PANIC [ ` ]</span>
          </button>
        </div>
      </header>

      {/* Mobile Search Bar */}
      <div className="md:hidden p-4 bg-slate-900 border-b border-slate-800">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search unblocked games..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-cyan-500"
          />
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-8">
        {/* HERO BANNER (Only shown on 'All' tab with no search query) */}
        {selectedCategory === 'All' && !searchQuery && (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 p-8 sm:p-12 shadow-2xl">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute right-10 top-10 hidden lg:block opacity-20 pointer-events-none">
              <Gamepad2 className="w-64 h-64 text-cyan-400" />
            </div>

            <div className="relative z-10 max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-medium border border-cyan-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>100% Unblocked & Lag-Free HTML5 Games</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white text-wrap balance">
                Play Anywhere. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                  Zero Restrictions.
                </span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Welcome to ArcadeX. Enjoy instant access to top-rated unblocked games embedded directly in high-performance JSON architecture. Hit the <span className="text-red-400 font-bold">Panic Button</span> anytime!
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => {
                    const feat = games.find(g => g.featured) || games[0];
                    if (feat) setActiveGame(feat);
                  }}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/25 flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Play Featured Game</span>
                </button>
                <button
                  onClick={() => setShowInfoModal(true)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-5 py-3 rounded-xl text-sm transition-all border border-slate-700 flex items-center gap-2"
                >
                  <Info className="w-4 h-4 text-slate-400" />
                  <span>How It Works</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORY FILTER BAR */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {cat === 'Favorites' && <Heart className="w-3.5 h-3.5 inline mr-1.5 fill-current" />}
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <span className="text-xs text-slate-400 whitespace-nowrap">Sort by:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-hidden focus:border-cyan-500"
            >
              <option value="popular">Most Played</option>
              <option value="rating">Highest Rated</option>
              <option value="new">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* GAMES GRID */}
        {filteredGames.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">No games found</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              We couldn't find any games matching your query or category. Try clearing your search or adding a custom game via JSON embed URL!
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold px-4 py-2 rounded-xl transition-colors border border-slate-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGames.map(game => {
              const isFav = favorites.includes(game.id);
              return (
                <div
                  key={game.id}
                  onClick={() => setActiveGame(game)}
                  className="group bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col cursor-pointer shadow-lg hover:shadow-cyan-500/10 hover:-translate-y-1"
                >
                  <div className="relative aspect-video overflow-hidden bg-slate-950">
                    <img
                      src={game.thumbnail}
                      alt={game.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80"></div>
                    
                    {/* Category tag */}
                    <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-medium text-cyan-400 border border-slate-800">
                      {game.category}
                    </div>

                    {/* Favorite Button */}
                    <button
                      onClick={e => toggleFavorite(game.id, e)}
                      className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-colors ${
                        isFav
                          ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                          : 'bg-slate-950/70 text-slate-300 hover:text-white border border-slate-800'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    {/* Play Overlay Icon */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/40 backdrop-blur-xs">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500 text-slate-950 flex items-center justify-center shadow-xl shadow-cyan-500/40 transform scale-90 group-hover:scale-100 transition-transform">
                        <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-white text-base tracking-tight group-hover:text-cyan-400 transition-colors">
                          {game.title}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-amber-400 font-mono">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{game.rating}</span>
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                        {game.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>{(game.plays / 1000).toFixed(1)}k plays</span>
                      <span className="text-cyan-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                        Play Now →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* GAME PLAYER MODAL */}
      {activeGame && (
        <div className={`fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col transition-all duration-300 ${isTheaterMode ? 'p-0' : 'p-2 sm:p-6'}`}>
          {/* Modal Header */}
          <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  {activeGame.title}
                  <span className="text-xs bg-slate-800 text-cyan-400 px-2 py-0.5 rounded border border-slate-700 font-mono">
                    {activeGame.category}
                  </span>
                </h2>
                <p className="text-xs text-slate-400 font-mono">Controls: {activeGame.controls}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsTheaterMode(!isTheaterMode)}
                className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border border-slate-700"
              >
                {isTheaterMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{isTheaterMode ? 'Exit Theater' : 'Theater Mode'}</span>
              </button>

              <button
                onClick={() => toggleFavorite(activeGame.id)}
                className={`p-2 rounded-xl transition-colors border ${
                  favorites.includes(activeGame.id)
                    ? 'bg-rose-500 text-white border-rose-600 shadow-md shadow-rose-500/30'
                    : 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'
                }`}
                title="Favorite"
              >
                <Heart className={`w-4 h-4 ${favorites.includes(activeGame.id) ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen();
                  } else {
                    document.documentElement.requestFullscreen().catch(() => {});
                  }
                }}
                className="hidden md:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border border-slate-700"
              >
                <span>Fullscreen</span>
              </button>

              <button
                onClick={() => setActiveGame(null)}
                className="bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white p-2 rounded-xl transition-colors border border-slate-700"
                title="Close Game"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Iframe Game Container */}
          <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
            <iframe
              src={activeGame.embedUrl}
              title={activeGame.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              className="w-full h-full border-0 absolute inset-0"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            ></iframe>
          </div>

          {/* Bottom Game Info Bar (hidden in theater mode) */}
          {!isTheaterMode && (
            <div className="bg-slate-900 border-t border-slate-800 px-6 py-3 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <div className="flex items-center gap-4">
                <span>Rating: <strong className="text-amber-400">{activeGame.rating} ★</strong></span>
                <span>Plays: <strong className="text-slate-200">{activeGame.plays.toLocaleString()}</strong></span>
              </div>
              <div className="text-slate-500">
                Note: Press <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-mono">`</kbd> anytime for the Panic Button.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD CUSTOM GAME MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">Add Custom JSON Game</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddGame} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Game Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Retro Bowl Unblocked"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500"
                  >
                    <option value="Arcade">Arcade</option>
                    <option value="Puzzle">Puzzle</option>
                    <option value="Retro">Retro</option>
                    <option value="Strategy">Strategy</option>
                    <option value="Action">Action</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Thumbnail Image URL</label>
                  <input
                    type="url"
                    value={newThumbnail}
                    onChange={e => setNewThumbnail(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Iframe URL or Embed Code *</label>
                <input
                  type="text"
                  required
                  value={newEmbed}
                  onChange={e => setNewEmbed(e.target.value)}
                  placeholder="https://... or <iframe src='...'></iframe>"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500 font-mono text-[11px]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Controls Description</label>
                <input
                  type="text"
                  value={newControls}
                  onChange={e => setNewControls(e.target.value)}
                  placeholder="e.g. Use WASD to move"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Short Description</label>
                <textarea
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  rows={2}
                  placeholder="Brief description of the game..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-hidden focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-cyan-500/20"
                >
                  Save & Play Game
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HOW IT WORKS INFO MODAL */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">About ArcadeX</h3>
              </div>
              <button
                onClick={() => setShowInfoModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <p>
                <strong className="text-white">ArcadeX</strong> is built with pure HTML, JavaScript, and CSS (React + Tailwind CSS architecture). Every game in the arcade is stored as an iframe embed reference inside a robust JSON database.
              </p>
              <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-400">
                <p className="text-cyan-400 font-bold">// Key Features:</p>
                <p>• JSON-driven iframe game embeds</p>
                <p>• Instant Panic Button (Press <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-white">`</kbd> or click red button)</p>
                <p>• LocalStorage favorites & custom game support</p>
                <p>• Theater mode & fullscreen support</p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowInfoModal(false)}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-2.5 rounded-xl font-bold transition-all text-xs"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <p>© 2026 ArcadeX Unblocked Games. All games embedded via JSON arcade registry.</p>
        <p className="font-mono text-[11px]">Press <kbd className="bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800">`</kbd> for instant Google Classroom panic screen.</p>
      </footer>
    </div>
  );
}
