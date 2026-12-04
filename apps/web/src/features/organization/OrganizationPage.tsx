import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function OrganizationPage() {
  const [tab, setTab] = useState<'committees' | 'classes' | 'leadership'>('committees');
  const [committees, setCommittees] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [leadership, setLeadership] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [leader, setLeader] = useState({ userId: '', title: '', body: '' });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const [c, cl, l] = await Promise.all([api.get('/committees'), api.get('/classes'), api.get('/leadership')]);
      setCommittees(c.data); setClasses(cl.data); setLeadership(l.data);
      try { const u = await api.get('/users'); setUsers(u.data); } catch { /* may lack permission */ }
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar organização.'); }
  }
  useEffect(() => { void load(); }, []);

  async function createCommittee(e: FormEvent) { e.preventDefault(); try { await api.post('/committees', { name, description: desc }); setName(''); setDesc(''); await load(); } catch (e: any) { setError(e?.response?.data?.message || 'Erro'); } }
  async function createClass(e: FormEvent) { e.preventDefault(); try { await api.post('/classes', { name, description: desc }); setName(''); setDesc(''); await load(); } catch (e: any) { setError(e?.response?.data?.message || 'Erro'); } }
  async function createLeadership(e: FormEvent) { e.preventDefault(); try { await api.post('/leadership', leader); setLeader({ userId: '', title: '', body: '' }); await load(); } catch (e: any) { setError(e?.response?.data?.message || 'Erro'); } }

  const tabs = [['committees','Comissões'],['classes','Classes'],['leadership','Cargos/Mandatos']] as const;

  return (
    <div>
      <PageHeader title="Organização" subtitle="Estrutura organizacional, comissões, classes e cargos." />
      {error && <div className="mb-4 rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}
      <div className="mb-6 flex flex-wrap gap-2">{tabs.map(([k,l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${tab===k?'bg-[var(--primary)] text-white shadow-sm shadow-emerald-900/10':'bg-white border border-[var(--border)] text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>{l}</button>)}</div>

      {tab === 'committees' && <Card className="p-5 space-y-4">
        <form onSubmit={createCommittee} className="grid gap-3 sm:grid-cols-3"><Input placeholder="Nome da comissão" value={name} onChange={e=>setName(e.target.value)} required /><Input placeholder="Descrição" value={desc} onChange={e=>setDesc(e.target.value)} /><Button type="submit">Adicionar</Button></form>
        <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Nome</th><th className="px-4 py-3 text-left">Descrição</th><th className="px-4 py-3 text-left">Actividades</th><th className="px-4 py-3 text-left">Espaço</th></tr></thead><tbody>{committees.map(c => <tr key={c.id} className="border-t"><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3">{c.description||'—'}</td><td className="px-4 py-3">{c._count?.activities ?? 0}</td><td className="px-4 py-3"><Link to={`/comissoes/${c.id}`} className="text-[var(--primary)] hover:underline font-medium">Abrir espaço</Link></td></tr>)}{committees.length===0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">Sem comissões.</td></tr>}</tbody></table></div>
      </Card>}

      {tab === 'classes' && <Card className="p-5 space-y-4">
        <form onSubmit={createClass} className="grid gap-3 sm:grid-cols-3"><Input placeholder="Nome da classe" value={name} onChange={e=>setName(e.target.value)} required /><Input placeholder="Descrição" value={desc} onChange={e=>setDesc(e.target.value)} /><Button type="submit">Adicionar</Button></form>
        <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Nome</th><th className="px-4 py-3 text-left">Descrição</th><th className="px-4 py-3 text-left">Membros</th></tr></thead><tbody>{classes.map(c => <tr key={c.id} className="border-t"><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3">{c.description||'—'}</td><td className="px-4 py-3">{c._count?.members ?? 0}</td></tr>)}{classes.length===0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-500">Sem classes.</td></tr>}</tbody></table></div>
      </Card>}

      {tab === 'leadership' && <Card className="p-5 space-y-4">
        <form onSubmit={createLeadership} className="grid gap-3 sm:grid-cols-4">
          <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={leader.userId} onChange={e=>setLeader({...leader,userId:e.target.value})} required><option value="">Utilizador</option>{users.map(u=><option key={u.id} value={u.id}>{u.fullName}</option>)}</select>
          <Input placeholder="Cargo" value={leader.title} onChange={e=>setLeader({...leader,title:e.target.value})} required />
          <Input placeholder="Órgão/Corpo" value={leader.body} onChange={e=>setLeader({...leader,body:e.target.value})} />
          <Button type="submit">Atribuir</Button>
        </form>
        <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Utilizador</th><th className="px-4 py-3 text-left">Cargo</th><th className="px-4 py-3 text-left">Órgão</th><th className="px-4 py-3 text-left">Activo</th></tr></thead><tbody>{leadership.map(l => <tr key={l.id} className="border-t"><td className="px-4 py-3 font-medium">{l.user?.fullName}</td><td className="px-4 py-3">{l.title}</td><td className="px-4 py-3">{l.body||'—'}</td><td className="px-4 py-3">{l.isActive?'Sim':'Não'}</td></tr>)}{leadership.length===0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">Sem atribuições.</td></tr>}</tbody></table></div>
      </Card>}
    </div>
  );
}
