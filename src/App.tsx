import { useMemo, useState, type CSSProperties, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowDownUp, ArrowRight, Bookmark, ChevronDown, ChevronRight,
  CircleHelp, Download, ExternalLink, Filter, Globe2, LayoutGrid, List,
  Menu, Search, Sparkles, Star, X, Zap, Factory, Plus, Pencil, Trash2, Upload, Database,
  Cpu, Cable, Gauge, RadioTower, ShieldCheck, Eye, Layers3,
} from 'lucide-react'
import { categories, manufacturers, type Manufacturer } from './data/manufacturers'
import { commodities, componentFamilies } from './data/componentFamilies'
import { getManufacturerFamilies, getProfileCompleteness, manufacturerFamilyEvidence } from './data/manufacturerIntelligence'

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
  const [family, setFamily] = useState('All product families')
  const [familySearch, setFamilySearch] = useState('')
  const [familyCommodity, setFamilyCommodity] = useState('All commodities')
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
  const productFamilies = useMemo(() => [...new Set(directory.flatMap(m => m.tags))].sort((a, b) => a.localeCompare(b)), [directory])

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
      const matchesFamily = family === 'All product families' || m.tags.includes(family)
      const matchesSaved = !showSaved || saved.includes(m.id)
      return matchesQuery && matchesCategory && matchesRegion && matchesFamily && matchesSaved
    })
    if (sort === 'az') result.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'za') result.sort((a, b) => b.name.localeCompare(a.name))
    return result
  }, [query, category, region, family, sort, showSaved, saved, directory])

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

  const exportWorkspaceBackup = () => {
    const data: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (key?.startsWith('atlas-')) {
        const value = localStorage.getItem(key)
        if (value !== null) data[key] = value
      }
    }
    const backup = { format: 'component-atlas-backup', version: 1, exportedAt: new Date().toISOString(), data }
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `component-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setAdminMessage('Workspace backup downloaded. Keep a copy somewhere safe.')
  }

  const importWorkspaceBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const backup = JSON.parse(await file.text()) as { format?: string; version?: number; data?: Record<string, unknown> }
      if (backup.format !== 'component-atlas-backup' || backup.version !== 1 || !backup.data || typeof backup.data !== 'object' || Array.isArray(backup.data)) {
        throw new Error('This is not a supported Component Atlas backup (format/version mismatch).')
      }
      const entries = Object.entries(backup.data)
      const allowedKey = (key: string) => ['atlas-saved', 'atlas-ratings', 'atlas-custom-manufacturers'].includes(key) || /^atlas-verification-[a-z0-9-]+$/.test(key)
      if (entries.some(([key, value]) => !allowedKey(key) || typeof value !== 'string')) throw new Error('Backup contains an unknown key or invalid data value.')
      for (const [key, raw] of entries) {
        const value: unknown = JSON.parse(raw as string)
        if (key === 'atlas-saved' && (!Array.isArray(value) || value.some(x => typeof x !== 'string'))) throw new Error('Saved-manufacturer data is invalid.')
        if (key === 'atlas-ratings' && (!value || typeof value !== 'object' || Array.isArray(value) || Object.values(value).some(x => typeof x !== 'number' || !Number.isInteger(x) || x < 1 || x > 5))) throw new Error('Rating data is invalid.')
        if (key === 'atlas-custom-manufacturers' && (!Array.isArray(value) || value.some((m: any) => !m || typeof m.id !== 'string' || typeof m.name !== 'string' || typeof m.country !== 'string' || !Array.isArray(m.categories) || !Array.isArray(m.tags) || typeof m.website !== 'string' || typeof m.portfolio !== 'string'))) throw new Error('Custom manufacturer data is invalid.')
        if (key.startsWith('atlas-verification-')) {
          const record = value as any
          if (!record || !['Pending', 'Partial', 'Verified'].includes(record.status) || typeof record.sourceUrl !== 'string' || typeof record.sourceType !== 'string' || typeof record.reviewedOn !== 'string' || typeof record.reviewerNote !== 'string') throw new Error('A source-verification record is invalid.')
          if (record.sourceUrl) {
            const parsed = new URL(record.sourceUrl)
            if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('A verification source URL must use HTTP or HTTPS.')
          }
        }
      }
      if (!window.confirm('Import this backup and replace all existing Component Atlas data in this browser? Export a backup of your current data first if you may need it.')) return
      const previous: Record<string, string> = {}
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i)
        if (key?.startsWith('atlas-')) {
          const value = localStorage.getItem(key)
          if (value !== null) previous[key] = value
        }
      }
      try {
        Object.keys(previous).forEach(key => localStorage.removeItem(key))
        entries.forEach(([key, value]) => localStorage.setItem(key, value as string))
      } catch (error) {
        for (let i = localStorage.length - 1; i >= 0; i -= 1) { const key = localStorage.key(i); if (key?.startsWith('atlas-')) localStorage.removeItem(key) }
        Object.entries(previous).forEach(([key, value]) => localStorage.setItem(key, value))
        throw error
      }
      window.alert('Backup imported successfully. Component Atlas will reload with the restored data.')
      window.location.reload()
    } catch (error) {
      setAdminMessage(error instanceof Error ? error.message : 'Could not import this backup.')
    }
    event.target.value = ''
  }

  const exportCsv = () => {
    const rows = [['Manufacturer', 'Country', 'Region', 'Commodity groups', 'Product families / technology tags', 'Website', 'Official portfolio reference']]
    visible.forEach((m) => rows.push([m.name, m.country, m.region, m.categories.join('; '), m.tags.join('; '), m.website, m.portfolio]))
    const csv = rows.map((r) => r.map((v) => '"' + v.replace(/"/g, '""') + '"').join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'component-atlas-manufacturers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearFilters = () => { setQuery(''); setCategory('All categories'); setRegion('All regions'); setFamily('All product families'); setShowSaved(false) }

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
        <button className="nav-item" onClick={() => document.getElementById('component-families')?.scrollIntoView({ behavior: 'smooth' })}><Layers3 size={17}/> Component family explorer</button>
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
              <div className="filter-controls"><label className="select-wrap"><Filter size={15}/><select value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={14}/></label><label className="select-wrap"><Globe2 size={15}/><select value={region} onChange={(e) => setRegion(e.target.value)}><option>All regions</option><option>Americas</option><option>Europe</option><option>Asia</option><option>Other</option></select><ChevronDown size={14}/></label><label className="select-wrap"><Cpu size={15}/><select value={family} onChange={(e) => setFamily(e.target.value)}><option>All product families</option>{productFamilies.map(f => <option key={f}>{f}</option>)}</select><ChevronDown size={14}/></label><label className="select-wrap sort-select"><ArrowDownUp size={15}/><select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}><option value="featured">Featured</option><option value="az">Name: A to Z</option><option value="za">Name: Z to A</option></select><ChevronDown size={14}/></label><div className="view-switch"><button className={view === 'grid' ? 'selected' : ''} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid size={16}/></button><button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} aria-label="List view"><List size={17}/></button></div></div>
            </div>
            <div className="results-line"><span><strong>{visible.length}</strong> manufacturers {showSaved ? 'saved' : 'found'}</span><button onClick={clearFilters}>Clear filters <X size={13}/></button></div>

            {visible.length ? <div className={`manufacturer-grid ${view === 'list' ? 'list-view' : ''}`}>
              {visible.map((m) => <ManufacturerCard key={m.id} item={m} rating={ratings[m.id] || 0} saved={saved.includes(m.id)} onSave={() => saveToggle(m.id)} onOpen={() => setSelected(m)}/>)}
            </div> : <div className="empty-state"><div className="empty-icon"><Search size={24}/></div><h3>No manufacturers found</h3><p>Try another search term or clear your filters.</p><button className="primary-button" onClick={clearFilters}>Reset directory</button></div>}
          </section>

          <section className="family-explorer" id="component-families">
            <div className="section-heading family-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> COMPONENT KNOWLEDGE BASE</div><h2>Explore component families</h2><p>A structured taxonomy of common electronic component technologies and the engineering parameters used to evaluate them.</p></div><div className="family-count"><strong>{componentFamilies.length}</strong><span>families indexed</span></div></div>
            <div className="family-filter-bar">
              <div className="search-field"><Search size={17}/><input value={familySearch} onChange={e => setFamilySearch(e.target.value)} placeholder="Search family, technology or key parameter..." aria-label="Search component families"/></div>
              <label className="select-wrap"><Layers3 size={15}/><select value={familyCommodity} onChange={e => setFamilyCommodity(e.target.value)}><option>All commodities</option>{commodities.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={14}/></label>
            </div>
            <div className="family-card-grid">
              {componentFamilies.filter(item => {
                const q = familySearch.trim().toLowerCase()
                const matches = !q || [item.name, item.commodity, item.description, ...item.examples, ...item.keyAttributes].join(' ').toLowerCase().includes(q)
                return matches && (familyCommodity === 'All commodities' || item.commodity === familyCommodity)
              }).map(item => <article className="family-card" key={item.id}>
                <div className="family-card-top"><span className="family-commodity">{item.commodity}</span><span className="family-card-icon"><Cpu size={17}/></span></div>
                <h3>{item.name}</h3><p>{item.description}</p>
                <div className="family-meta-label">COMMON TYPES</div><div className="family-chip-list">{item.examples.map(example => <span key={example}>{example}</span>)}</div>
                <div className="family-meta-label">KEY SELECTION PARAMETERS</div><ul className="family-attributes">{item.keyAttributes.map(attribute => <li key={attribute}>{attribute}</li>)}</ul>
                <div className="family-selection-note"><strong>Engineering check</strong><span>{item.selectionNotes}</span></div>
              </article>)}
            </div>
            <div className="family-data-note"><CircleHelp size={15}/> This taxonomy is an engineering discovery aid, not a substitute for datasheets, standards or manufacturer qualification. Validate ratings, package details, compliance and lifecycle for the exact MPN before design or procurement decisions.</div>
          </section>

          <footer className="footer"><div className="footer-brand"><div className="brand-mark small"><Globe2 size={16}/></div><strong>component<span>atlas</span></strong></div><span>Manufacturer information is an initial directory index. Verify current product scope on official manufacturer sources.</span><span>© 2026 Component Atlas</span></footer>
        </div>
      </main>

      {showAdmin && <AdminModal records={directory} customRecords={customManufacturers} editing={editing} onEdit={(item) => { setEditing(item); setAdminMessage('') }} onNew={() => { setEditing(null); setAdminMessage('') }} onSave={saveManufacturer} onDelete={deleteManufacturer} onImport={importDirectoryJson} onExport={exportDirectoryJson} onExportWorkspace={exportWorkspaceBackup} onImportWorkspace={importWorkspaceBackup} message={adminMessage} onClose={() => { setShowAdmin(false); setEditing(null) }}/>}
      {selected && <ManufacturerModal item={selected} rating={ratings[selected.id] || 0} saved={saved.includes(selected.id)} onRate={(v) => rate(selected.id, v)} onSave={() => saveToggle(selected.id)} onClose={() => setSelected(null)}/>}
    </div>
  )
}


function AdminModal({ records, customRecords, editing, onEdit, onNew, onSave, onDelete, onImport, onExport, onExportWorkspace, onImportWorkspace, message, onClose }: {
  records: Manufacturer[]
  customRecords: Manufacturer[]
  editing: Manufacturer | null
  onEdit: (item: Manufacturer) => void
  onNew: () => void
  onSave: (item: Manufacturer) => void
  onDelete: (id: string) => void
  onImport: (event: ChangeEvent<HTMLInputElement>) => void
  onExport: () => void
  onExportWorkspace: () => void
  onImportWorkspace: (event: ChangeEvent<HTMLInputElement>) => void
  message: string
  onClose: () => void
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim()
    const country = String(data.get('country') || '').trim()
    const categoriesValue = String(data.get('categories') || '').split(',').map(x => x.trim()).filter(Boolean)
    const tags = String(data.get('tags') || '').split(',').map(x => x.trim()).filter(Boolean)
    const id = editing?.id || `custom-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`
    const region = String(data.get('region') || 'Other') as Manufacturer['region']
    onSave({
      id, name, country, region, categories: categoriesValue,
      description: String(data.get('description') || '').trim(),
      website: String(data.get('website') || '').trim(),
      portfolio: String(data.get('portfolio') || '').trim(),
      initials: name.split(/\\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase(),
      color: editing?.color || '#356f9f',
      headquarters: String(data.get('headquarters') || '').trim() || undefined,
      tags,
    })
  }

  return <div className="modal-backdrop admin-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-title">
      <header className="admin-header"><div><div className="eyebrow"><span className="eyebrow-line"/> DIRECTORY ADMINISTRATION</div><h2 id="admin-title">Manage manufacturers</h2><p>Maintain your additional manufacturer records.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></header>
      <div className="admin-toolbar"><button className="primary-button" onClick={onNew}><Plus size={15}/> Add manufacturer</button><button className="secondary-button" onClick={onExport}><Download size={15}/> Backup directory</button><label className="secondary-button import-label"><Upload size={15}/> Import directory<input type="file" accept=".json,application/json" onChange={onImport}/></label><button className="secondary-button" onClick={onExportWorkspace}><Download size={15}/> Backup all workspace data</button><label className="secondary-button import-label"><Upload size={15}/> Restore workspace<input type="file" accept=".json,application/json" onChange={onImportWorkspace}/></label></div>
      {message && <div className="admin-message" role="status">{message}</div>}
      <div className="admin-layout">
        <div className="admin-records"><div className="admin-list-heading"><strong>Directory records</strong><span>{records.length} total · {customRecords.length} custom</span></div>
          {records.map(item => <div className="admin-record" key={item.id}><div className="admin-record-logo" style={{background:item.color}}>{item.initials}</div><div className="admin-record-copy"><strong>{item.name}</strong><span>{item.country} · {item.categories[0] || 'Unclassified'}</span></div>{customRecords.some(m => m.id === item.id) ? <><button className="icon-button" onClick={() => onEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={15}/></button><button className="icon-button danger-icon" onClick={() => onDelete(item.id)} aria-label={`Delete ${item.name}`}><Trash2 size={15}/></button></> : <span className="seed-label">Seed</span>}</div>)}
        </div>
        <form className="admin-form" onSubmit={submit}>
          <div className="admin-form-title">{editing ? 'Edit custom manufacturer' : 'Add a manufacturer'}<span>Fields marked * are required.</span></div>
          <label>Manufacturer name *<input name="name" required defaultValue={editing?.name || ''} placeholder="e.g. Littelfuse"/></label>
          <div className="admin-form-row"><label>Country *<input name="country" required defaultValue={editing?.country || ''} placeholder="Country"/></label><label>Region<select name="region" defaultValue={editing?.region || 'Other'}><option>Americas</option><option>Europe</option><option>Asia</option><option>Other</option></select></label></div>
          <label>Commodity groups *<input name="categories" required defaultValue={editing?.categories.join(', ') || ''} placeholder="Semiconductors, Sensors"/></label>
          <label>Product families / technology tags<input name="tags" defaultValue={editing?.tags.join(', ') || ''} placeholder="MCU, Power, RF"/></label>
          <label>Headquarters<input name="headquarters" defaultValue={editing?.headquarters || ''} placeholder="City, Country"/></label>
          <label>Official website *<input name="website" type="url" required defaultValue={editing?.website || ''} placeholder="https://example.com"/></label>
          <label>Product portfolio URL<input name="portfolio" type="url" defaultValue={editing?.portfolio || ''} placeholder="https://example.com/products"/></label>
          <label>Short description<textarea name="description" rows={3} defaultValue={editing?.description || ''} placeholder="What does this manufacturer make?"/></label>
          <div className="admin-form-actions"><button type="button" className="secondary-button" onClick={onNew}>Clear</button><button type="submit" className="primary-button"><Plus size={15}/>{editing ? 'Save changes' : 'Add to directory'}</button></div>
          <p className="admin-storage-note"><CircleHelp size={14}/> Custom records are stored in this browser only. They are not yet shared with other users or devices.</p>
        </form>
      </div>
    </section>
  </div>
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

type VerificationStatus = 'Pending' | 'Partial' | 'Verified'
type VerificationRecord = { status: VerificationStatus; sourceUrl: string; sourceType: string; reviewedOn: string; reviewerNote: string }

function ManufacturerModal({ item, rating, saved, onRate, onSave, onClose }: { item: Manufacturer; rating: number; saved: boolean; onRate: (v: number) => void; onSave: () => void; onClose: () => void }) {
  const storageKey = 'atlas-verification-' + item.id
  const [verification, setVerification] = useState<VerificationRecord>(() => {
    try {
      const savedRecord = localStorage.getItem(storageKey)
      if (savedRecord) return JSON.parse(savedRecord) as VerificationRecord
    } catch { /* use safe defaults */ }
    return { status: 'Pending', sourceUrl: item.portfolio, sourceType: 'Official portfolio landing page', reviewedOn: '', reviewerNote: '' }
  })
  const [verificationMessage, setVerificationMessage] = useState('')
  const saveVerification = () => {
    try {
      const parsed = new URL(verification.sourceUrl)
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Use a valid HTTP or HTTPS source URL.')
      if (verification.status !== 'Pending' && !verification.reviewedOn) throw new Error('Add the review date before setting Partial or Verified.')
      localStorage.setItem(storageKey, JSON.stringify(verification))
      setVerificationMessage('Verification record saved in this browser.')
    } catch (error) {
      setVerificationMessage(error instanceof Error ? error.message : 'Could not save verification record.')
    }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button className="modal-close icon-button" onClick={onClose} aria-label="Close profile"><X size={19}/></button>
      <div className="profile-banner"><div className="profile-logo" style={{ '--brand-color': item.color } as React.CSSProperties}>{item.initials}</div><div className="profile-eyebrow">MANUFACTURER PROFILE</div><h2 id="profile-title">{item.name}</h2><div className="profile-location"><Globe2 size={14}/>{item.country} <span>·</span> {item.region}</div></div>
      <div className="profile-content"><p className="profile-description">{item.description}</p>
        <div className="profile-facts">{item.headquarters && <div><span>Headquarters</span><strong>{item.headquarters}</strong></div>}{item.founded && <div><span>Founded / group note</span><strong>{item.founded}</strong></div>}<div><span>Portfolio areas</span><strong>{item.categories.join(', ')}</strong></div></div>
        <div className="profile-family-block"><div className="profile-section-label">PRODUCT FAMILIES & TECHNOLOGIES</div><div className="profile-tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div></div>
        <div className="manufacturer-intelligence-block">
          <div className="intelligence-heading"><div><div className="profile-section-label">MAPPED COMPONENT FAMILIES</div><p>Portfolio-level discovery mapping</p></div><span className="completeness-score">{getProfileCompleteness(item)}% profile completeness</span></div>
          {getManufacturerFamilies(item.id).length ? <div className="mapped-family-grid">{getManufacturerFamilies(item.id).map(f => <div className="mapped-family-item" key={f.id}><strong>{f.name}</strong><span>{f.commodity}</span></div>)}</div> : <div className="no-mapping">No component-family mapping is available for this record yet.</div>}
          {manufacturerFamilyEvidence.find(entry => entry.manufacturerId === item.id) ? <div className="mapping-evidence"><div><ShieldCheck size={14}/><strong>Evidence: official portfolio reference</strong></div><span>{manufacturerFamilyEvidence.find(entry => entry.manufacturerId === item.id)?.note}</span><a href={manufacturerFamilyEvidence.find(entry => entry.manufacturerId === item.id)?.sourceUrl} target="_blank" rel="noreferrer">Open official portfolio <ExternalLink size={12}/></a></div> : <div className="mapping-evidence"><div><CircleHelp size={14}/><strong>Evidence not yet recorded</strong></div><span>Add an official portfolio or product-family source before treating this manufacturer-to-family relationship as verified.</span></div>}
        </div>
        <section className="verification-panel">
          <div className="verification-title"><div><div className="profile-section-label">SOURCE VERIFICATION WORKSPACE</div><p>Track evidence review for this manufacturer. Status is user-maintained and is not independently certified by Component Atlas.</p></div><span className={`verification-badge ${verification.status.toLowerCase()}`}>{verification.status}</span></div>
          <label>Verification status<select value={verification.status} onChange={e => setVerification(v => ({ ...v, status: e.target.value as VerificationStatus }))}><option>Pending</option><option>Partial</option><option>Verified</option></select></label>
          <label>Evidence source URL<input type="url" value={verification.sourceUrl} onChange={e => setVerification(v => ({ ...v, sourceUrl: e.target.value }))} placeholder="https://manufacturer.com/products"/></label>
          <label>Source type<select value={verification.sourceType} onChange={e => setVerification(v => ({ ...v, sourceType: e.target.value }))}><option>Official portfolio landing page</option><option>Official product-family page</option><option>Official datasheet</option><option>Official catalogue</option><option>Other primary source</option></select></label>
          <label>Review date<input type="date" value={verification.reviewedOn} onChange={e => setVerification(v => ({ ...v, reviewedOn: e.target.value }))}/></label>
          <label>Reviewer notes<textarea value={verification.reviewerNote} onChange={e => setVerification(v => ({ ...v, reviewerNote: e.target.value }))} placeholder="Record what was checked, scope, limitations or follow-up needed."/></label>
          <div className="verification-actions"><button className="primary-button" onClick={saveVerification}><ShieldCheck size={14}/> Save verification record</button><span>Saved locally in this browser only.</span></div>
          {verificationMessage && <div className="verification-message" role="status">{verificationMessage}</div>}
          {verification.status === 'Verified' && <div className="verification-caution"><CircleHelp size={13}/> Use Verified only after checking an official primary source and recording the scope. This record does not verify individual MPNs, lifecycle, compliance or regional availability.</div>}
        </section>
        <div className="profile-rating"><div><strong>Your rating</strong><span>Personal rating stored in this browser</span></div><div className="rate-stars">{[1,2,3,4,5].map(n => <button key={n} onClick={() => onRate(n)} aria-label={`Rate ${n} out of 5`}><Star size={21} fill={n <= rating ? '#e9a23b' : 'none'} color={n <= rating ? '#e9a23b' : '#cbd2df'}/></button>)}</div></div>
        <div className="profile-actions"><button className="secondary-button" onClick={onSave}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved' : 'Save manufacturer'}</button><a className="primary-button" href={item.website} target="_blank" rel="noreferrer">Official website <ExternalLink size={15}/></a><a className="secondary-button" href={item.portfolio} target="_blank" rel="noreferrer">Product portfolio <ArrowRight size={15}/></a></div>
        <div className="profile-source-block"><div className="profile-section-label">OFFICIAL SOURCE REFERENCES</div><div className="profile-source-links"><a href={item.website} target="_blank" rel="noreferrer"><ExternalLink size={13}/> Manufacturer website</a><a href={item.portfolio} target="_blank" rel="noreferrer"><Layers3 size={13}/> Product portfolio / catalogue</a></div><div className="source-note"><CircleHelp size={14}/> A source link is provided for research. Product-family tags are discovery labels, not proof that every listed technology is currently offered. Verify exact scope, lifecycle and availability on the manufacturer's official pages.</div></div>
      </div>
    </section>
  </div>
}

export default App