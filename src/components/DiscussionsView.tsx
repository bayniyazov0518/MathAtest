import { useEffect, useMemo, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  CheckCircle2,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  DiscussionReply,
  DiscussionThread,
  DiscussionTopic,
  TeacherProfile,
} from '../types';
import { DISCUSSION_TOPIC_LABELS } from '../data/mathQuestionBank';
import {
  addDiscussionReply,
  createDiscussionThread,
  deleteDiscussionThread,
  markDiscussionResolved,
  togglePinDiscussion,
  toggleVerifiedReply,
} from '../services/firestoreService';
import { formatTimestamp } from '../utils/dateUtils';

interface DiscussionsViewProps {
  profile: TeacherProfile;
  discussions: DiscussionThread[];
  isMethodist: boolean;
  prefillDraft: { topic: DiscussionTopic; title: string; body: string } | null;
  onClearPrefill: () => void;
}

const MATH_SYMBOLS = ['√', 'π', '²', '³', '∫', '≤', '≥', '≠', '±', '∞', 'α', 'β', '°'];

export function DiscussionsView({
  profile,
  discussions,
  isMethodist,
  prefillDraft,
  onClearPrefill,
}: DiscussionsViewProps) {
  const [topicFilter, setTopicFilter] = useState<'all' | DiscussionTopic>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  // Composer form
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [topic, setTopic] = useState<DiscussionTopic>('algebra');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Replies state
  const [replies, setReplies] = useState<DiscussionReply[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Open prefilled composer when coming from Test Review
  useEffect(() => {
    if (prefillDraft) {
      setTopic(prefillDraft.topic);
      setTitle(prefillDraft.title);
      setBody(prefillDraft.body);
      setShowComposer(true);
      onClearPrefill();
    }
  }, [prefillDraft, onClearPrefill]);

  const filteredDiscussions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...discussions]
      .filter((d) => {
        if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
        if (!q) return true;
        return (
          d.title.toLowerCase().includes(q) ||
          d.body.toLowerCase().includes(q) ||
          d.authorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        const ta = a.updatedAt?.toMillis?.() ?? 0;
        const tb = b.updatedAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
  }, [discussions, topicFilter, search]);

  const activeThread = useMemo(
    () => discussions.find((d) => d.id === selectedId) || filteredDiscussions[0] || null,
    [discussions, selectedId, filteredDiscussions]
  );

  const activeThreadId = activeThread?.id ?? null;

  // Real-time listener for replies of active thread
  useEffect(() => {
    if (!activeThreadId) {
      setReplies([]);
      return;
    }
    const path = `discussions/${activeThreadId}/replies`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<DiscussionReply, 'id'>),
        }));
        setReplies(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [activeThreadId]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 4 || body.trim().length < 6) {
      setFormError('Tema keminde 4 hárip, tekst keminde 6 hárip bolıwı kerek.');
      return;
    }
    setCreating(true);
    try {
      const newId = await createDiscussionThread({
        profile,
        title,
        body,
        topic,
      });
      setTitle('');
      setBody('');
      setShowComposer(false);
      setSelectedId(newId);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Qátelik júz berdi.');
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || replyText.trim().length < 2 || sendingReply) return;
    setSendingReply(true);
    try {
      await addDiscussionReply({
        discussionId: activeThread.id,
        profile,
        body: replyText,
      });
      setReplyText('');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Óz ara pikir almasıw hám esaplar talqılawı
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Qıyın atestaciya sorawların birgelikte sheshiń, metodikalıq tájiriybe almasıń.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showComposer ? 'Formanı jabıw' : 'Jańa tema ashıw'}
        </button>
      </div>

      {/* New Thread Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreateThread}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Jańa soraw yamasa pikir qaldırıw</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tema atı
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mısalı: Parametrli kvadrat teńlemeni tez sheshiw usılı"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Bólim</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as DiscussionTopic)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
              >
                {Object.entries(DISCUSSION_TOPIC_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-medium text-slate-700">
                Masele shárti yamasa pikir
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {MATH_SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => setBody((prev) => prev + sym)}
                    className="w-6 h-6 text-xs font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              required
              rows={4}
              maxLength={2500}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Esaptıń shártin, ózińizdiń sheshim urınısıńızdı yamasa sorawıńızdı jazıń..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
            />
          </div>

          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Biykar etiw
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {creating ? 'Járiyalanbaqta...' : 'Járiyalaw'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              topicFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            Barlıǵı ({discussions.length})
          </button>
          {(Object.entries(DISCUSSION_TOPIC_LABELS) as [DiscussionTopic, string][]).map(
            ([key, lbl]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTopicFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  topicFilter === key
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {lbl}
              </button>
            )
          )}
        </div>

        <div className="relative w-full md:w-60 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Temalardan izlew..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
          />
        </div>
      </div>

      {/* Split Forum Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Thread List */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {filteredDiscussions.length > 0 ? (
            filteredDiscussions.map((item) => {
              const isSelected = activeThread?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-4 transition-colors block ${
                    isSelected ? 'bg-[#0F4C81]/[0.06]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                    <span className="truncate">
                      {DISCUSSION_TOPIC_LABELS[item.topic]} · {item.authorName}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.isPinned && (
                        <Pin className="w-3.5 h-3.5 text-[#0F4C81]" aria-label="Bekitilgen" />
                      )}
                      {item.isResolved && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600"
                          aria-label="Sheshildi"
                        />
                      )}
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>{formatTimestamp(item.updatedAt)}</span>
                    <span className="font-mono tabular-nums">
                      {item.replyCount} juwap
                    </span>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center">
              <MessageSquare className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">Házirshe temalar joq</p>
              <p className="text-xs text-slate-500 mt-1">
                Birinshi sorawdı yamasa metodikalıq pikirdi siz qaldırıń.
              </p>
            </div>
          )}
        </div>

        {/* Active Thread Detail + Live Replies */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          {activeThread ? (
            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 mb-2">
                  <span>
                    {DISCUSSION_TOPIC_LABELS[activeThread.topic]} · {activeThread.authorName}
                    {activeThread.authorRole === 'methodist' ? ' (Metodist)' : ''} ·{' '}
                    {formatTimestamp(activeThread.createdAt)}
                  </span>

                  <div className="flex items-center gap-3">
                    {isMethodist && (
                      <button
                        type="button"
                        onClick={() =>
                          togglePinDiscussion(activeThread.id, !activeThread.isPinned)
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F4C81] whitespace-nowrap"
                      >
                        <Pin className="w-3.5 h-3.5" />
                        {activeThread.isPinned ? 'Bekitiwdi alıw' : 'Joqarıǵa bekitiw'}
                      </button>
                    )}

                    {!activeThread.isResolved &&
                      (activeThread.authorId === profile.uid || isMethodist) && (
                        <button
                          type="button"
                          onClick={() => markDiscussionResolved(activeThread.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sheshildi dep belgilew
                        </button>
                      )}

                    {(activeThread.authorId === profile.uid || isMethodist) && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteDiscussionThread(activeThread.id);
                          setSelectedId(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Óshiriw
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{activeThread.title}</h2>
                {activeThread.isResolved && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Usı tema boyınsha juwap tabıldı hám sheshildi
                  </p>
                )}

                <p className="mt-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activeThread.body}
                </p>
              </div>

              {/* Replies List */}
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <h3 className="text-xs font-semibold text-slate-500">
                  Juwaplar hám pikirler ({replies.length})
                </h3>

                {replies.length > 0 ? (
                  <div className="space-y-3">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-4 rounded-lg border ${
                          rep.isVerifiedSolution
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
                          <span className="font-medium text-slate-900">
                            {rep.authorName}
                            {rep.authorRole === 'methodist' && (
                              <span className="ml-1.5 text-[#0F4C81] font-normal">· Metodist</span>
                            )}
                            <span className="ml-2 text-slate-400 font-normal">
                              {formatTimestamp(rep.createdAt)}
                            </span>
                          </span>

                          <div className="flex items-center gap-3">
                            {rep.isVerifiedSolution && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Metodist tastıyıqlaǵan sheshim
                              </span>
                            )}
                            {isMethodist && (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleVerifiedReply(
                                    activeThread.id,
                                    rep.id,
                                    !rep.isVerifiedSolution
                                  )
                                }
                                className="text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap"
                              >
                                {rep.isVerifiedSolution ? 'Tastıyıqtı alıw' : 'Sheshimdi tastıyıqlaw'}
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {rep.body}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Házirshe juwap jazılmaǵan. Óz sheshimińizdi yamasa pikirińizdi jazıń.
                  </p>
                )}

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="pt-2 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    {MATH_SYMBOLS.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setReplyText((prev) => prev + sym)}
                        className="w-6 h-6 text-xs font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Juwap yamasa túsindirme jazıń..."
                      className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || replyText.trim().length < 2}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-50 rounded-lg transition-colors self-end whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      Jiberiw
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-slate-500">
              Talqılawdı kóriw ushın shep tárepten temanı tańlań yamasa jańa tema ashıń.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
