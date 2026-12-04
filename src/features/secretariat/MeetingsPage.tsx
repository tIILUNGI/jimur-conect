import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, FileText, MapPin, Users, CheckCircle2, Clock3, ChevronRight, PenLine, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, BadgeTone } from '../../components/ui/Badge';
import { formatDate, formatDateTime, formatTime } from '../../lib/format';

const MEETING_TONE: Record<string, BadgeTone> = { SCHEDULED: 'blue', HELD: 'green', CANCELLED: 'red' };
const MEETING_LABEL: Record<string, string> = { SCHEDULED: 'Agendada', HELD: 'Realizada', CANCELLED: 'Cancelada' };

export function MeetingsPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('secretariat.manage');
  const [tab, setTab] = useState<'meetings' | 'minutes'>('meetings');
  const [meetings, setMeetings] = useState<any[]>([]);
  const [minutes, setMinutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [showMinutesForm, setShowMinutesForm] = useState(false);
  const [attendanceMeeting, setAttendanceMeeting] = useState<any | null>(null);
  const [attendanceForm, setAttendanceForm] = useState({ name: '', role: '', present: true, notes: '' });
  const [meetingForm, setMeetingForm] = useState({ title: '', meetingType: 'ORDINARY', date: '', location: '', agenda: '', notes: '' });
  const [minutesForm, setMinutesForm] = useState({ meetingId: '', title: '', content: '', status: 'DRAFT' });

  async function load() {
    setError(null);
    try {
      const [meetingResponse, minutesResponse] = await Promise.allSettled([api.get('/meetings'), api.get('/minutes')]);
      if (meetingResponse.status === 'fulfilled') setMeetings(Array.isArray(meetingResponse.value.data) ? meetingResponse.value.data : []);
      if (minutesResponse.status === 'fulfilled') setMinutes(Array.isArray(minutesResponse.value.data) ? minutesResponse.value.data : []);
      if (meetingResponse.status === 'rejected' && minutesResponse.status === 'rejected') setError('Não foi possível carregar as reuniões e actas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createMeeting(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/meetings', meetingForm);
       setMeetingForm({ title: '', meetingType: 'ORDINARY', date: '', location: '', agenda: '', notes: '' });
      setShowMeetingForm(false);
      setNotice('Reunião registada na agenda institucional.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar reunião.');
    }
  }

  async function createMinutes(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/minutes', { ...minutesForm, meetingId: minutesForm.meetingId || undefined });
      setMinutesForm({ meetingId: '', title: '', content: '', status: 'DRAFT' });
      setShowMinutesForm(false);
      setTab('minutes');
      setNotice('Acta registada com sucesso.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar acta.');
    }
  }

  async function addAttendance(e: FormEvent) {
    e.preventDefault();
    if (!attendanceMeeting) return;
    try {
      await api.post(`/meetings/${attendanceMeeting.id}/attendance`, attendanceForm);
      setAttendanceForm({ name: '', role: '', present: true, notes: '' });
      setNotice('Presença registada.');
      await load();
      const { data } = await api.get(`/meetings/${attendanceMeeting.id}`);
      setAttendanceMeeting(data);
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar presença.');
    }
  }

  const stats = useMemo(() => {
    const now = new Date();
    return {
      total: meetings.length,
      upcoming: meetings.filter((meeting) => new Date(meeting.date) >= now && meeting.status !== 'CANCELLED').length,
      held: meetings.filter((meeting) => meeting.status === 'HELD').length,
      minutes: minutes.length,
      attendance: meetings.reduce((sum, meeting) => sum + (meeting._count?.attendance || 0), 0),
    };
  }, [meetings, minutes]);

  const sortedMeetings = [...meetings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const sortedMinutes = [...minutes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={FileText}
        eyebrow="Secretariado executivo"
        title="Reuniões e actas"
        subtitle="Agenda dos órgãos de direcção, registo de presenças e arquivo das deliberações aprovadas."
        meta={<><span className="inline-flex items-center gap-1.5"><CalendarDays size={12} /> {stats.upcoming} reuniões futuras</span><span className="inline-flex items-center gap-1.5"><PenLine size={12} /> {stats.minutes} actas arquivadas</span></>}
        actions={canManage && (
          <>
            <Button variant="secondary" onClick={() => { setTab('minutes'); setShowMinutesForm(true); }}><PenLine size={15} /> Nova acta</Button>
            <Button onClick={() => { setTab('meetings'); setShowMeetingForm(true); }}><Plus size={16} /> Nova reunião</Button>
          </>
        )}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Reuniões registadas" value={stats.total} hint={`${stats.held} realizadas`} icon={CalendarDays} tone="emerald" loading={loading} />
        <StatCard label="Próximas reuniões" value={stats.upcoming} hint="Agendadas para breve" icon={Clock3} tone="sky" loading={loading} />
        <StatCard label="Presenças registadas" value={stats.attendance} hint="Somatório das reuniões" icon={Users} tone="violet" loading={loading} />
        <StatCard label="Actas arquivadas" value={stats.minutes} hint="Documentos do secretariado" icon={FileText} tone="amber" loading={loading} />
      </div>

      <div className="flex gap-1 rounded-xl border border-[var(--border)] bg-white p-1 shadow-sm sm:w-fit">
        {[{ key: 'meetings', label: 'Reuniões', count: stats.total }, { key: 'minutes', label: 'Actas e deliberações', count: stats.minutes }].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key as typeof tab)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[12.5px] font-semibold transition sm:flex-none ${tab === item.key ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            {item.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === item.key ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{item.count}</span>
          </button>
        ))}
      </div>

      {showMeetingForm && canManage && (
        <Panel title="Agendar reunião" subtitle="A reunião ficará imediatamente visível no calendário institucional.">
          <form onSubmit={createMeeting} className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Título da reunião *" value={meetingForm.title} onChange={(event) => setMeetingForm({ ...meetingForm, title: event.target.value })} required />
            <select value={meetingForm.meetingType} onChange={(event) => setMeetingForm({ ...meetingForm, meetingType: event.target.value })}>
              <option value="ORDINARY">Ordinária</option>
              <option value="EXTRAORDINARY">Extraordinária</option>
              <option value="DIRECTIVE">Corpo Directivo</option>
              <option value="LOCAL_ASSEMBLY">Assembleia Local</option>
              <option value="OTHER">Outra</option>
            </select>
            <Input type="datetime-local" value={meetingForm.date} onChange={(event) => setMeetingForm({ ...meetingForm, date: event.target.value })} required />
            <Input placeholder="Local" value={meetingForm.location} onChange={(event) => setMeetingForm({ ...meetingForm, location: event.target.value })} />
            <Input placeholder="Ordem de trabalhos" value={meetingForm.agenda} onChange={(event) => setMeetingForm({ ...meetingForm, agenda: event.target.value })} />
            <Input placeholder="Observações" value={meetingForm.notes} onChange={(event) => setMeetingForm({ ...meetingForm, notes: event.target.value })} />
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit">Guardar reunião</Button>
              <Button type="button" variant="ghost" onClick={() => setShowMeetingForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      {showMinutesForm && canManage && (
        <Panel title="Registar acta" subtitle="Vincule a acta a uma reunião para manter o histórico completo.">
          <form onSubmit={createMinutes} className="grid gap-3 sm:grid-cols-2">
            <select value={minutesForm.meetingId} onChange={(event) => setMinutesForm({ ...minutesForm, meetingId: event.target.value })}>
              <option value="">Sem reunião associada</option>
              {sortedMeetings.map((meeting) => <option key={meeting.id} value={meeting.id}>{meeting.title} · {formatDate(meeting.date)}</option>)}
            </select>
            <Input placeholder="Título da acta *" value={minutesForm.title} onChange={(event) => setMinutesForm({ ...minutesForm, title: event.target.value })} required />
            <textarea
              className="min-h-[120px] rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10 sm:col-span-2"
              placeholder="Conteúdo / deliberações *"
              value={minutesForm.content}
              onChange={(event) => setMinutesForm({ ...minutesForm, content: event.target.value })}
              required
            />
            <select value={minutesForm.status} onChange={(event) => setMinutesForm({ ...minutesForm, status: event.target.value })}>
              <option value="DRAFT">Rascunho</option>
              <option value="APPROVED">Aprovada</option>
            </select>
            <div className="flex gap-2">
              <Button type="submit">Guardar acta</Button>
              <Button type="button" variant="ghost" onClick={() => setShowMinutesForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      {attendanceMeeting && (
        <Panel title={`Presenças — ${attendanceMeeting.title}`} subtitle="Registe os participantes e indique quem esteve presente.">
          <form onSubmit={addAttendance} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input placeholder="Nome do participante *" value={attendanceForm.name} onChange={(event) => setAttendanceForm({ ...attendanceForm, name: event.target.value })} required />
            <Input placeholder="Função / órgão" value={attendanceForm.role} onChange={(event) => setAttendanceForm({ ...attendanceForm, role: event.target.value })} />
            <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm"><input type="checkbox" checked={attendanceForm.present} onChange={(event) => setAttendanceForm({ ...attendanceForm, present: event.target.checked })} /> Presente</label>
            <Input placeholder="Observação" value={attendanceForm.notes} onChange={(event) => setAttendanceForm({ ...attendanceForm, notes: event.target.value })} />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><Button type="submit"><UserPlus size={14} /> Registar presença</Button><Button type="button" variant="ghost" onClick={() => setAttendanceMeeting(null)}>Fechar</Button></div>
          </form>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {(attendanceMeeting.attendance || []).map((person: any) => <div key={person.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11.5px]"><span className="font-medium text-slate-700">{person.name}{person.role ? ` · ${person.role}` : ''}</span><Badge tone={person.present ? 'green' : 'red'}>{person.present ? 'Presente' : 'Ausente'}</Badge></div>)}
          </div>
        </Panel>
      )}

      {tab === 'meetings' && (
        <Panel title="Agenda de reuniões" subtitle="Reuniões do Corpo Executivo, secretarias e comissões" bodyClassName="p-0">
          {loading ? (
            <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-50" />)}</div>
          ) : sortedMeetings.length === 0 ? (
            <div className="p-5"><EmptyState icon={CalendarDays} title="Sem reuniões registadas" description="Agende a primeira reunião para iniciar o histórico institucional." action={canManage ? <Button onClick={() => setShowMeetingForm(true)}><Plus size={15} /> Agendar reunião</Button> : undefined} /></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedMeetings.map((meeting) => {
                const future = new Date(meeting.date) >= new Date();
                return (
                  <div key={meeting.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/60 sm:flex-row sm:items-center">
                    <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border ${future ? 'border-emerald-100 bg-emerald-50/70 text-emerald-800' : 'border-slate-100 bg-slate-50 text-slate-600'}`}>
                      <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">{new Date(meeting.date).toLocaleDateString('pt-AO', { month: 'short' }).replace('.', '')}</span>
                      <span className="text-xl font-bold leading-none">{new Date(meeting.date).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13.5px] font-semibold text-slate-900">{meeting.title}</p>
                        <Badge tone={MEETING_TONE[meeting.status] || 'default'}>{MEETING_LABEL[meeting.status] || meeting.status}</Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
                        <span className="inline-flex items-center gap-1"><Clock3 size={11} /> {formatTime(meeting.date)} · {formatDate(meeting.date)}</span>
                        {meeting.location && <span className="inline-flex items-center gap-1"><MapPin size={11} /> {meeting.location}</span>}
                        <span className="inline-flex items-center gap-1"><Users size={11} /> {meeting._count?.attendance || 0} presenças</span>
                        <span className="inline-flex items-center gap-1"><FileText size={11} /> {meeting._count?.minutes || 0} actas</span>
                      </div>
                       {meeting.meetingType && <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">{meeting.meetingType}</p>}
                       {meeting.agenda && <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">{meeting.agenda}</p>}
                    </div>
                      {canManage && (
                        <div className="flex gap-1.5">
                          <Button variant="secondary" className="px-3 py-1.5 text-[11.5px]" onClick={async () => { const { data } = await api.get(`/meetings/${meeting.id}`); setAttendanceMeeting(data); }}>
                            <Users size={13} /> Presenças
                          </Button>
                          <Button variant="secondary" className="px-3 py-1.5 text-[11.5px]" onClick={() => { setMinutesForm({ ...minutesForm, meetingId: meeting.id, title: `Acta — ${meeting.title}` }); setTab('minutes'); setShowMinutesForm(true); }}>
                            <PenLine size={13} /> Acta
                          </Button>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      )}

      {tab === 'minutes' && (
        <div className="grid gap-4 xl:grid-cols-2">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-40 animate-pulse rounded-2xl border border-slate-100 bg-white" />)
          ) : sortedMinutes.length === 0 ? (
            <div className="xl:col-span-2"><Panel><EmptyState icon={FileText} title="Sem actas registadas" description="As deliberações aprovadas ficarão arquivadas nesta área." action={canManage ? <Button onClick={() => setShowMinutesForm(true)}><PenLine size={15} /> Registar acta</Button> : undefined} /></Panel></div>
          ) : sortedMinutes.map((minutesItem) => (
            <article key={minutesItem.id} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><FileText size={16} /></span>
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-slate-900">{minutesItem.title}</h3>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">{formatDateTime(minutesItem.createdAt)}</p>
                  </div>
                </div>
                <Badge tone={minutesItem.status === 'APPROVED' ? 'green' : 'amber'}>{minutesItem.status === 'APPROVED' ? 'Aprovada' : 'Rascunho'}</Badge>
              </div>
              <p className="mt-3 line-clamp-4 whitespace-pre-line text-[12px] leading-relaxed text-slate-600">{minutesItem.content}</p>
              {minutesItem.meeting && (
                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10.5px] text-slate-500">
                  <CheckCircle2 size={11} /> Reunião: {minutesItem.meeting.title}
                  <ChevronRight size={11} className="ml-auto" />
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
