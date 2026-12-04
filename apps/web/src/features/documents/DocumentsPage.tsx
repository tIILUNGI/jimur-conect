import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, Plus, Search, UploadCloud, FileText, Download, Tag, Clock3, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatDate } from '../../lib/format';

export function DocumentsPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('secretariat.manage');
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [docCategory, setDocCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setError(null);
    try {
      const { data } = await api.get('/documents');
      setDocuments(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar o arquivo documental.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected && !title) setTitle(selected.name.replace(/\.[^.]+$/, ''));
  }

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      let filePath: string | undefined;
      if (file) {
        const payload = new FormData();
        payload.append('file', file);
        payload.append('kind', 'DOCUMENT');
        const { data } = await api.post('/uploads', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
        filePath = `/api/v1/uploads/${data.id}`;
      }
      await api.post('/documents', { title, category: docCategory || 'Geral', notes: notes || undefined, filePath });
      setTitle('');
      setDocCategory('');
      setNotes('');
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setShowForm(false);
      setNotice('Documento arquivado com sucesso.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao arquivar documento.');
    } finally {
      setSaving(false);
    }
  }

  const categories = useMemo(() => Array.from(new Set(documents.map((document) => document.category).filter(Boolean))).sort(), [documents]);
  const filtered = documents.filter((document) => {
    const matchesQuery = `${document.title} ${document.category} ${document.notes || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = category === 'ALL' || document.category === category;
    return matchesQuery && matchesCategory;
  });
  const withFile = documents.filter((document) => document.filePath).length;
  const thisMonth = documents.filter((document) => {
    const date = new Date(document.createdAt);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={FolderOpen}
        eyebrow="Arquivo institucional"
        title="Documentos e arquivos"
        subtitle="Repositório central de actas, declarações, comprovativos e documentos de suporte à gestão da JIMUR."
        meta={<><span className="inline-flex items-center gap-1.5"><FileText size={12} /> {documents.length} documentos</span><span className="inline-flex items-center gap-1.5"><Tag size={12} /> {categories.length} categorias</span><span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {thisMonth} este mês</span></>}
        actions={canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? <><X size={15} /> Fechar</> : <><Plus size={16} /> Arquivar documento</>}</Button>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Documentos arquivados" value={documents.length} hint="Registos no arquivo" icon={FolderOpen} tone="emerald" loading={loading} />
        <StatCard label="Com ficheiro anexo" value={withFile} hint="Ficheiros disponíveis" icon={Download} tone="sky" loading={loading} />
        <StatCard label="Categorias" value={categories.length} hint="Organização temática" icon={Tag} tone="violet" loading={loading} />
        <StatCard label="Arquivados este mês" value={thisMonth} hint="Movimento recente" icon={Clock3} tone="amber" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Arquivar novo documento" subtitle="Formatos permitidos: PDF, imagens, Word, Excel e texto (máx. 10 MB).">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Título do documento *" value={title} onChange={(event) => setTitle(event.target.value)} required />
            <Input placeholder="Categoria (ex.: Actas, Declarações) *" value={docCategory} onChange={(event) => setDocCategory(event.target.value)} required />
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 text-[12px] text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50/40 sm:col-span-2">
              <UploadCloud size={18} className="text-slate-400" />
              <span className="min-w-0 flex-1 truncate">{file ? file.name : 'Seleccionar ficheiro (opcional)'}</span>
              <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">Procurar</span>
              <input ref={fileRef} type="file" className="hidden" onChange={onFile} accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.docx,.xlsx" />
            </label>
            <textarea
              className="min-h-[76px] rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10 sm:col-span-2"
              placeholder="Notas / descrição do documento"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={saving}>{saving ? 'A arquivar...' : 'Arquivar documento'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Pesquisar documento..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setCategory('ALL')} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${category === 'ALL' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}>Todas</button>
          {categories.map((item) => (
            <button key={item} onClick={() => setCategory(item)} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${category === item ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}>{item}</button>
          ))}
        </div>
      </div>

      <Panel title="Repositório" subtitle={`${filtered.length} documento(s) encontrados`} bodyClassName="p-0">
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={FolderOpen} title="Sem documentos" description={query || category !== 'ALL' ? 'Nenhum documento corresponde aos filtros.' : 'Arquive o primeiro documento para organizar a memória institucional.'} action={canManage ? <Button onClick={() => setShowForm(true)}><Plus size={15} /> Arquivar documento</Button> : undefined} /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((document) => (
              <div key={document.id} className="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-slate-50/60 sm:flex-row sm:items-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><FileText size={16} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-slate-800">{document.title}</p>
                  <p className="mt-0.5 truncate text-[10.5px] text-slate-400">{document.category} · {formatDate(document.createdAt)}{document.notes ? ` · ${document.notes}` : ''}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{document.category}</span>
                  {document.filePath && (
                    <a href={document.filePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700">
                      <Download size={12} /> Abrir
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
