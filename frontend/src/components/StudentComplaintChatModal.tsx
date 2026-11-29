import React, { useState, useEffect } from 'react';
import { studentApi } from '../services/api';
import { 
  MessageSquare, 
  Send, 
  X, 
  CheckCircle2, 
  Clock, 
  Loader2, 
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface Complaint {
  id: string;
  courseId: string | null;
  subject: string;
  message: string;
  status: 'PENDING' | 'RESOLVED';
  adminReply?: string | null;
  repliedAt?: string | null;
  createdAt: string;
}

interface StudentComplaintChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses?: any[];
}

export const StudentComplaintChatModal: React.FC<StudentComplaintChatModalProps> = ({
  isOpen,
  onClose,
  courses = []
}) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'NEW' | 'HISTORY'>('NEW');

  // Form states
  const [courseId, setCourseId] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadComplaints();
    }
  }, [isOpen]);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const list = await studentApi.getComplaints();
      setComplaints(list || []);
      if (list && list.length > 0 && activeTab === 'NEW' && !subject && !message) {
        // keep NEW as default
      }
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setErrorMsg('እባክዎ የርዕስና የመልዕክት ሳጥኑን ይሙሉ (Please enter both subject and message)');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await studentApi.submitComplaint({
        courseId: courseId || undefined,
        subject: subject.trim(),
        message: message.trim()
      });
      setSuccessMsg('አቤቱታዎ / ጥያቄዎ በተሳካ ሁኔታ ለአስተዳዳሪው ደርሷል! (Complaint submitted successfully)');
      setSubject('');
      setMessage('');
      setCourseId('');
      await loadComplaints();
      setTimeout(() => {
        setSuccessMsg(null);
        setActiveTab('HISTORY');
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'አቤቱታውን መላክ አልተቻለም');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-[95vw] max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-[#0f172a] text-white p-4 sm:p-5 flex items-center justify-between border-b-2 border-gold-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-gold-500/60 flex items-center justify-center text-gold-400 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base tracking-wide font-['Noto_Sans_Ethiopic']">
                የተማሪዎች አቤቱታና የድጋፍ ሳጥን
              </h3>
              <p className="text-[11px] text-slate-300">
                Student Complaint & Direct Support Desk
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers: Submit New vs My History */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-1.5 gap-2">
          <button
            onClick={() => setActiveTab('NEW')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'NEW'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>አዲስ አቤቱታ ላክ (New)</span>
          </button>

          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'HISTORY'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>የቀደሙ መልዕክቶች ({complaints.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'NEW' ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  የትምህርት ዓይነት (Course - Optional):
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-gold-500/50"
                >
                  <option value="">-- ጠቅላላ ጉዳይ (General Inquiry / All) --</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nameAmharic || c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  የአቤቱታው ርዕስ (Subject):
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="ለምሳሌ፡ የውጤት ቅሬታ፣ የፋይል ማውረድ ችግር..."
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  የአቤቱታው ዝርዝር መልዕክት (Message Details):
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="እባክዎ ያለዎትን ቅሬታ ወይም ጥያቄ በግልጽ እዚህ ይግለጹ..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-600 text-gold-400 dark:text-navy-950 font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{submitting ? 'በመላክ ላይ...' : 'አቤቱታውን ላክ (Submit Complaint)'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-gold-500" />
                  <span className="text-xs">መልዕክቶችን በመጫን ላይ...</span>
                </div>
              ) : complaints.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <HelpCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">ምንም የተላከ አቤቱታ የለም (No submitted complaints found).</p>
                </div>
              ) : (
                complaints.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-xs sm:text-sm text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic'] truncate">
                        {item.subject}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        item.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                      }`}>
                        {item.status === 'RESOLVED' ? 'ተፈትቷል (RESOLVED)' : 'በመጠባበቅ ላይ (PENDING)'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-white dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      {item.message}
                    </p>

                    {item.adminReply && (
                      <div className="p-2.5 rounded-xl bg-gold-50/80 dark:bg-slate-800/80 border border-gold-300/60 dark:border-gold-500/40 text-xs">
                        <div className="flex items-center gap-1.5 text-gold-800 dark:text-gold-400 font-bold mb-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>የአስተዳዳሪው ምላሽ (Admin Reply):</span>
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                          {item.adminReply}
                        </p>
                      </div>
                    )}

                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>የተላከበት ቀን: {new Date(item.createdAt).toLocaleDateString('am-ET')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentComplaintChatModal;