import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Users, UserCheck, UserMinus, ShieldQuestion, Plus, Search, Phone, Mail, GraduationCap, Hash, X, Pencil, Upload, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, BadgeTone } from '../../components/ui/Badge';
import { formatDate, initials } from '../../lib/format';

type Member = { id: string; fullName: string; memberNumber?: string; phone?: string; email?: string; status: string; memberCategory?: string; classGroup?: { name: string }; createdAt?: string; [key: string]: any };

const STATUS_TONE: Record<string, BadgeTone> = { ACTIVE: 'green', INACTIVE: 'amber', TRANSFERRED: 'blue', SUSPENDED: 'red', DECEASED: 'default' };
const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', TRANSFERRED: 'Transferido', SUSPENDED: 'Suspenso', DECEASED: 'Falecido' };

export function MembersPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('members.manage') || !!user?.permissions.includes('members.view');
  const [items, setItems] = useState<Member[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({
    fullName: '', memberNumber: '', classGroupId: '', parentage: '', birthDate: '', sex: '',
    naturalness: '', municipality: '', province: '', nationality: '', maritalStatus: '',
    address: '', phone: '', alternatePhone: '', email: '', memberCategory: '', status: 'ACTIVE',
    baptismInfo: '', baptismDate: '', admissionDate: '', admissionMode: '', occurrences: '',
    transfers: '', absences: '', previousRoles: '', educationLevel: '', course: '',
    occupation: '', profession: '', guardianName: '', guardianContact: '', absenceReason: '', notes: '',
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [membersResponse, classesResponse] = await Promise.allSettled([api.get<Member[]>('/members'), api.get('/classes')]);
      const data = membersResponse.status === 'fulfilled' ? membersResponse.value.data : [];
      setItems(Array.isArray(data) ? data : []);
      if (classesResponse.status === 'fulfilled') setClasses(Array.isArray(classesResponse.value.data) ? classesResponse.value.data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar membros.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value || undefined]));
      if (editingId) await api.patch(`/members/${editingId}`, payload);
      else await api.post('/members', payload);
      setForm((current) => Object.fromEntries(Object.keys(current).map((key) => [key, key === 'status' ? 'ACTIVE' : ''])));
      setEditingId(null);
      setShowForm(false);
      setNotice(editingId ? 'Ficha do membro actualizada.' : 'Membro registado no cadastro.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar membro.');
    } finally {
      setSaving(false);
    }
  }

  function editMember(member: Member) {
    setEditingId(member.id);
    setForm((current) => Object.fromEntries(Object.keys(current).map((key) => {
      const value = member[key];
      return [key, value instanceof Date ? value.toISOString().slice(0, 10) : value ? String(value).slice(0, key.toLowerCase().includes('date') ? 10 : undefined) : (key === 'status' ? 'ACTIVE' : '')];
    })));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function exportMembers() {
    const rows = items.map((member) => ({
      'Nº': member.memberNumber || '',
      Nome: member.fullName,
      Sexo: member.sex || '',
      Categoria: member.memberCategory || '',
      Estado: STATUS_LABEL[member.status] || member.status,
      Classe: member.classGroup?.name || '',
      'Data de nascimento': member.birthDate ? String(member.birthDate).slice(0, 10) : '',
      Escolaridade: member.educationLevel || '',
      Ocupação: member.occupation || '',
      Telefone: member.phone || '',
      Email: member.email || '',
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Membros');
    XLSX.writeFile(book, `jimur-membros-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  async function importMembers(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
      const members = rows.map((row) => ({
        fullName: row.Nome || row['Nome completo'] || row.fullName,
        memberNumber: row['Nº'] || row['N.º'] || row.memberNumber || undefined,
        sex: row.Sexo || row.sex || undefined,
        memberCategory: row.Categoria || row.memberCategory || undefined,
        status: ({ Activo: 'ACTIVE', Inactivo: 'INACTIVE', Transferido: 'TRANSFERRED', Falecido: 'DECEASED' } as Record<string, string>)[row.Estado] || row.status || 'ACTIVE',
        birthDate: row['Data de nascimento'] || row.birthDate || undefined,
        educationLevel: row.Escolaridade || row.educationLevel || undefined,
        occupation: row.Ocupação || row.occupation || undefined,
        phone: row.Telefone || row.phone || undefined,
        email: row.Email || row.email || undefined,
      })).filter((member) => String(member.fullName || '').trim());
      if (!members.length) throw new Error('O ficheiro não contém linhas com nomes de membros.');
      const { data } = await api.post('/members/import', { members });
      setNotice(`${data.count} membro(s) importado(s) com sucesso.`);
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message || e?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao importar o ficheiro.');
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  }

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((member) => member.status === 'ACTIVE').length,
    inactive: items.filter((member) => member.status === 'INACTIVE').length,
    other: items.filter((member) => !['ACTIVE', 'INACTIVE'].includes(member.status)).length,
    classes: new Set(items.map((member) => member.classGroup?.name).filter(Boolean)).size,
  }), [items]);

  const chartData = [
    { name: 'Activos', value: stats.active, fill: '#1a6b57' },
    { name: 'Inactivos', value: stats.inactive, fill: '#d97706' },
    { name: 'Outros', value: stats.other, fill: '#64748b' },
  ];

  const filtered = items.filter((member) => {
    const haystack = `${member.fullName} ${member.memberNumber || ''} ${member.email || ''} ${member.phone || ''} ${member.classGroup?.name || ''}`.toLowerCase();
    const matchesQuery = haystack.includes(q.trim().toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || member.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Users}
        eyebrow="Cadastro institucional"
        title="Membros"
        subtitle="Registo e acompanhamento dos membros da JIMUR, com situação eclesiástica, classe e contactos actualizados."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5"><Users size={12} /> {stats.total} membros</span>
            <span className="inline-flex items-center gap-1.5"><UserCheck size={12} /> {stats.active} activos</span>
            <span className="inline-flex items-center gap-1.5"><GraduationCap size={12} /> {stats.classes} classes</span>
          </>
        }
         actions={canManage && (
           <div className="flex flex-wrap gap-2">
             <button onClick={exportMembers} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-[12px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><Download size={14} /> Excel</button>
             <button onClick={() => importRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-[12px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><Upload size={14} /> Importar</button>
             <input ref={importRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(event) => void importMembers(event)} />
             <Button onClick={() => setShowForm((value) => !value)}>
               {showForm ? <><X size={15} /> Fechar</> : <><Plus size={16} /> Novo membro</>}
             </Button>
           </div>
         )}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de membros" value={stats.total} hint="Registos no cadastro" icon={Users} tone="emerald" loading={loading} />
        <StatCard label="Membros activos" value={stats.active} hint="Em plena comunhão" icon={UserCheck} tone="sky" loading={loading} />
        <StatCard label="Membros inactivos" value={stats.inactive} hint="Sem actividade registada" icon={UserMinus} tone="amber" loading={loading} />
        <StatCard label="Outros estados" value={stats.other} hint="Transferidos, suspensos ou falecidos" icon={ShieldQuestion} tone="violet" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title={editingId ? 'Editar ficha do membro' : 'Nova ficha de membro'} subtitle="A ficha digital acompanha o rol oficial: identificação, admissão, situação e campos estatísticos do M.E.O.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input placeholder="Nome completo *" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required />
            <Input placeholder="Nº de membro" value={form.memberNumber} onChange={(event) => setForm({ ...form, memberNumber: event.target.value })} />
            <select value={form.classGroupId} onChange={(event) => setForm({ ...form, classGroupId: event.target.value })}><option value="">Sem classe</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <Input placeholder="Filiação / parentagem" value={form.parentage} onChange={(event) => setForm({ ...form, parentage: event.target.value })} />
            <Input type="date" aria-label="Data de nascimento" value={form.birthDate} onChange={(event) => setForm({ ...form, birthDate: event.target.value })} />
            <select value={form.sex} onChange={(event) => setForm({ ...form, sex: event.target.value })}><option value="">Sexo</option><option value="M">Masculino</option><option value="F">Feminino</option></select>
            <Input placeholder="Naturalidade" value={form.naturalness} onChange={(event) => setForm({ ...form, naturalness: event.target.value })} />
            <Input placeholder="Município" value={form.municipality} onChange={(event) => setForm({ ...form, municipality: event.target.value })} />
            <Input placeholder="Província" value={form.province} onChange={(event) => setForm({ ...form, province: event.target.value })} />
            <Input placeholder="Nacionalidade" value={form.nationality} onChange={(event) => setForm({ ...form, nationality: event.target.value })} />
            <select value={form.maritalStatus} onChange={(event) => setForm({ ...form, maritalStatus: event.target.value })}><option value="">Estado civil</option><option>Solteiro(a)</option><option>Casado(a)</option></select>
            <Input placeholder="Morada / residência" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
            <Input placeholder="Telefone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            <Input placeholder="Contacto alternativo" value={form.alternatePhone} onChange={(event) => setForm({ ...form, alternatePhone: event.target.value })} />
            <Input placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input placeholder="Categoria: Catecúmeno / À prova / Efectivo" value={form.memberCategory} onChange={(event) => setForm({ ...form, memberCategory: event.target.value })} />
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="ACTIVE">Activo</option><option value="INACTIVE">Inactivo</option><option value="TRANSFERRED">Transferido</option><option value="DECEASED">Falecido</option><option value="OTHER">Outro</option></select>
            <Input placeholder="Informação de baptismo" value={form.baptismInfo} onChange={(event) => setForm({ ...form, baptismInfo: event.target.value })} />
            <Input type="date" aria-label="Data de baptismo" value={form.baptismDate} onChange={(event) => setForm({ ...form, baptismDate: event.target.value })} />
            <Input type="date" aria-label="Data de admissão" value={form.admissionDate} onChange={(event) => setForm({ ...form, admissionDate: event.target.value })} />
            <Input placeholder="Modo de admissão" value={form.admissionMode} onChange={(event) => setForm({ ...form, admissionMode: event.target.value })} />
            <Input placeholder="Escolaridade" value={form.educationLevel} onChange={(event) => setForm({ ...form, educationLevel: event.target.value })} />
            <Input placeholder="Curso" value={form.course} onChange={(event) => setForm({ ...form, course: event.target.value })} />
            <Input placeholder="Ocupação / profissão" value={form.occupation} onChange={(event) => setForm({ ...form, occupation: event.target.value })} />
            <Input placeholder="Cargo anterior" value={form.previousRoles} onChange={(event) => setForm({ ...form, previousRoles: event.target.value })} />
            <Input placeholder="Ocorrências / transferências" value={form.occurrences} onChange={(event) => setForm({ ...form, occurrences: event.target.value })} />
            <Input placeholder="Motivo de ausência" value={form.absenceReason} onChange={(event) => setForm({ ...form, absenceReason: event.target.value })} />
            <Input placeholder="Encarregado (se aplicável)" value={form.guardianName} onChange={(event) => setForm({ ...form, guardianName: event.target.value })} />
            <Input placeholder="Contacto do encarregado" value={form.guardianContact} onChange={(event) => setForm({ ...form, guardianContact: event.target.value })} />
            <textarea className="min-h-[76px] rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-sm sm:col-span-2 lg:col-span-3" placeholder="Notas" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : editingId ? 'Actualizar ficha' : 'Guardar membro'}</Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Panel title="Distribuição por estado" subtitle="Situação actual dos membros registados">
          {items.length === 0 ? (
            <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><Users size={17} /></span>
              <p className="text-[12px] font-semibold text-slate-700">Ainda sem membros</p>
              <p className="text-[10.5px] text-slate-400">A distribuição aparece quando o cadastro tiver registos.</p>
            </div>
          ) : (
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={42}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                <Bar dataKey="value" name="Membros" radius={[7, 7, 0, 0]}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
        </Panel>

        <Panel title="Leitura rápida" subtitle="Indicadores do cadastro">
          <div className="space-y-2.5">
            {[
              { label: 'Membros activos', value: stats.active, total: stats.total, tone: 'bg-emerald-500' },
              { label: 'Membros inactivos', value: stats.inactive, total: stats.total, tone: 'bg-amber-500' },
              { label: 'Outros estados', value: stats.other, total: stats.total, tone: 'bg-slate-400' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-medium text-slate-600">{row.label}</span>
                  <span className="font-semibold text-slate-800">{row.value}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.total ? Math.round((row.value / row.total) * 100) : 0}%` }} />
                </div>
              </div>
            ))}
            <p className="pt-1 text-[10.5px] leading-relaxed text-slate-400">
              Os indicadores resultam do cadastro. Categorias e classificação eclesiástica seguem a estrutura institucional validada.
            </p>
          </div>
        </Panel>
      </div>

      <Panel
        title="Cadastro de membros"
        subtitle={`${filtered.length} de ${items.length} registos`}
        bodyClassName="p-0"
        action={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'ACTIVE', 'INACTIVE'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${statusFilter === status ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>
                {status === 'ALL' ? 'Todos' : STATUS_LABEL[status]}
              </button>
            ))}
          </div>
        }
      >
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar por nome, nº, email ou classe..." value={q} onChange={(event) => setQ(event.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Users}
              title="Sem membros"
              description={q || statusFilter !== 'ALL' ? 'Nenhum membro corresponde aos filtros aplicados.' : 'Registe o primeiro membro para iniciar o cadastro institucional.'}
              action={canManage && !q && statusFilter === 'ALL' ? <Button onClick={() => setShowForm(true)}><Plus size={15} /> Novo membro</Button> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[760px]">
              <thead>
                <tr>
                  <th>Membro</th>
                  <th>Nº</th>
                  <th>Contacto</th>
                  <th>Classe</th>
                  <th>Registo</th>
                  <th>Estado</th>
                  <th>Acção</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10.5px] font-bold text-emerald-700">{initials(member.fullName)}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-slate-800">{member.fullName}</p>
                          {member.memberCategory && <p className="text-[10px] text-slate-400">{member.memberCategory}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="text-[11px] text-slate-500"><span className="inline-flex items-center gap-1"><Hash size={10} />{member.memberNumber || '—'}</span></td>
                    <td>
                      <div className="space-y-0.5 text-[11px] text-slate-500">
                        {member.phone && <p className="flex items-center gap-1"><Phone size={10} />{member.phone}</p>}
                        {member.email && <p className="flex items-center gap-1"><Mail size={10} />{member.email}</p>}
                        {!member.phone && !member.email && '—'}
                      </div>
                    </td>
                    <td className="text-[11px] text-slate-500">{member.classGroup?.name || '—'}</td>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDate(member.createdAt)}</td>
                    <td><Badge tone={STATUS_TONE[member.status] || 'default'}>{STATUS_LABEL[member.status] || member.status}</Badge></td>
                    <td>{canManage && <button onClick={() => editMember(member)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50"><Pencil size={11} /> Editar</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
