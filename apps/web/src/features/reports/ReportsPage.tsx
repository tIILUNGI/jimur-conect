import { FormEvent, useEffect, useMemo, useState } from 'react';
import { FileBarChart, Download, Plus, Search, FileText, CheckCircle2, Clock3, RotateCcw, ArrowRight, Printer, FileDown } from 'lucide-react';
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
import { formatDate } from '../../lib/format';

const STATUS_TONE: Record<string, BadgeTone> = { DRAFT: 'default', SUBMITTED: 'blue', APPROVED: 'green', VALIDATED: 'green', RETURNED: 'amber', ARCHIVED: 'default' };
const STATUS_LABEL: Record<string, string> = { DRAFT: 'Rascunho', SUBMITTED: 'Submetido', APPROVED: 'Aprovado', VALIDATED: 'Validado', RETURNED: 'Devolvido', ARCHIVED: 'Arquivado' };

export function ReportsPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('reports.manage');
  const [reports, setReports] = useState<any[]>([]);
  const [committees, setCommittees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'COMISSAO', periodStart: '', periodEnd: '', committeeId: '', status: 'DRAFT' });

  async function load() {
    setError(null);
    try {
      const [reportResponse, committeeResponse] = await Promise.allSettled([api.get('/reports'), api.get('/committees')]);
      if (reportResponse.status === 'fulfilled') setReports(Array.isArray(reportResponse.value.data) ? reportResponse.value.data : []);
      if (committeeResponse.status === 'fulfilled') setCommittees(Array.isArray(committeeResponse.value.data) ? committeeResponse.value.data : []);
      if (reportResponse.status === 'rejected') setError('Erro ao carregar os relatórios.');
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
      await api.post('/reports', {
        ...form,
        periodStart: form.periodStart || undefined,
        periodEnd: form.periodEnd || undefined,
        committeeId: form.committeeId || undefined,
      });
      setForm({ title: '', type: 'COMISSAO', periodStart: '', periodEnd: '', committeeId: '', status: 'DRAFT' });
      setShowForm(false);
      setNotice('Relatório criado com sucesso.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar relatório.');
    } finally {
      setSaving(false);
    }
  }

  async function exportCsv() {
    setError(null);
    try {
      const { data } = await api.get('/reports/export/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'relatorios-jimur.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao exportar relatórios.');
    }
  }

  function printReports() {
    window.print();
  }

  function exportWord() {
    const rows = reports.map((report) => `<tr><td>${report.title}</td><td>${report.type}</td><td>${STATUS_LABEL[report.status] || report.status}</td><td>${report.committee?.name || ''}</td><td>${report.periodStart ? formatDate(report.periodStart) : ''}</td></tr>`).join('');
    const html = `<html><head><meta charset="utf-8"><title>Relatórios JIMUR</title><style>body{font-family:Arial;color:#17251f}h1{color:#176b55}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd8d1;padding:8px;text-align:left}</style></head><body><h1>Relatórios institucionais — JIMUR</h1><p>Exportado em ${new Date().toLocaleDateString('pt-AO')}</p><table><thead><tr><th>Título</th><th>Tipo</th><th>Estado</th><th>Órgão</th><th>Período</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'relatorios-jimur.doc';
    link.click();
    URL.revokeObjectURL(url);
  }

  const counts = useMemo(() => ({
    draft: reports.filter((report) => report.status === 'DRAFT').length,
    submitted: reports.filter((report) => report.status === 'SUBMITTED').length,
    approved: reports.filter((report) => ['APPROVED', 'VALIDATED'].includes(report.status)).length,
    returned: reports.filter((report) => report.status === 'RETURNED').length,
  }), [reports]);

  const chartData = [
    { name: 'Rascunho', value: counts.draft, fill: '#64748b' },
    { name: 'Submetido', value: counts.submitted, fill: '#2563eb' },
    { name: 'Aprovado', value: counts.approved, fill: '#1a6b57' },
    { name: 'Devolvido', value: counts.returned, fill: '#d97706' },
  ];

  const filtered = reports.filter((report) => {
    const matchesQuery = `${report.title} ${report.type} ${report.committee?.name || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || report.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={FileBarChart}
        eyebrow="Estatística e relatórios"
        title="Relatórios institucionais"
        subtitle="Consolidação dos relatórios de comissões, secretariado, tesouraria e mapas de apoio à decisão."
        meta={<><span className="inline-flex items-center gap-1.5"><FileText size={12} /> {reports.length} relatórios</span><span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {counts.submitted} aguardam apreciação</span></>}
         actions={<>
           <Button variant="secondary" onClick={() => void exportCsv()}><Download size={15} /> CSV</Button>
           <Button variant="secondary" onClick={exportWord}><FileDown size={15} /> Word</Button>
           <Button variant="secondary" onClick={printReports}><Printer size={15} /> PDF</Button>
          {canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Fechar' : <><Plus size={16} /> Novo relatório</>}</Button>}
        </>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de relatórios" value={reports.length} hint="Todos os tipos" icon={FileBarChart} tone="emerald" loading={loading} />
        <StatCard label="Rascunhos" value={counts.draft} hint="Em preparação" icon={FileText} tone="slate" loading={loading} />
        <StatCard label="Submetidos" value={counts.submitted} hint="Aguardam apreciação" icon={Clock3} tone="amber" loading={loading} />
        <StatCard label="Aprovados" value={counts.approved} hint="Validação concluída" icon={CheckCircle2} tone="sky" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Novo relatório" subtitle="O relatório ficará associado ao órgão e ao período indicado.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input className="lg:col-span-2" placeholder="Título *" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="COMISSAO">Relatório de comissão</option>
              <option value="SECRETARIADO">Relatório do secretariado</option>
              <option value="TESOURARIA">Relatório da tesouraria</option>
              <option value="MEO">Mapa estatístico M.E.O.</option>
              <option value="SEMESTRAL">Relatório semestral</option>
            </select>
            <Input type="date" value={form.periodStart} onChange={(event) => setForm({ ...form, periodStart: event.target.value })} />
            <Input type="date" value={form.periodEnd} onChange={(event) => setForm({ ...form, periodEnd: event.target.value })} />
            <select value={form.committeeId} onChange={(event) => setForm({ ...form, committeeId: event.target.value })}>
              <option value="">Sem comissão associada</option>
              {committees.map((committee) => <option key={committee.id} value={committee.id}>{committee.name}</option>)}
            </select>
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="DRAFT">Rascunho</option>
              <option value="SUBMITTED">Submetido</option>
              <option value="APPROVED">Aprovado</option>
            </select>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Criar relatório'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Estado dos relatórios" subtitle="Distribuição pelo fluxo de validação" className="xl:col-span-1">
          {reports.length === 0 ? (
            <div className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><FileBarChart size={17} /></span>
              <p className="text-[12px] font-semibold text-slate-700">Sem relatórios</p>
              <p className="text-[10.5px] text-slate-400">O fluxo de validação aparece após o primeiro registo.</p>
            </div>
          ) : (
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={22} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                <Bar dataKey="value" radius={[7, 7, 0, 0]}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10.5px]">
                <span className="flex items-center gap-1.5 text-slate-500"><span className="h-1.5 w-1.5 rounded-full" style={{ background: item.fill }} />{item.name}</span>
                <span className="font-semibold text-slate-800">{item.value}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Modelos institucionais" subtitle="Estruturas de relatório previstas" className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              'Relatório de comissão',
              'Relatório do Secretariado Executivo',
              'Relatório da Tesouraria',
              'Mapa estatístico M.E.O.',
              'Relatório semestral consolidado',
              'Relatório anual de actividades',
            ].map((model) => (
              <div key={model} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5">
                <FileText size={14} className="shrink-0 text-slate-400" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-slate-700">{model}</span>
                <ArrowRight size={12} className="text-slate-300" />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] leading-relaxed text-slate-400">
            Os modelos são estruturas de referência. O conteúdo oficial é validado pelos órgãos competentes e não é gerado automaticamente pelo sistema.
          </p>
        </Panel>
      </div>

      <Panel title="Relatórios registados" subtitle={`${filtered.length} de ${reports.length}`} bodyClassName="p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar relatório..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'DRAFT', 'SUBMITTED', 'APPROVED'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${statusFilter === status ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>
                {status === 'ALL' ? 'Todos' : STATUS_LABEL[status] || status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={FileBarChart} title="Sem relatórios" description="Os relatórios criados aparecerão nesta lista." action={canManage ? <Button onClick={() => setShowForm(true)}><Plus size={15} /> Novo relatório</Button> : undefined} /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((report) => (
              <div key={report.id} className="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-slate-50/60 sm:flex-row sm:items-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><FileText size={16} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-slate-800">{report.title}</p>
                  <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                    {report.type}
                    {report.committee?.name ? ` · ${report.committee.name}` : ''}
                    {report.periodStart ? ` · ${formatDate(report.periodStart)}${report.periodEnd ? ` a ${formatDate(report.periodEnd)}` : ''}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge tone={STATUS_TONE[report.status] || 'default'}>{STATUS_LABEL[report.status] || report.status}</Badge>
                  <span className="text-[10px] text-slate-400">{formatDate(report.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {counts.returned > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] text-amber-800">
          <RotateCcw size={14} className="shrink-0" /> {counts.returned} relatório(s) devolvido(s) para correcção pelos órgãos proponentes.
        </div>
      )}
    </div>
  );
}
