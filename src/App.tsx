import { useMemo, useState, type CSSProperties, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowDownUp, ArrowRight, Bookmark, ChevronDown, ChevronRight,
  CircleHelp, Download, ExternalLink, Filter, Globe2, LayoutGrid, List,
  Menu, Search, Sparkles, Star, X, Zap, Factory, Plus, Pencil, Trash2, Upload, Database,
  Cpu, Cable, Gauge, RadioTower, ShieldCheck, Eye, Layers3,
} from 'lucide-react'
import { categories, manufacturers, type Manufacturer } from './data/manufacturers'

type ViewMode = 'grid' | 'list'
type SortMode = 'featured' | 'az' | 'za'

const categoryIcons: Record<string, typeof Cpu> = {
  Semiconductors: Cpu,
  'Passive Components': Layers3,
  Connectors: Cable,
  Electromechanical: Gauge,
  Sensors: Eye,
  Optoelectronics: Sparkles,
  'Power & Protection': ShieldCheck,
  'RF & Wireless': RadioTower,
}

const readStore = (key: string): string[] => {
  try { return JSON.parse(localStorage.getItem(key) || '[]') as string[] } catch { return [] }
}

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [region, setRegion] = useState('All regions')
  const [sort, setSort] = useState<SortMode>('featured')
  const [view, setView] = useState<ViewMode>('grid')
  const [saved, setSaved] = useState<string[]>(() => readStore('atlas-saved'))
  const [ratings, setRatings] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('atlas-ratings') || '{}') as Record<string, number> } catch { return {} }
  })
  const [selected, setSelected] = useState<Manufacturer | null>(null)
  const [showSaved, setShowSaved] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [customManufacturers, setCustomManufacturers] = useState<Manufacturer[]>(() => {
    try { return JSON.parse(localStorage.getItem('atlas-custom-manufacturers') || '[]') as Manufacturer[] } catch { return [] }
  })
  const [showAdmin, setShowAdmin] = useState(false)
  const [editing, setEditing] = useState<Manufacturer | null>(null)
  const [adminMessage, setAdminMessage] = useState('')

  const directory = useMemo(() => [...manufacturers, ...customManufacturers], [customManufacturers])

  const persistCustom = (next: Manufacturer[]) => {
    setCustomManufacturers(next)
    localStorage.setItem('atlas-custom-manufacturers', JSON.stringify(next))
  }

  const saveManufacturer = (item: Manufacturer) => {
    const duplicate = directory.find(m => m.id !== editing?.id && m.name.trim().toLowerCase() === item.name.trim().toLowerCase())
    if (duplicate) { setAdminMessage(`A manufacturer named "${duplicate.name}" already exists.`); return }
    const next = editing
      ? customManufacturers.map(m => m.id === editing.id ? item : m)
      : [...customManufacturers, item]
    if (editing && !customManufacturers.some(m => m.id === editing.id)) {
      setAdminMessage('Built-in seed records are read-only in this version. Add a separate custom record instead.')
      return
    }
    persistCustom(next)
    setEditing(null)
    setAdminMessage(editing ? 'Manufacturer updated in this browser.' : 'Manufacturer added to this browser.')
  }

  const deleteManufacturer = (id: string) => {
    if (!customManufacturers.some(m => m.id === id)) { setAdminMessage('Built-in seed records cannot be deleted.'); return }
    persistCustom(customManufacturers.filter(m => m.id !== id))
    setAdminMessage('Custom manufacturer deleted from this browser.')
  }

  const exportDirectoryJson = () => {
    const blob = new Blob([JSON.stringify(directory, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'component-atlas-manufacturers.json'; a.click()
    URL.revokeObjectURL(url)
  }

  const importDirectoryJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Manufacturer[]
      if (!Array.isArray(parsed)) throw new Error('The JSON file must contain an array of manufacturers.')
      const valid = parsed.filter(m => m && typeof m.name === 'string' && typeof m.country === 'string' && Array.isArray(m.categories) && typeof m.website === 'string')
      if (valid.length !== parsed.length) throw new Error('Some records are missing required fields. No data was imported.')
      const baseNames = new Set(manufacturers.map(m => m.name.toLowerCase()))
      const incoming = valid.filter(m => !baseNames.has(m.name.toLowerCase()))
      const deduped = new Map<string, Manufacturer>()
      incoming.forEach(m => deduped.set(m.name.trim().toLowerCase(), { ...m, id: m.id || `custom-${m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }))
      persistCustom([...deduped.values()])
      setAdminMessage(`Imported ${deduped.size} custom manufacturer records. Built-in records were preserved.`)
    } catch (error) {
      setAdminMessage(error instanceof Error ? error.message : 'Could not import this JSON file.')
    }
    event.target.value = ''
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const result = directory.filter((m) => {
      const matchesQuery = !q || [m.name, m.country, m.description, ...m.categories, ...m.tags].join(' ').toLowerCase().includes(q)
      const matchesCategory = category === 'All categories' || m.categories.includes(category)
      const matchesRegion = region === 'All regions' || m.region === region
      const matchesSaved = !showSaved || saved.includes(m.id)
      return matchesQuery && matchesCategory && matchesRegion && matchesSaved
    })
    if (sort === 'az') result.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'za') result.sort((a, b) => b.name.localeCompare(a.name))
    return result
  }, [query, category, region, sort, showSaved, saved, directory])

  const saveToggle = (id: string) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]
    setSaved(next)
    localStorage.setItem('atlas-saved', JSON.stringify(next))
  }

  const rate = (id: string, value: number) => {
    const next = { ...ratings, [id]: value }
    setRatings(next)
    localStorage.setItem('atlas-ratings', JSON.stringify(next))
  }

  const exportCsv = () => {
    const rows = [['Manufacturer', 'Country', 'Region', 'Categories', 'Website', 'Portfolio']]
    visible.forEach((m) => rows.push([m.name, m.country, m.region, m.categories.join('; '), m.website, m.portfolio]))
    const csv = rows.map((r) => r.map((v) => '"' + v.replace(/"/g, '""') + '"').join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'component-atlas-manufacturers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearFilters = () => { setQuery(''); setCategory('All categories'); setRegion('All regions'); setShowSaved(false) }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Globe2 size={22} strokeWidth={2.2} /></div>
          <div><div className="brand-name">component<span>atlas</span></div><div className="brand-caption">ELECTRONICS INTELLIGENCE</div></div>
          <button className="icon-button mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <button className="nav-item active"><LayoutGrid size={17}/> Manufacturer directory</button>
        <button className={`nav-item ${showSaved ? 'active' : ''}`} onClick={() => setShowSaved(!showSaved)}><Bookmark size={17}/> Saved manufacturers <span className="nav-count">{saved.length}</span></button>
        <div className="sidebar-divider" />
        <div className="workspace-label">EXPLORE BY COMMODITY</div>
        <div className="category-nav">
          {categories.map((c) => {
            const Icon = categoryIcons[c] || Cpu
            return <button key={c} className={`nav-item category-link ${category === c ? 'active' : ''}`} onClick={() => { setCategory(category === c ? 'All categories' : c); setShowSaved(false) }}><Icon size={16}/><span>{c}</span></button>
          })}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><div className="note-icon"><Sparkles size={16}/></div><strong>Built for component teams</strong><p>Explore the manufacturers behind the parts you design with.</p></div>
          <div className="profile-row"><div className="avatar">CA</div><div><strong>Component Atlas</strong><span>Research workspace</span></div><ChevronDown size={15} className="muted-icon"/></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14}/><strong>{showSaved ? 'Saved manufacturers' : 'Manufacturer directory'}</strong></div>
          <div className="topbar-right"><button className="admin-open-button" onClick={() => { setShowAdmin(true); setAdminMessage('') }}><Database size={15}/> Manage directory</button><span className="status-dot"/><span className="topbar-status">Directory preview</span><div className="top-avatar">CA</div></div>
        </header>

        <div className="content-wrap">
          <section className="hero-section">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-line"/> GLOBAL COMPONENT ECOSYSTEM</div>
              <h1>Know the makers<br/><span>behind the components.</span></h1>
              <p className="hero-description">A focused directory of electronic component manufacturers, their product domains, and the technologies shaping the industry.</p>
              <div className="hero-actions"><button className="primary-button" onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}>Explore directory <ArrowRight size={16}/></button><span className="hero-meta"><Globe2 size={15}/> Global manufacturer landscape</span></div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/>
              <div className="hero-core"><Globe2 size={62} strokeWidth={1.1}/><span>COMPONENT<br/>ECOSYSTEM</span></div>
              <div className="orbit-node node-one"><Cpu size={18}/></div><div className="orbit-node node-two"><Zap size={18}/></div><div className="orbit-node node-three"><Cable size={18}/></div><div className="orbit-node node-four"><RadioTower size={18}/></div>
              <div className="art-label label-one">SEMICONDUCTORS</div><div className="art-label label-two">INTERCONNECT</div>
            </div>
          </section>

          <section className="stat-strip">
            <div className="stat-item"><div className="stat-icon blue"><Factory size={18}/></div><div><strong>{directory.length}</strong><span>Manufacturers indexed</span></div></div>
            <div className="stat-item"><div className="stat-icon violet"><Layers3 size={18}/></div><div><strong>{categories.length}</strong><span>Commodity groups</span></div></div>
            <div className="stat-item"><div className="stat-icon green"><Globe2 size={18}/></div><div><strong>{new Set(directory.map(m => m.country)).size}</strong><span>Countries represented</span></div></div>
            <div className="stat-item"><div className="stat-icon amber"><Bookmark size={18}/></div><div><strong>{saved.length}</strong><span>Your saved makers</span></div></div>
          </section>

          <section className="directory-section" id="directory">
            <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> DISCOVER THE ECOSYSTEM</div><h2>{showSaved ? 'Your saved manufacturers' : 'Manufacturer directory'}</h2><p>Search by company, country, product family or technology.</p></div><button className="export-button" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
            <div className="filter-panel">
              <div className="search-field"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search manufacturers, categories, technologies..." aria-label="Search manufacturers"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}<kbd>⌘ K</kbd></div>
              <div className="filter-controls"><label className="select-wrap"><Filter size={15}/><select value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={14}/></label><label className="select-wrap"><Globe2 size={15}/><select value={region} onChange={(e) => setRegion(e.target.value)}><option>All regions</option><option>Americas</option><option>Europe</option><option>Asia</option><option>Other</option></select><ChevronDown size={14}/></label><label className="select-wrap sort-select"><ArrowDownUp size={15}/><select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}><option value="featured">Featured</option><option value="az">Name: A to Z</option><option value="za">Name: Z to A</option></select><ChevronDown size={14}/></label><div className="view-switch"><button className={view === 'grid' ? 'selected' : ''} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid size={16}/></button><button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} aria-label="List view"><List size={17}/></button></div></div>
            </div>
            <div className="results-line"><span><strong>{visible.length}</strong> manufacturers {showSaved ? 'saved' : 'found'}</span><button onClick={clearFilters}>Clear filters <X size={13}/></button></div>

            {visible.length ? <div className={`manufacturer-grid ${view === 'list' ? 'list-view' : ''}`}>
              {visible.map((m) => <ManufacturerCard key={m.id} item={m} rating={ratings[m.id] || 0} saved={saved.includes(m.id)} onSave={() => saveToggle(m.id)} onOpen={() => setSelected(m)}/>)}
            </div> : <div className="empty-state"><div className="empty-icon"><Search size={24}/></div><h3>No manufacturers found</h3><p>Try another search term or clear your filters.</p><button className="primary-button" onClick={clearFilters}>Reset directory</button></div>}
          </section>

          <footer className="footer"><div className="footer-brand"><div className="brand-mark small"><Globe2 size={16}/></div><strong>component<span>atlas</span></strong></div><span>Manufacturer information is an initial directory index. Verify current product scope on official manufacturer sources.</span><span>© 2026 Component Atlas</span></footer>
        </div>
      </main>

      {showAdmin && <AdminModal records={directory} customRecords={customManufacturers} editing={editing} onEdit={(item) => { setEditing(item); setAdminMessage('') }} onNew={() => { setEditing(null); setAdminMessage('') }} onSave={saveManufacturer} onDelete={deleteManufacturer} onImport={importDirectoryJson} onExport={exportDirectoryJson} message={adminMessage} onClose={() => { setShowAdmin(false); setEditing(null) }}/>}
      {selected && <ManufacturerModal item={selected} rating={ratings[selected.id] || 0} saved={saved.includes(selected.id)} onRate={(v) => rate(selected.id, v)} onSave={() => saveToggle(selected.id)} onClose={() => setSelected(null)}/>}
    </div>
  )
}

function ManufacturerCard({ item, rating, saved, onSave, onOpen }: { item: Manufacturer; rating: number; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return <article className="manufacturer-card">
    <div className="card-top"><div className="company-logo" style={{ '--brand-color': item.color } as CSSProperties}>{item.initials}</div><button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={onSave} aria-label={saved ? 'Remove saved manufacturer' : 'Save manufacturer'}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/></button></div>
    <button className="company-title" onClick={onOpen}>{item.name}<ExternalLink size={14}/></button>
    <div className="company-location"><Globe2 size={13}/>{item.country}<span className="location-dot">·</span>{item.region}</div>
    <p className="company-description">{item.description}</p>
    <div className="tag-list">{item.categories.slice(0, 3).map(c => <span className="category-tag" key={c}>{c}</span>)}</div>
    <div className="card-bottom"><div className="rating-display" title="Your personal rating">{[1,2,3,4,5].map(n => <Star key={n} size={13} fill={n <= rating ? '#e9a23b' : 'none'} color={n <= rating ? '#e9a23b' : '#cbd2df'}/>)}<span>{rating ? `${rating}.0` : 'Rate'}</span></div><button className="details-link" onClick={onOpen}>View profile <ArrowRight size={14}/></button></div>
  </article>
}

function ManufacturerModal({ item, rating, saved, onRate, onSave, onClose }: { item: Manufacturer; rating: number; saved: boolean; onRate: (v: number) => void; onSave: () => void; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button className="modal-close icon-button" onClick={onClose} aria-label="Close profile"><X size={19}/></button>
      <div className="profile-banner"><div className="profile-logo" style={{ '--brand-color': item.color } as React.CSSProperties}>{item.initials}</div><div className="profile-eyebrow">MANUFACTURER PROFILE</div><h2 id="profile-title">{item.name}</h2><div className="profile-location"><Globe2 size={14}/>{item.country} <span>·</span> {item.region}</div></div>
      <div className="profile-content"><p className="profile-description">{item.description}</p>
        <div className="profile-facts">{item.headquarters && <div><span>Headquarters</span><strong>{item.headquarters}</strong></div>}{item.founded && <div><span>Founded / group note</span><strong>{item.founded}</strong></div>}<div><span>Portfolio areas</span><strong>{item.categories.join(', ')}</strong></div></div>
        <div className="profile-tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div>
        <div className="profile-rating"><div><strong>Your rating</strong><span>Personal rating stored in this browser</span></div><div className="rate-stars">{[1,2,3,4,5].map(n => <button key={n} onClick={() => onRate(n)} aria-label={`Rate ${n} out of 5`}><Star size={21} fill={n <= rating ? '#e9a23b' : 'none'} color={n <= rating ? '#e9a23b' : '#cbd2df'}/></button>)}</div></div>
        <div className="profile-actions"><button className="secondary-button" onClick={onSave}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved' : 'Save manufacturer'}</button><a className="primary-button" href={item.website} target="_blank" rel="noreferrer">Official website <ExternalLink size={15}/></a><a className="secondary-button" href={item.portfolio} target="_blank" rel="noreferrer">Product portfolio <ArrowRight size={15}/></a></div>
        <div className="source-note"><CircleHelp size={14}/> Directory descriptions and categories are editorial summaries. Use the official links to validate exact product families and current availability.</div>
      </div>
    </section>
  </div>
}

export default App