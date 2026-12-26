import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import instance from '../axios';
import { Copy, Check, FileText, MessageSquare, List, Lock, Globe, Trash2, Edit3, Clock, AlertCircle, RefreshCw, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { demoForms } from '../utils/seedData';

const Dashboard = () => {
  const [forms, setForms] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [copiedFormId, setCopiedFormId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'published' | 'drafts'

  const buildShareUrl = (formId) => `${window.location.origin}/share/${formId}`;

  const copyShareLink = async (formId) => {
    const url = buildShareUrl(formId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedFormId(formId);
      setTimeout(() => setCopiedFormId(''), 1800);
    } catch (error) {
      console.error('Copy failed:', error);
      window.prompt('Copy this share link:', url);
    }
  };

  const deleteForm = async (formId, formName) => {
    const confirmed = window.confirm(`Delete form "${formName || formId}" and all associated responses? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await instance.delete(`/api/forms/${formId}`);
      setForms((prev) => prev.filter((form) => form._id !== formId));
    } catch (err) {
      console.error('Delete failed:', err);
      const status = err?.response?.status;
      const message = err?.response?.data?.error || err?.message || 'Unknown error';
      window.alert(`Unable to delete the form right now. ${status ? `(${status}) ` : ''}${message}`);
    }
  };

  const deleteDraft = async (draftKey, draftName) => {
    const confirmed = window.confirm(`Discard draft "${draftName || draftKey}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await instance.delete(`/api/drafts/${draftKey}`);
      setDrafts((prev) => prev.filter((d) => d.draftKey !== draftKey));
    } catch (err) {
      console.error('Delete draft failed:', err);
      window.alert('Could not discard this draft. Please try again.');
    }
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [formsRes, draftsRes] = await Promise.all([
        instance.get('/api/forms'),
        instance.get('/api/drafts').catch(() => ({ data: [] })),
      ]);
      setForms(formsRes.data || []);
      setDrafts(draftsRes.data || []);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err?.response?.data?.error || err?.message || 'Could not load your forms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSeedDemoData = async () => {
    setSeeding(true);
    try {
      for (const form of demoForms) {
        await instance.post('/api/forms', form);
      }
      const response = await instance.get('/api/forms');
      setForms(response.data);
      alert('Sample forms and responses loaded. Open any form to try the AI chat.');
    } catch (err) {
      console.error('Failed to seed demo data:', err);
      alert('Could not load sample forms: ' + (err?.response?.data?.error || err.message));
    } finally {
      setSeeding(false);
    }
  };

  const totalForms = forms.length;
  const totalDrafts = drafts.length;
  const totalResponses = forms.reduce((sum, form) => sum + (form.responseCount || 0), 0);
  const encryptedForms = forms.filter((form) => (form.privacyMode ?? 'encrypted') === 'encrypted').length;

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredForms = normalizedQuery
    ? forms.filter((form) => {
        const nameMatch = String(form.name || '').toLowerCase().includes(normalizedQuery);
        const idMatch = String(form._id || '').toLowerCase().includes(normalizedQuery);
        return nameMatch || idMatch;
      })
    : forms;

  const filteredDrafts = normalizedQuery
    ? drafts.filter((draft) => {
        const nameMatch = String(draft.name || '').toLowerCase().includes(normalizedQuery);
        const keyMatch = String(draft.draftKey || '').toLowerCase().includes(normalizedQuery);
        return nameMatch || keyMatch;
      })
    : drafts;

  return (
    <div className="flex h-screen bg-[#f5f5f0] text-[#1a1a1a] overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        {/* Top Header Console */}
        <div className="border-b border-[#1a1a1a] px-6 sm:px-8 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-crimson text-[40px] sm:text-[52px] leading-none italic">Dashboard</h1>
            <p className="mt-2 text-[9px] uppercase tracking-[1px] text-[#4a4a4a]">Forms, Drafts &amp; AI Analytics</p>
          </div>
          <Link
            to="/app/forms/new"
            className="inline-flex items-center justify-center border border-[#1a1a1a] bg-[#1a1a1a] text-white px-7 py-2.5 text-[10px] font-semibold uppercase tracking-[2px] shadow-[1px_1px_0px_0px_black] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
          >
            + New Form
          </Link>
        </div>

        {/* Security Subheader */}
        <div className="border-b border-[#1a1a1a] px-6 sm:px-8 py-2.5 text-[9px] uppercase tracking-[1.8px] text-[#4a4a4a] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span>Encrypted forms lock responses at rest. Sign in lets you view answers and run AI analysis.</span>
          <span className="font-mono-lite tabular-nums">{totalDrafts} Draft{totalDrafts === 1 ? '' : 's'} saved</span>
        </div>

        <div className="px-6 sm:px-10 pt-8 pb-10">
          {/* Hero Banner */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="text-[10px] uppercase tracking-[5px] text-[#4a4a4a]">Workspace</div>
              <div className="font-crimson text-[48px] sm:text-[72px] font-light tracking-[-2px] sm:tracking-[-3.6px] leading-tight">Your Forms</div>
              <div className="mt-4 border-l-2 border-[#1a1a1a] pl-6 text-[16px] sm:text-[18px] text-[#4a4a4a] max-w-[700px]">
                Build forms, finish saved drafts, share links, and ask AI questions about your responses.
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mt-8 border border-red-600 bg-red-50 p-6 flex items-start gap-4 text-[#1a1a1a]" role="alert">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="font-semibold text-[13px] uppercase tracking-[1px] text-red-900">Could not load your forms</div>
                <div className="mt-1 text-[13px] text-red-800">{error}</div>
                <button
                  type="button"
                  onClick={fetchAllData}
                  className="mt-3 inline-flex items-center gap-2 border border-red-700 bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[1px] text-red-900 hover:bg-red-100 transition-colors"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          )}

          {/* Stat Metrics Grid with Responsive Breakpoints */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#1a1a1a] bg-white">
            {[
              { label: 'Published Forms', value: totalForms.toLocaleString(), sub: 'Live & accepting responses', hint: 'Live' },
              { label: 'Drafts', value: totalDrafts.toLocaleString(), sub: 'Not published yet', hint: totalDrafts > 0 ? 'In progress' : 'None' },
              { label: 'Total Responses', value: totalResponses.toLocaleString(), sub: 'Across all forms', hint: `${forms.reduce((sum, form) => sum + (form.encryptedResponseCount || 0), 0)} Encrypted` },
              { label: 'Encrypted Forms', value: `${encryptedForms}/${totalForms || 0}`, sub: 'Protected with AES-256', hint: totalForms === 0 ? '—' : totalForms === encryptedForms ? 'All encrypted' : 'Mixed' },
            ].map((item, idx) => (
              <div
                key={item.label}
                className={`p-6 sm:p-8 border-[#1a1a1a] ${
                  idx !== 3 ? 'border-b sm:border-b-0' : ''
                } ${
                  idx % 2 === 0 ? 'sm:border-r' : ''
                } ${
                  idx < 2 ? 'lg:border-r' : ''
                } ${
                  idx === 2 ? 'lg:border-r' : ''
                }`}
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                  <span>{item.label}</span>
                  <span className="font-mono-lite">{item.hint}</span>
                </div>
                <div className="mt-6 font-crimson text-[32px] sm:text-[36px] tabular-nums">{item.value}</div>
                <div className="mt-2 text-[9px] uppercase tracking-[2.7px] text-[#4a4a4a]">{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Search & Filter Tabs */}
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full max-w-[520px]">
              <label htmlFor="dashboard-search-input" className="sr-only">
                Search forms and drafts
              </label>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="h-2.5 w-2.5 border border-[#1a1a1a]" />
              </div>
              <input
                id="dashboard-search-input"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-[#1a1a1a] bg-white py-2.5 pl-8 pr-8 text-[14px] text-[#1a1a1a] placeholder:text-[#525252] focus-visible:ring-2 focus-visible:ring-[#1a1a1a] focus-visible:outline-none"
                placeholder="Search by form name or ID..."
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4a4a4a] hover:text-[#1a1a1a]"
                  aria-label="Clear search query"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div role="tablist" aria-label="Filter forms" className="flex items-center border border-[#1a1a1a] bg-white p-1 shadow-[1px_1px_0px_0px_black]">
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'all'}
                onClick={() => setFilterTab('all')}
                className={`px-3 sm:px-4 py-1.5 text-[10px] uppercase tracking-[1.5px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a] ${
                  filterTab === 'all' ? 'bg-[#1a1a1a] text-white' : 'text-[#4a4a4a] hover:bg-[#f5f5f0]'
                }`}
              >
                All ({forms.length + drafts.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'published'}
                onClick={() => setFilterTab('published')}
                className={`px-3 sm:px-4 py-1.5 text-[10px] uppercase tracking-[1.5px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a] ${
                  filterTab === 'published' ? 'bg-[#1a1a1a] text-white' : 'text-[#4a4a4a] hover:bg-[#f5f5f0]'
                }`}
              >
                Published ({forms.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'drafts'}
                onClick={() => setFilterTab('drafts')}
                className={`px-3 sm:px-4 py-1.5 text-[10px] uppercase tracking-[1.5px] font-semibold transition-colors flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[#1a1a1a] ${
                  filterTab === 'drafts' ? 'bg-[#1a1a1a] text-white' : 'text-[#4a4a4a] hover:bg-[#f5f5f0]'
                }`}
              >
                <span>Drafts ({drafts.length})</span>
                {drafts.length > 0 && (
                  <span className={`inline-block w-2 h-2 ${filterTab === 'drafts' ? 'bg-amber-400' : 'bg-amber-600'}`} />
                )}
              </button>
            </div>
          </div>

          {normalizedQuery && (
            <div className="mt-3 text-[9px] uppercase tracking-[1px] text-[#4a4a4a]">
              Showing results for &ldquo;{searchTerm}&rdquo;: {filteredForms.length} published form{filteredForms.length === 1 ? '' : 's'}, {filteredDrafts.length} draft{filteredDrafts.length === 1 ? '' : 's'}
            </div>
          )}

          {/* DRAFTS SECTION (Shown when tab is 'all' or 'drafts') */}
          {(filterTab === 'all' || filterTab === 'drafts') && filteredDrafts.length > 0 && (
            <div className="mt-10 border border-[#1a1a1a] bg-white">
              <div className="flex items-center justify-between border-b border-[#1a1a1a] px-6 py-4 bg-[#faf9f5]">
                <div className="flex items-center gap-3">
                  <div className="font-crimson text-[24px]">Saved Drafts</div>
                  <span className="border border-[#1a1a1a] bg-amber-100 text-[#1a1a1a] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[1px]">
                    {filteredDrafts.length} Draft{filteredDrafts.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                  Not published yet
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 p-6 sm:p-8">
                {filteredDrafts.map((draft) => {
                  const isEncrypted = (draft.privacyMode ?? 'encrypted') === 'encrypted';
                  const dateStr = draft.updatedAt ? new Date(draft.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recently';

                  return (
                    <div key={draft._id || draft.draftKey} className="border border-dashed border-[#1a1a1a] bg-[#fcfcf9] p-6 shadow-[1px_1px_0px_0px_black] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-[#ecece0] pb-3">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-amber-700" />
                            <span className="text-[9px] uppercase tracking-[1.5px] font-semibold text-amber-800">Draft</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteDraft(draft.draftKey, draft.name)}
                            className="inline-flex h-7 w-7 items-center justify-center border border-[#1a1a1a]/30 hover:border-[#1a1a1a] hover:bg-red-50 text-[#1a1a1a] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                            aria-label={`Discard draft ${draft.name || draft.draftKey}`}
                            title="Discard draft"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          </button>
                        </div>

                        <div className="mt-4 font-crimson text-[22px] truncate" title={draft.name}>
                          {draft.name || 'Untitled Draft'}
                        </div>
                        <div className="mt-1 text-[9px] uppercase tracking-[1px] text-[#4a4a4a] truncate">
                          Saved {dateStr}
                        </div>

                        <div className="mt-4 grid grid-cols-2 border border-[#ecece0] bg-white p-3 text-center text-[10px]">
                          <div>
                            <div className="text-[9px] uppercase tracking-[1px] text-[#4a4a4a]">Fields</div>
                            <div className="mt-1 font-semibold text-[13px] tabular-nums">{draft.fieldsCount || 0}</div>
                          </div>
                          <div className="border-l border-[#ecece0]">
                            <div className="text-[9px] uppercase tracking-[1px] text-[#4a4a4a]">Security</div>
                            <div className="mt-1 font-semibold text-[13px] inline-flex items-center gap-1 justify-center">
                              {isEncrypted ? <><Lock className="h-3 w-3" /> Encrypted</> : <><Globe className="h-3 w-3" /> Standard</>}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6">
                        <Link
                          to={`/app/forms/new?draft=${draft.draftKey}`}
                          className="inline-flex w-full items-center justify-center gap-2 bg-[#1a1a1a] py-3 text-[10px] font-semibold uppercase tracking-[2px] text-white shadow-[1px_1px_0px_0px_black] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Continue Editing</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* LIVE FORMS SECTION (Shown when tab is 'all' or 'published') */}
          {(filterTab === 'all' || filterTab === 'published') && (
            <div className="mt-10 border border-[#1a1a1a] bg-white">
              <div className="flex items-center justify-between border-b border-[#1a1a1a] px-6 py-4">
                <div className="font-crimson text-[24px]">Published Forms</div>
                <div className="text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                  {filteredForms.length} Form{filteredForms.length === 1 ? '' : 's'}
                </div>
              </div>

              {loading ? (
                <div className="p-10 text-[12px] uppercase tracking-[2px] text-[#4a4a4a]">Loading forms...</div>
              ) : forms.length === 0 ? (
                <div className="p-8 sm:p-12 bg-[#f9f9f5]">
                  <div className="max-w-[720px]">
                    <h3 className="font-crimson text-[28px] sm:text-[30px] italic leading-none">No forms yet</h3>
                    <p className="mt-4 text-[13px] leading-6 text-[#4a4a4a]">
                      Create your first form from scratch, or load sample forms with example responses to try out the AI chat right away.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-4">
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedDemoData}
                        className="bg-[#1a1a1a] px-8 py-4 text-[10px] font-semibold uppercase tracking-[2px] text-white shadow-[1px_1px_0px_0px_black] hover:bg-[#333] transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                      >
                        {seeding ? 'Loading Sample Forms...' : 'Load Sample Forms'}
                      </button>
                      <Link
                        to="/app/forms/new"
                        className="border border-[#1a1a1a] px-8 py-4 text-[10px] font-semibold uppercase tracking-[2px] hover:bg-[#1a1a1a]/5 transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                      >
                        Create Blank Form
                      </Link>
                    </div>
                  </div>
                </div>
              ) : filteredForms.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="text-[12px] uppercase tracking-[2px] text-[#4a4a4a]">No published forms match &ldquo;{searchTerm}&rdquo;</div>
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="mt-4 border border-[#1a1a1a] px-5 py-2 text-[10px] uppercase tracking-[1px] font-semibold hover:bg-[#f5f5f0]"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 p-6 sm:p-8">
                  {filteredForms.map((form) => {
                    const isEncrypted = (form.privacyMode ?? 'encrypted') === 'encrypted';
                    return (
                      <div key={form._id} className="border border-[#1a1a1a] bg-[#f9f9f5] shadow-[1px_1px_0px_0px_black] flex flex-col justify-between">
                        <div>
                          <div className="border-b border-[#f0f0e8] p-6">
                            <div className="flex items-center justify-between">
                              <FileText className="h-4 w-4 text-[#1a1a1a]" />
                              <div className="flex items-center gap-2">
                                <div className="border px-2.5 py-0.5 text-[9px] uppercase tracking-[1.5px] font-semibold bg-emerald-50 text-emerald-900 border-emerald-700">Live</div>
                                <Link
                                  to={`/app/forms/${form._id}/edit`}
                                  className="inline-flex h-7 w-7 items-center justify-center border border-[#1a1a1a] bg-[#f5f5f0] hover:bg-white focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                  aria-label={`Edit ${form.name}`}
                                  title="Edit form structure"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => deleteForm(form._id, form.name)}
                                  className="inline-flex h-7 w-7 items-center justify-center border border-[#1a1a1a] bg-[#f5f5f0] hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                  aria-label={`Delete ${form.name}`}
                                  title="Delete form"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                                </button>
                              </div>
                            </div>
                            <div className="mt-6 font-crimson text-[24px] truncate" title={form.name}>{form.name}</div>
                            <div className="mt-2 text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                              {form.updatedAt ? new Date(form.updatedAt).toLocaleDateString() : 'Active'}
                            </div>
                          </div>

                          <div className="border-b border-[#f0f0e8] px-6 py-4">
                            <div className="grid grid-cols-3 text-center">
                              <div>
                                <div className="flex flex-col items-center gap-1.5">
                                  <MessageSquare className="h-3 w-3 text-[#4a4a4a]" />
                                  <div className="text-[9px] uppercase tracking-[0.9px] text-[#4a4a4a]">Responses</div>
                                </div>
                                <div className="mt-1 font-semibold text-[13px] tabular-nums">{form.responseCount || 0}</div>
                              </div>
                              <div>
                                <div className="flex flex-col items-center gap-1.5">
                                  <List className="h-3 w-3 text-[#4a4a4a]" />
                                  <div className="text-[9px] uppercase tracking-[0.9px] text-[#4a4a4a]">Fields</div>
                                </div>
                                <div className="mt-1 font-semibold text-[13px] tabular-nums">{form.fields?.length || 0}</div>
                              </div>
                              <div>
                                <div className="flex flex-col items-center gap-1.5">
                                  {isEncrypted ? <Lock className="h-3 w-3 text-[#4a4a4a]" /> : <Globe className="h-3 w-3 text-[#4a4a4a]" />}
                                  <div className="text-[9px] uppercase tracking-[0.9px] text-[#4a4a4a]">Security</div>
                                </div>
                                <div className="mt-1 font-semibold text-[12px]">{isEncrypted ? 'Encrypted' : 'Standard'}</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-white/50">
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                to={`/app/forms/${form._id}`}
                                className="inline-flex w-full items-center justify-center bg-[#1a1a1a] py-2.5 text-[10px] uppercase tracking-[2px] text-white shadow-[1px_1px_0px_0px_black] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                              >
                                Ask AI &amp; Data
                              </Link>
                              <Link
                                to={`/app/forms/${form._id}/edit`}
                                className="inline-flex w-full items-center justify-center border border-[#1a1a1a] bg-white py-2.5 text-[10px] uppercase tracking-[2px] shadow-[1px_1px_0px_0px_black] hover:bg-[#f5f5f0] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                              >
                                Edit Form
                              </Link>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyShareLink(form._id)}
                              className="inline-flex w-full items-center justify-center gap-2 border border-[#1a1a1a] bg-[#f5f5f0] py-2 text-[10px] uppercase tracking-[2px] hover:bg-white transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                            >
                              {copiedFormId === form._id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                              <span>{copiedFormId === form._id ? 'Link Copied' : 'Copy Share Link'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Empty state when filtering drafts tab and no drafts exist */}
          {filterTab === 'drafts' && drafts.length === 0 && (
            <div className="mt-10 border border-[#1a1a1a] bg-white p-12 text-center">
              <h3 className="font-crimson text-[28px] italic">No saved drafts</h3>
              <p className="mt-3 text-[13px] text-[#4a4a4a]">All of your drafts have been published or discarded.</p>
              <Link
                to="/app/forms/new"
                className="mt-6 inline-flex bg-[#1a1a1a] px-8 py-3 text-[10px] font-semibold uppercase tracking-[2px] text-white focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
              >
                Create New Form
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
