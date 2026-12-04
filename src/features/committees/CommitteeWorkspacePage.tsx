import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

type Workspace = {
  committee: { id: string; name: string; description?: string; isActive: boolean; members: Array<{ id: string; role: string; user: { id: string; fullName: string; email: string } }> };
  stats: { members: number; activities: number; reports: number; pending: number; realized: number; notRealized: number };
  activities: any[];
  reports: any[];
};

export function CommitteeWorkspacePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManageMembers = !!user?.permissions.includes('organization.manage');
  const canManage = !!user?.permissions.includes('activities.manage');
  const [ws, setWs] = useState<Workspace | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'COLABORADOR' });
  const [tasks, setTasks] = useState<any[]>([]);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigneeId: '', activityId: '', dueDate: '', priority: 'NORMAL' });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportForm, setReportForm] = useState({ title: '', type: 'SEMESTRAL', periodStart: '', periodEnd: '', conclusion: '', difficulties: '', proposals: '' });
  const [operations, setOperations] = useState<any>({ meetings: [], requests: [], documents: [], messages: [] });
  const [operationForm, setOperationForm] = useState({ title: '', date: '', location: '', agenda: '', minutes: '', decisions: '' });
  const [resourceForm, setResourceForm] = useState({ title: '', description: '', estimatedCost: '' });
  const [documentForm, setDocumentForm] = useState({ title: '', category: 'PLANO', year: new Date().getFullYear().toString(), semester: '1', activityId: '', filePath: '', notes: '' });
  const [messageForm, setMessageForm] = useState({ subject: '', content: '' });

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const { data } = await api.get<Workspace>(`/committees/${id}/workspace`);
       setWs(data);
       try {
         const taskResponse = await api.get(`/committees/${id}/tasks`);
         setTasks(Array.isArray(taskResponse.data) ? taskResponse.data : []);
       } catch { setTasks([]); }
       try {
         const operationResponse = await api.get(`/committees/${id}/operations`);
         setOperations(operationResponse.data || { meetings: [], requests: [], documents: [], messages: [] });
       } catch { setOperations({ meetings: [], requests: [], documents: [], messages: [] }); }
       if (canManageMembers) {
        try { const u = await api.get('/users'); setUsers(u.data); } catch { /* ignore */ }
      }
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar espaço da comissão.'); }
  }, [id, canManageMembers]);
  useEffect(() => { void load(); }, [load]);

  async function addMember(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    setError(null); setNotice(null);
    try {
      await api.post(`/committees/${id}/members`, memberForm);
      setMemberForm({ userId: '', role: 'COLABORADOR' });
      setNotice('Membro adicionado à comissão.');
      await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao adicionar membro.'); }
  }

  async function createTask(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    setError(null); setNotice(null);
    try {
      await api.post(`/committees/${id}/tasks`, { ...taskForm, activityId: taskForm.activityId || undefined, assigneeId: taskForm.assigneeId || undefined, dueDate: taskForm.dueDate || undefined });
      setTaskForm({ title: '', description: '', assigneeId: '', activityId: '', dueDate: '', priority: 'NORMAL' });
      setShowTaskForm(false);
      setNotice('Tarefa criada e atribuída.');
      await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar tarefa.'); }
  }

  async function updateTask(id: string, status: string) {
    try { await api.patch(`/committees/tasks/${id}`, { status }); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao actualizar tarefa.'); }
  }

  async function submitReport(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    try {
      await api.post(`/committees/${id}/reports`, {
        title: reportForm.title, type: reportForm.type, periodStart: reportForm.periodStart || undefined, periodEnd: reportForm.periodEnd || undefined,
        content: { conclusion: reportForm.conclusion, difficulties: reportForm.difficulties, proposals: reportForm.proposals },
      });
      setReportForm({ title: '', type: 'SEMESTRAL', periodStart: '', periodEnd: '', conclusion: '', difficulties: '', proposals: '' });
      setShowReportForm(false); setNotice('Relatório submetido ao Secretário Executivo.'); await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao submeter relatório.'); }
  }

  async function createMeeting(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    try { await api.post(`/committees/${id}/meetings`, operationForm); setOperationForm({ title: '', date: '', location: '', agenda: '', minutes: '', decisions: '' }); setNotice('Reunião interna criada.'); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar reunião.'); }
  }

  async function createResourceRequest(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    try { await api.post(`/committees/${id}/resource-requests`, resourceForm); setResourceForm({ title: '', description: '', estimatedCost: '' }); setNotice('Pedido de recurso submetido para supervisão.'); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao submeter pedido.'); }
  }

  async function addDocument(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    try { await api.post(`/committees/${id}/documents`, { ...documentForm, activityId: documentForm.activityId || undefined, year: documentForm.year || undefined, semester: documentForm.semester || undefined }); setDocumentForm({ title: '', category: 'PLANO', year: new Date().getFullYear().toString(), semester: '1', activityId: '', filePath: '', notes: '' }); setNotice('Documento arquivado na comissão.'); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao arquivar documento.'); }
  }

  async function sendMessage(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    try { await api.post(`/committees/${id}/messages`, messageForm); setMessageForm({ subject: '', content: '' }); setNotice('Comunicado enviado à equipa.'); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao enviar comunicado.'); }
  }

  async function removeMember(memberId: string) {
    if (!id) return;
    if (!confirm('Remover este membro da comissão?')) return;
    try { await api.delete(`/committees/${id}/members/${memberId}`); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao remover membro.'); }
  }

  const statusTone = (s: string) => s === 'REALIZED' ? 'green' : s === 'NOT_REALIZED' ? 'red' : 'amber';
  const statusLabel = (s: string) => s === 'REALIZED' ? 'REALIZADA' : s === 'NOT_REALIZED' ? 'NÃO REALIZADA' : 'PENDENTE';
  const taskStats = useMemo(() => ({
    open: tasks.filter((task) => !['DONE', 'CANCELLED'].includes(task.status)).length,
    done: tasks.filter((task) => task.status === 'DONE').length,
    overdue: tasks.filter((task) => task.status === 'OVERDUE').length,
  }), [tasks]);
  const roleLabel = (role: string) => role === 'SECRETARIO' ? 'Secretário' : role === 'VICE_SECRETARIO' ? 'Vice-Secretário' : 'Colaborador';

  if (!ws) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-slate-200/70" />
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-6">{Array.from({length:6}).map((_,i)=><div key={i} className="h-24 rounded-2xl bg-slate-200/60" />)}</div>
      <div className="h-64 rounded-2xl bg-slate-200/50" />
    </div>
  );

  return (
    <div>
      <PageHeader
        title={ws.committee.name}
        subtitle={ws.committee.description || 'Espaço de trabalho da comissão.'}
           actions={<div className="flex items-center gap-3"><Link to="/organizacao" className="text-sm font-medium text-[var(--primary)] hover:underline">Voltar à Organização</Link>{canManage && <Button onClick={() => setShowTaskForm((value) => !value)}>{showTaskForm ? 'Fechar' : 'Nova tarefa'}</Button>}<Button variant="secondary" onClick={() => setShowReportForm((value) => !value)}>{showReportForm ? 'Fechar' : 'Novo relatório'}</Button></div>}
      />
      {notice && <div className="mb-4 rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Card className="p-4"><div className="text-sm text-slate-500">Membros</div><div className="text-2xl font-semibold">{ws.stats.members}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Actividades</div><div className="text-2xl font-semibold">{ws.stats.activities}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Pendentes</div><div className="text-2xl font-semibold text-amber-700">{ws.stats.pending}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Realizadas</div><div className="text-2xl font-semibold text-emerald-700">{ws.stats.realized}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Não realizadas</div><div className="text-2xl font-semibold text-red-700">{ws.stats.notRealized}</div></Card>
         <Card className="p-4"><div className="text-sm text-slate-500">Relatórios</div><div className="text-2xl font-semibold">{ws.stats.reports}</div></Card>
         <Card className="p-4"><div className="text-sm text-slate-500">Tarefas abertas</div><div className="text-2xl font-semibold text-sky-700">{taskStats.open}</div></Card>
         <Card className="p-4"><div className="text-sm text-slate-500">Tarefas atrasadas</div><div className="text-2xl font-semibold text-red-700">{taskStats.overdue}</div></Card>
      </div>

      {showTaskForm && canManage && (
        <Card className="mb-6 p-5">
          <h2 className="mb-1 font-semibold text-slate-900">Nova tarefa</h2>
          <p className="mb-4 text-xs text-slate-500">Distribua uma responsabilidade concreta a um integrante da comissão.</p>
          <form onSubmit={createTask} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input className="lg:col-span-2" placeholder="Título da tarefa *" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
            <select value={taskForm.assigneeId} onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
              <option value="">Responsável</option>
              {ws.committee.members.map((member) => <option key={member.user.id} value={member.user.id}>{member.user.fullName} · {roleLabel(member.role)}</option>)}
            </select>
            <Input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
            <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}><option value="LOW">Baixa</option><option value="NORMAL">Normal</option><option value="HIGH">Alta</option><option value="URGENT">Urgente</option></select>
            <select value={taskForm.activityId} onChange={(e) => setTaskForm({ ...taskForm, activityId: e.target.value })}><option value="">Actividade relacionada</option>{ws.activities.map((activity) => <option key={activity.id} value={activity.id}>{activity.title}</option>)}</select>
            <Input className="lg:col-span-2" placeholder="Descrição / dificuldade" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
            <div className="flex gap-2 lg:col-span-4"><Button type="submit">Guardar tarefa</Button><Button type="button" variant="ghost" onClick={() => setShowTaskForm(false)}>Cancelar</Button></div>
          </form>
        </Card>
      )}

      {showReportForm && (
        <Card className="mb-6 p-5">
          <h2 className="mb-1 font-semibold text-slate-900">Submeter relatório da comissão</h2>
          <p className="mb-4 text-xs text-slate-500">O relatório será recebido pelo Secretário Executivo para análise.</p>
          <form onSubmit={submitReport} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input className="lg:col-span-2" placeholder="Título do relatório *" value={reportForm.title} onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })} required />
            <select value={reportForm.type} onChange={(e) => setReportForm({ ...reportForm, type: e.target.value })}><option value="MENSAL">Mensal</option><option value="TRIMESTRAL">Trimestral</option><option value="SEMESTRAL">Semestral</option><option value="ANUAL">Anual</option></select>
            <Input type="date" value={reportForm.periodStart} onChange={(e) => setReportForm({ ...reportForm, periodStart: e.target.value })} />
            <Input type="date" value={reportForm.periodEnd} onChange={(e) => setReportForm({ ...reportForm, periodEnd: e.target.value })} />
            <Input className="lg:col-span-2" placeholder="Dificuldades encontradas" value={reportForm.difficulties} onChange={(e) => setReportForm({ ...reportForm, difficulties: e.target.value })} />
            <Input className="lg:col-span-2" placeholder="Propostas e recomendações" value={reportForm.proposals} onChange={(e) => setReportForm({ ...reportForm, proposals: e.target.value })} />
            <Input className="lg:col-span-4" placeholder="Conclusão / balanço geral" value={reportForm.conclusion} onChange={(e) => setReportForm({ ...reportForm, conclusion: e.target.value })} />
            <div className="flex gap-2 lg:col-span-4"><Button type="submit">Submeter relatório</Button><Button type="button" variant="ghost" onClick={() => setShowReportForm(false)}>Cancelar</Button></div>
          </form>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
           <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Membros da comissão</h2></div>
           {canManageMembers && (
            <form onSubmit={addMember} className="mb-4 grid gap-3 sm:grid-cols-3">
              <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={memberForm.userId} onChange={e=>setMemberForm({...memberForm,userId:e.target.value})} required>
                <option value="">Utilizador</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
              </select>
              <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={memberForm.role} onChange={e=>setMemberForm({...memberForm,role:e.target.value})}>
                <option value="SECRETARIO">Secretário(a)</option>
                <option value="VICE_SECRETARIO">Vice-Secretário(a)</option>
                <option value="COLABORADOR">Colaborador</option>
              </select>
              <Button type="submit">Adicionar</Button>
            </form>
          )}
          <div className="overflow-x-auto">
           <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Nome</th><th className="px-4 py-3 text-left">Papel</th><th className="px-4 py-3 text-left">Email</th>{canManageMembers && <th className="px-4 py-3"></th>}</tr></thead>
               <tbody>
                 {ws.committee.members.map(m => (
                   <tr key={m.id} className="border-t"><td className="px-4 py-3 font-medium">{m.user.fullName}</td><td className="px-4 py-3">{roleLabel(m.role)}</td><td className="px-4 py-3 text-slate-600">{m.user.email}</td>{canManageMembers && <td className="px-4 py-3"><button onClick={() => void removeMember(m.id)} className="text-xs text-red-600 hover:underline">Remover</button></td>}</tr>
                 ))}
                 {ws.committee.members.length === 0 && <tr><td colSpan={canManageMembers?4:3} className="px-4 py-8 text-center text-sm text-slate-500">Sem membros atribuídos.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Relatórios da comissão</h2><Link to="/relatorios" className="text-sm text-[var(--primary)] hover:underline">Ver relatórios</Link></div>
          <div className="space-y-3">
            {ws.reports.map(r => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/40 p-4">
                <div className="font-medium text-slate-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.type} · {r.status} · {new Date(r.createdAt).toLocaleDateString('pt-AO')}</div>
              </div>
            ))}
            {ws.reports.length === 0 && <div className="text-sm text-slate-500">Sem relatórios registados.</div>}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Tarefas e responsabilidades</h2><p className="text-xs text-slate-500">{taskStats.done} concluídas · {taskStats.overdue} atrasadas</p></div><span className="text-xs text-slate-400">Actualização operacional</span></div>
        <div className="overflow-x-auto">
          <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Tarefa</th><th className="px-4 py-3 text-left">Responsável</th><th className="px-4 py-3 text-left">Prazo</th><th className="px-4 py-3 text-left">Prioridade</th><th className="px-4 py-3 text-left">Estado</th><th className="px-4 py-3"></th></tr></thead>
            <tbody>{tasks.map((task) => <tr key={task.id} className="border-t"><td className="px-4 py-3"><p className="font-medium">{task.title}</p><p className="text-xs text-slate-400">{task.activity?.title || 'Sem actividade associada'}</p></td><td className="px-4 py-3 text-sm">{task.assignee?.fullName || 'Não atribuída'}</td><td className="px-4 py-3 text-sm">{task.dueDate ? new Date(task.dueDate).toLocaleDateString('pt-AO') : '—'}</td><td className="px-4 py-3 text-sm">{task.priority}</td><td className="px-4 py-3"><Badge tone={task.status === 'DONE' ? 'green' : task.status === 'OVERDUE' ? 'red' : 'amber'}>{task.status === 'TODO' ? 'Por iniciar' : task.status === 'IN_PROGRESS' ? 'Em execução' : task.status === 'DONE' ? 'Concluída' : task.status === 'OVERDUE' ? 'Atrasada' : 'Cancelada'}</Badge></td><td className="px-4 py-3 text-right">{canManage && !['DONE', 'CANCELLED'].includes(task.status) && <select className="rounded-lg border border-slate-200 px-2 py-1 text-xs" value={task.status} onChange={(e) => void updateTask(task.id, e.target.value)}><option value="TODO">Por iniciar</option><option value="IN_PROGRESS">Em execução</option><option value="DONE">Concluída</option><option value="CANCELLED">Cancelada</option></select>}</td></tr>)}</tbody>
          </table>
          {!tasks.length && <p className="py-8 text-center text-sm text-slate-500">Ainda não existem tarefas registadas.</p>}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Reuniões internas e actas</h2><p className="text-xs text-slate-500">{operations.meetings.length} reuniões arquivadas</p></div></div>
          {canManage && <form onSubmit={createMeeting} className="mb-4 grid gap-2 sm:grid-cols-2"><Input placeholder="Título da reunião *" value={operationForm.title} onChange={(e) => setOperationForm({ ...operationForm, title: e.target.value })} required /><Input type="datetime-local" value={operationForm.date} onChange={(e) => setOperationForm({ ...operationForm, date: e.target.value })} required /><Input placeholder="Local" value={operationForm.location} onChange={(e) => setOperationForm({ ...operationForm, location: e.target.value })} /><Input placeholder="Agenda" value={operationForm.agenda} onChange={(e) => setOperationForm({ ...operationForm, agenda: e.target.value })} /><Input className="sm:col-span-2" placeholder="Decisões / acta resumida" value={operationForm.decisions} onChange={(e) => setOperationForm({ ...operationForm, decisions: e.target.value })} /><Button type="submit" className="sm:col-span-2">Criar reunião</Button></form>}
          <div className="space-y-2">{operations.meetings.map((meeting: any) => <div key={meeting.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"><div className="flex items-center justify-between"><p className="text-sm font-semibold">{meeting.title}</p><Badge tone={meeting.status === 'HELD' ? 'green' : meeting.status === 'CANCELLED' ? 'red' : 'amber'}>{meeting.status === 'HELD' ? 'Realizada' : meeting.status === 'CANCELLED' ? 'Cancelada' : 'Agendada'}</Badge></div><p className="mt-1 text-xs text-slate-500">{new Date(meeting.date).toLocaleString('pt-AO')} · {meeting.location || 'Local não indicado'}</p>{meeting.decisions && <p className="mt-2 text-xs text-slate-600">{meeting.decisions}</p>}</div>)}{!operations.meetings.length && <p className="py-4 text-sm text-slate-500">Sem reuniões internas.</p>}</div>
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Pedidos de recursos</h2><p className="text-xs text-slate-500">Nenhum pedido autoriza pagamentos automaticamente.</p></div></div>
          {canManage && <form onSubmit={createResourceRequest} className="mb-4 grid gap-2 sm:grid-cols-3"><Input placeholder="Necessidade / material *" value={resourceForm.title} onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} required /><Input placeholder="Descrição" value={resourceForm.description} onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })} /><Input type="number" min="0" placeholder="Custo estimado" value={resourceForm.estimatedCost} onChange={(e) => setResourceForm({ ...resourceForm, estimatedCost: e.target.value })} /><Button type="submit" className="sm:col-span-3">Submeter pedido</Button></form>}
          <div className="space-y-2">{operations.requests.map((request: any) => <div key={request.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-3"><div><p className="text-sm font-semibold">{request.title}</p><p className="text-xs text-slate-500">{request.description || 'Sem descrição'}{request.estimatedCost ? ` · ${request.estimatedCost}` : ''}</p></div><Badge tone={request.status === 'APPROVED' ? 'green' : request.status === 'REJECTED' ? 'red' : 'amber'}>{request.status}</Badge></div>)}{!operations.requests.length && <p className="py-4 text-sm text-slate-500">Sem pedidos de recursos.</p>}</div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4"><h2 className="font-semibold text-slate-900">Arquivo da comissão</h2><p className="text-xs text-slate-500">Planos, relatórios, actas e documentos de apoio.</p></div>
          {canManage && <form onSubmit={addDocument} className="mb-4 grid gap-2 sm:grid-cols-2"><Input placeholder="Título do documento *" value={documentForm.title} onChange={(e) => setDocumentForm({ ...documentForm, title: e.target.value })} required /><select value={documentForm.category} onChange={(e) => setDocumentForm({ ...documentForm, category: e.target.value })}><option value="PLANO">Plano</option><option value="RELATORIO">Relatório</option><option value="ACTA">Acta</option><option value="COMPROVATIVO">Comprovativo</option><option value="REFERENCIA">Referência</option></select><Input type="number" placeholder="Ano" value={documentForm.year} onChange={(e) => setDocumentForm({ ...documentForm, year: e.target.value })} /><Input placeholder="Caminho ou URL do ficheiro" value={documentForm.filePath} onChange={(e) => setDocumentForm({ ...documentForm, filePath: e.target.value })} /><Button type="submit" className="sm:col-span-2">Arquivar documento</Button></form>}
          <div className="space-y-2">{operations.documents.map((document: any) => <div key={document.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3"><div><p className="text-sm font-semibold">{document.title}</p><p className="text-xs text-slate-500">{document.category} · {document.year || 'Sem ano'}{document.semester ? ` · ${document.semester}º semestre` : ''}</p></div>{document.filePath ? <a className="text-xs font-semibold text-[var(--primary)] hover:underline" href={document.filePath} target="_blank" rel="noreferrer">Abrir</a> : <span className="text-xs text-slate-400">Sem ficheiro</span>}</div>)}{!operations.documents.length && <p className="py-4 text-sm text-slate-500">Arquivo vazio.</p>}</div>
        </Card>
        <Card className="p-5">
          <div className="mb-4"><h2 className="font-semibold text-slate-900">Comunicação interna</h2><p className="text-xs text-slate-500">Orientações e comunicados para a equipa.</p></div>
          {canManage && <form onSubmit={sendMessage} className="mb-4 grid gap-2"><Input placeholder="Assunto *" value={messageForm.subject} onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })} required /><textarea className="min-h-20 rounded-xl border border-[var(--border)] px-3 py-2 text-sm" placeholder="Mensagem *" value={messageForm.content} onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })} required /><Button type="submit">Enviar comunicado</Button></form>}
          <div className="space-y-2">{operations.messages.map((message: any) => <div key={message.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"><p className="text-sm font-semibold">{message.subject}</p><p className="mt-1 text-xs text-slate-600">{message.content}</p><p className="mt-2 text-[10px] text-slate-400">{message.createdBy?.fullName || 'Comissão'} · {new Date(message.createdAt).toLocaleDateString('pt-AO')}</p></div>)}{!operations.messages.length && <p className="py-4 text-sm text-slate-500">Sem comunicados.</p>}</div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Actividades da comissão</h2><Link to={`/actividades?committeeId=${ws.committee.id}`} className="text-sm text-[var(--primary)] hover:underline">Gerir actividades</Link></div>
        <div className="overflow-x-auto">
          <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Actividade</th><th className="px-4 py-3 text-left">Tipo</th><th className="px-4 py-3 text-left">Data prevista</th><th className="px-4 py-3 text-left">Execução</th><th className="px-4 py-3 text-left">Revisão</th></tr></thead>
            <tbody>
              {ws.activities.map(a => (
                <tr key={a.id} className="border-t"><td className="px-4 py-3 font-medium">{a.title}</td><td className="px-4 py-3">{a.type === 'PLANNED' ? 'Programada' : 'Adicional'}</td><td className="px-4 py-3">{a.plannedDate ? new Date(a.plannedDate).toLocaleDateString('pt-AO') : '—'}</td><td className="px-4 py-3"><Badge tone={statusTone(a.executionStatus) as any}>{statusLabel(a.executionStatus)}</Badge></td><td className="px-4 py-3">{a.reviewStatus}</td></tr>
              ))}
              {ws.activities.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Sem actividades registadas para esta comissão.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
