import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import instance from '../axios';
import { ArrowDown, ArrowUp, Copy, Trash2, AlertCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';

function toFieldKey(input, fallback) {
    const base = String(input ?? '').trim();
    if (!base) return fallback;
    const key = base
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return key || fallback;
}

const PRIVACY_BY_TYPE = {
    text: 'redacted_analyzable',
    textarea: 'redacted_analyzable',
    number: 'analyzable',
    email: 'derived',
    tel: 'derived',
    date: 'derived',
    enum: 'analyzable',
    boolean: 'analyzable',
};

const PRIVACY_LABELS = {
    private: 'Private (Hidden from AI)',
    derived: 'Summary info only',
    redacted_analyzable: 'Redacted for AI',
    analyzable: 'Full text to AI',
};

const PRIVACY_DESCRIPTIONS = {
    private: 'Never sent to AI analysis.',
    derived: 'AI only sees safe metadata (email domain, phone country code, or date year/month), not the full answer.',
    redacted_analyzable: 'Emails, phone numbers, and long ID numbers are masked before AI sees the text.',
    analyzable: 'Full answer is included in AI search and summaries. Best for non-sensitive fields.',
};

const createEmptyField = (required = false) => ({
    label: '',
    type: 'text',
    required,
    description: '',
    privacy: getDefaultPrivacy('text'),
    optionsText: '',
    validation: { min: '', max: '', minLength: '', maxLength: '', pattern: '' },
});

function normalizeDraftField(field, index) {
    const baseField = createEmptyField(index === 0);
    return {
        ...baseField,
        ...field,
        type: field?.type || baseField.type,
        privacy: field?.type === 'section'
            ? undefined
            : field?.privacy || getDefaultPrivacy(field?.type || baseField.type),
        optionsText: field?.optionsText || (Array.isArray(field?.config?.options) ? field.config.options.join('\n') : ''),
        validation: {
            min: field?.validation?.min ?? field?.config?.validation?.min ?? '',
            max: field?.validation?.max ?? field?.config?.validation?.max ?? '',
            minLength: field?.validation?.minLength ?? field?.config?.validation?.minLength ?? '',
            maxLength: field?.validation?.maxLength ?? field?.config?.validation?.maxLength ?? '',
            pattern: field?.validation?.pattern ?? field?.config?.validation?.pattern ?? '',
        },
    };
}

function getDefaultPrivacy(type) {
    return PRIVACY_BY_TYPE[type] || 'private';
}

const CreateForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const draftKey = searchParams.get('draft') || 'create-form';
    const draftStorageKey = `cipherform:create_form_draft:${draftKey}`;
    const isEditMode = Boolean(id);

    const [name, setName] = useState('');
    const [privacyMode, setPrivacyMode] = useState('encrypted');
    const [fields, setFields] = useState([createEmptyField(true)]);
    const [loading, setLoading] = useState(false);
    const [createdForm, setCreatedForm] = useState(null);
    const [copied, setCopied] = useState(false);
    const [draftStatus, setDraftStatus] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const buildShareUrl = (formId) => `${window.location.origin}/share/${formId}`;

    const copyShareLink = async (formId) => {
        const url = buildShareUrl(formId);
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error('Copy failed:', err);
            window.prompt('Copy this share link:', url);
        }
    };

    useEffect(() => {
        if (isEditMode) {
            const fetchExistingForm = async () => {
                try {
                    setLoading(true);
                    setErrorMsg('');
                    const response = await instance.get(`/api/forms/${id}/admin`);
                    const form = response.data;
                    setName(form.name || '');
                    setPrivacyMode(form.privacyMode || 'encrypted');
                    if (Array.isArray(form.fields) && form.fields.length > 0) {
                        setFields(form.fields.map(normalizeDraftField));
                    }
                    setCreatedForm(form);
                    setDraftStatus('Loaded for editing');
                } catch (err) {
                    console.error('Unable to fetch form for editing:', err);
                    setErrorMsg('Could not load this form. Check the link or return to the dashboard.');
                } finally {
                    setLoading(false);
                }
            };
            fetchExistingForm();
            return;
        }

        const restoreDraft = async () => {
            try {
                const response = await instance.get(`/api/drafts/${draftKey}`);
                const draft = response.data;
                if (typeof draft?.name === 'string') setName(draft.name);
                if (draft?.privacyMode === 'encrypted' || draft?.privacyMode === 'none') {
                    setPrivacyMode(draft.privacyMode);
                }
                if (Array.isArray(draft?.fields) && draft.fields.length > 0) {
                    setFields(draft.fields.map(normalizeDraftField));
                }
                window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
                setDraftStatus('Draft restored from cloud');
                return;
            } catch (err) {
                if (err?.response?.status && err.response.status !== 404) {
                    console.error('Unable to restore remote draft:', err);
                }
            }

            try {
                const rawDraft = window.localStorage.getItem(draftStorageKey);
                if (!rawDraft) return;
                const draft = JSON.parse(rawDraft);
                if (typeof draft?.name === 'string') setName(draft.name);
                if (draft?.privacyMode === 'encrypted' || draft?.privacyMode === 'none') {
                    setPrivacyMode(draft.privacyMode);
                }
                if (Array.isArray(draft?.fields) && draft.fields.length > 0) {
                    setFields(draft.fields.map(normalizeDraftField));
                }
                setDraftStatus('Draft restored from this browser');
            } catch (err) {
                console.error('Unable to restore local draft:', err);
            }
        };

        restoreDraft();
    }, [id, isEditMode, draftKey, draftStorageKey]);

    const handleAddField = () => {
        setFields([
            ...fields,
            createEmptyField(false),
        ]);
    };

    const handleRemoveField = (index) => {
        const newFields = fields.filter((_, i) => i !== index);
        setFields(newFields);
    };

    const handleDuplicateField = (index) => {
        const newFields = [...fields];
        const clone = {
            ...newFields[index],
            label: `${newFields[index].label || 'Question'} (copy)`,
        };
        newFields.splice(index + 1, 0, clone);
        setFields(newFields);
    };

    const moveField = (fromIndex, toIndex) => {
        if (toIndex < 0 || toIndex >= fields.length) return;
        const newFields = [...fields];
        const [moved] = newFields.splice(fromIndex, 1);
        newFields.splice(toIndex, 0, moved);
        setFields(newFields);
    };

    const handleFieldChange = (index, key, value) => {
        const newFields = [...fields];
        newFields[index][key] = value;
        setFields(newFields);
    };

    const handleValidationChange = (index, key, value) => {
        const newFields = [...fields];
        newFields[index].validation = {
            ...(newFields[index].validation || {}),
            [key]: value,
        };
        setFields(newFields);
    };

    const handleTypeChange = (index, nextType) => {
        const newFields = [...fields];
        const current = newFields[index];
        const defaultValidation = { min: '', max: '', minLength: '', maxLength: '', pattern: '' };
        let nextValidation = { ...(current.validation || defaultValidation) };

        if (nextType === 'email' && !nextValidation.pattern) {
            nextValidation.pattern = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$';
        }
        if (nextType === 'tel' && !nextValidation.pattern) {
            nextValidation.pattern = '^\\+?[0-9\\s()-]{7,20}$';
        }
        if (nextType === 'section') {
            nextValidation = defaultValidation;
        }

        newFields[index] = {
            ...current,
            type: nextType,
            required: nextType === 'section' ? false : current.required,
            privacy: nextType === 'section' ? undefined : getDefaultPrivacy(nextType),
            optionsText: nextType === 'enum' ? current.optionsText : '',
            validation: nextValidation,
        };
        setFields(newFields);
    };

    const cacheDraft = async () => {
        if (isEditMode) {
            setDraftStatus('Editing published form. Click Save Changes to apply.');
            return;
        }
        const draftPayload = {
            name,
            privacyMode,
            fields,
        };

        try {
            window.localStorage.setItem(draftStorageKey, JSON.stringify(draftPayload));
            await instance.put(`/api/drafts/${draftKey}`, draftPayload);
            setDraftStatus('Draft saved to cloud');
        } catch (err) {
            console.error('Unable to cache draft remotely:', err);
            setDraftStatus('Draft saved to this browser only');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        try {
            const fieldsPayload = fields.map((field, index) => {
                const label = String(field.label ?? '').trim();
                const type = String(field.type ?? '').trim() || 'text';
                if (type !== 'section' && !label) {
                    throw new Error(`Please add a question label for field ${index + 1}.`);
                }
                const key = String(field.key ?? '').trim() || toFieldKey(label, `field_${index + 1}`);

                let config;
                if (type === 'enum') {
                    const options = String(field.optionsText ?? '')
                        .split('\n')
                        .map((opt) => opt.trim())
                        .filter(Boolean);
                    if (options.length === 0) {
                        throw new Error(`Dropdown "${label || key}" needs at least one option.`);
                    }
                    config = { options };
                } else {
                    const validation = field.validation || {};
                    const hasValidation = Object.values(validation).some((v) => String(v ?? '').trim() !== '');
                    if (hasValidation) {
                        config = {
                            validation: {
                                min: validation.min !== '' ? Number(validation.min) : undefined,
                                max: validation.max !== '' ? Number(validation.max) : undefined,
                                minLength: validation.minLength !== '' ? Number(validation.minLength) : undefined,
                                maxLength: validation.maxLength !== '' ? Number(validation.maxLength) : undefined,
                                pattern: validation.pattern ? String(validation.pattern) : undefined,
                            },
                        };
                    }
                }

                if (type === 'email' && !config?.validation?.pattern) {
                    config = {
                        ...(config || {}),
                        validation: {
                            ...(config?.validation || {}),
                            pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
                        },
                    };
                }

                if (type === 'tel' && !config?.validation?.pattern) {
                    config = {
                        ...(config || {}),
                        validation: {
                            ...(config?.validation || {}),
                            pattern: '^\\+?[0-9\\s()-]{7,20}$',
                        },
                    };
                }

                return {
                    key,
                    label: label || key,
                    type,
                    required: Boolean(field.required),
                    description: field.description || undefined,
                    privacy: type === 'section' ? undefined : field.privacy || getDefaultPrivacy(type),
                    config,
                };
            });

            if (isEditMode) {
                const response = await instance.put(`/api/forms/${id}`, {
                    name,
                    privacyMode,
                    fields: fieldsPayload,
                });
                setCreatedForm(response.data);
                setDraftStatus('Changes saved');
            } else {
                const response = await instance.post('/api/forms', {
                    name,
                    privacyMode,
                    fields: fieldsPayload,
                });
                window.localStorage.removeItem(draftStorageKey);
                try {
                    await instance.delete(`/api/drafts/${draftKey}`);
                } catch (err) {
                    console.error('Unable to clear remote draft:', err);
                }
                setDraftStatus('');
                setCreatedForm(response.data);
            }
        } catch (err) {
            console.error('Error saving form:', err);
            setErrorMsg(err?.response?.data?.error || err?.message || 'Could not save your form. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen overflow-hidden bg-[#f5f5f0] text-[#1a1a1a]">
            <form onSubmit={handleSubmit} className="flex h-full">
                <Sidebar />

                <main className="flex min-w-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 sm:px-12 py-8 sm:py-12">
                        <div className="text-[10px] uppercase tracking-[4px] text-[#4a4a4a]">
                            {isEditMode ? 'Edit Form' : 'New Form'}
                        </div>
                        <h1 className="font-crimson text-[48px] sm:text-[72px] uppercase tracking-[-2.5px] sm:tracking-[-3.6px] leading-none mt-2">
                            {isEditMode ? <>Edit<br />Form</> : <>Create<br />Form</>}
                        </h1>
                        <div className="mt-6 border-l-2 border-[#1a1a1a] pl-6 text-[16px] sm:text-[18px] font-light leading-[28px] text-[#4a4a4a] max-w-[680px]">
                            {isEditMode
                                ? 'Update your form title, privacy settings, and questions.'
                                : 'Add questions, choose what AI can see for each field, and publish to get a shareable link.'}
                        </div>

                        {errorMsg && (
                            <div className="mt-8 border border-red-600 bg-red-50 p-6 flex items-start gap-4 text-[#1a1a1a]" role="alert">
                                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-semibold text-[12px] uppercase tracking-[1px] text-red-900">Please fix this before saving</div>
                                    <div className="mt-1 text-[13px] text-red-800">{errorMsg}</div>
                                </div>
                            </div>
                        )}

                        <section className="mt-12 sm:mt-16">
                            <div className="border-b border-[#1a1a1a] pb-2">
                                <div className="flex items-baseline gap-4 font-crimson uppercase">
                                    <div className="text-[24px]">01</div>
                                    <div className="text-[28px] sm:text-[30px] tracking-[-1.5px]">Form Details</div>
                                </div>
                            </div>
                            <div className="mt-6">
                                <label htmlFor="form-name-input" className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                    Form Name *
                                </label>
                                <div className="mt-2 border border-[#1a1a1a] p-4 bg-white font-sans text-[16px] font-medium focus-within:ring-2 focus-within:ring-[#1a1a1a]">
                                    <input
                                        id="form-name-input"
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Customer Feedback Survey"
                                        className="w-full bg-transparent font-sans text-[16px] outline-none placeholder:text-[#525252]"
                                        required
                                        aria-required="true"
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="mt-12 sm:mt-16">
                            <div className="border-b border-[#1a1a1a] pb-2">
                                <div className="flex items-baseline gap-4 font-crimson uppercase">
                                    <div className="text-[24px]">02</div>
                                    <div className="text-[28px] sm:text-[30px] tracking-[-1.5px]">Privacy &amp; Encryption</div>
                                </div>
                            </div>
                            {createdForm?._id && (
                                <div className="mt-6 border border-[#1a1a1a] bg-[#f9f9f5] p-5">
                                    <div className="text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                        {isEditMode ? 'Share Link' : 'Form Published — Share This Link'}
                                    </div>
                                    <div className="mt-2 border border-[#1a1a1a] bg-white px-4 py-3 text-[12px] break-all">
                                        {buildShareUrl(createdForm._id)}
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() => copyShareLink(createdForm._id)}
                                            className="border border-[#1a1a1a] bg-white px-4 py-2 text-[10px] uppercase tracking-[1px] font-semibold hover:bg-[#f5f5f0] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                        >
                                            {copied ? 'Link Copied' : 'Copy Share Link'}
                                        </button>
                                        <a
                                            href={buildShareUrl(createdForm._id)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="bg-[#1a1a1a] px-4 py-2 text-[10px] uppercase tracking-[1px] font-semibold text-[#f5f5f0] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                        >
                                            Open Public Form
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/app')}
                                            className="border border-[#1a1a1a] bg-white px-4 py-2 text-[10px] uppercase tracking-[1px] font-semibold hover:bg-[#f5f5f0] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                        >
                                            Back to Dashboard
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="mt-6">
                                <label htmlFor="form-privacy-select" className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                    Storage Security
                                </label>
                                <div className="mt-2 border border-[#1a1a1a] bg-white focus-within:ring-2 focus-within:ring-[#1a1a1a]">
                                    <select
                                        id="form-privacy-select"
                                        value={privacyMode}
                                        onChange={(e) => setPrivacyMode(e.target.value)}
                                        className="w-full bg-transparent p-4 font-sans text-[14px] font-medium outline-none cursor-pointer"
                                    >
                                        <option value="encrypted">Encrypted (AES-256-GCM) — Recommended</option>
                                        <option value="none">Standard (Not encrypted)</option>
                                    </select>
                                </div>
                                <div className="mt-4 bg-[#1a1a1a] px-6 py-4 text-[12px] leading-5 text-[#f5f5f0]">
                                    {privacyMode === 'encrypted'
                                        ? 'Responses are encrypted before saving to the database. You can still view decrypted responses and run AI analysis here while signed in.'
                                        : 'Responses are saved without encryption. Use Encrypted mode for any sensitive or personal information.'}
                                </div>
                            </div>
                        </section>

                        <section className="mt-12 sm:mt-16 pb-16">
                            <div className="border-b border-[#1a1a1a] pb-2">
                                <div className="flex items-baseline gap-4 font-crimson uppercase">
                                    <div className="text-[24px]">03</div>
                                    <div className="text-[28px] sm:text-[30px] tracking-[-1.5px]">Questions</div>
                                </div>
                            </div>

                            <div className="mt-8 space-y-8">
                                {fields.map((field, index) => (
                                    <div key={index} className="relative border border-[#1a1a1a] bg-white p-6 sm:p-8 shadow-[1px_1px_0px_0px_#1a1a1a]">
                                        <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-6">
                                            <div>
                                                <label htmlFor={`field-label-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                    Question Label *
                                                </label>
                                                <div className="mt-2 border-b border-[#1a1a1a] pb-2 font-sans text-[15px] font-medium">
                                                    <input
                                                        id={`field-label-${index}`}
                                                        type="text"
                                                        value={field.label}
                                                        onChange={(e) => handleFieldChange(index, 'label', e.target.value)}
                                                        placeholder="How satisfied are you with our service?"
                                                        className="w-full bg-transparent font-sans text-[15px] outline-none placeholder:text-[#525252]"
                                                        required={field.type !== 'section'}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label htmlFor={`field-type-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                    Answer Type
                                                </label>
                                                <div className="mt-2 border border-[#1a1a1a] px-3 py-2 text-[12px] uppercase tracking-[1.2px] focus-within:ring-2 focus-within:ring-[#1a1a1a]">
                                                    <select
                                                        id={`field-type-${index}`}
                                                        value={field.type}
                                                        onChange={(e) => handleTypeChange(index, e.target.value)}
                                                        className="w-full bg-transparent outline-none cursor-pointer"
                                                    >
                                                        <option value="text">Short Answer</option>
                                                        <option value="textarea">Paragraph</option>
                                                        <option value="number">Number</option>
                                                        <option value="email">Email</option>
                                                        <option value="tel">Phone</option>
                                                        <option value="date">Date</option>
                                                        <option value="enum">Dropdown</option>
                                                        <option value="boolean">Yes/No</option>
                                                        <option value="section">Section Header</option>
                                                    </select>
                                                </div>
                                                {field.type !== 'section' && (
                                                    <div className="mt-3">
                                                        <label htmlFor={`field-privacy-${index}`} className="block text-[9px] uppercase tracking-[0.9px] text-[#4a4a4a] mb-1">
                                                            AI Privacy
                                                        </label>
                                                        <div className="border border-[#1a1a1a] px-2 py-1 focus-within:ring-2 focus-within:ring-[#1a1a1a]">
                                                            <select
                                                                id={`field-privacy-${index}`}
                                                                value={field.privacy || getDefaultPrivacy(field.type)}
                                                                onChange={(e) => handleFieldChange(index, 'privacy', e.target.value)}
                                                                className="w-full bg-transparent text-[10px] uppercase tracking-[0.8px] outline-none cursor-pointer"
                                                            >
                                                                <option value="private">Private (Hidden)</option>
                                                                <option value="redacted_analyzable">Redacted for AI</option>
                                                                <option value="derived">Summary Info Only</option>
                                                                <option value="analyzable">Full Text to AI</option>
                                                            </select>
                                                        </div>
                                                        <div className="mt-1.5 text-[10px] leading-[1.4] text-[#4a4a4a]">
                                                            {PRIVACY_DESCRIPTIONS[field.privacy || getDefaultPrivacy(field.type)]}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {field.type === 'enum' && (
                                            <div className="mt-6">
                                                <label htmlFor={`field-options-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                    Dropdown Options (one per line) *
                                                </label>
                                                <textarea
                                                    id={`field-options-${index}`}
                                                    value={field.optionsText || ''}
                                                    onChange={(e) => handleFieldChange(index, 'optionsText', e.target.value)}
                                                    className="mt-2 w-full border border-[#1a1a1a] bg-transparent p-3 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    rows={4}
                                                    placeholder={'Option A\nOption B\nOption C'}
                                                />
                                            </div>
                                        )}

                                        {(field.type === 'number' || field.type === 'date') && (
                                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label htmlFor={`field-min-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                        {field.type === 'number' ? 'Minimum Value' : 'Earliest Date'}
                                                    </label>
                                                    <input
                                                        id={`field-min-${index}`}
                                                        type={field.type === 'number' ? 'number' : 'date'}
                                                        value={field.validation?.min ?? ''}
                                                        onChange={(e) => handleValidationChange(index, 'min', e.target.value)}
                                                        className="mt-2 w-full border border-[#1a1a1a] bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor={`field-max-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                        {field.type === 'number' ? 'Maximum Value' : 'Latest Date'}
                                                    </label>
                                                    <input
                                                        id={`field-max-${index}`}
                                                        type={field.type === 'number' ? 'number' : 'date'}
                                                        value={field.validation?.max ?? ''}
                                                        onChange={(e) => handleValidationChange(index, 'max', e.target.value)}
                                                        className="mt-2 w-full border border-[#1a1a1a] bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {(field.type === 'text' || field.type === 'textarea' || field.type === 'email' || field.type === 'tel') && (
                                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                <div>
                                                    <label htmlFor={`field-minlen-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                        Min Length
                                                    </label>
                                                    <input
                                                        id={`field-minlen-${index}`}
                                                        type="number"
                                                        min="0"
                                                        value={field.validation?.minLength ?? ''}
                                                        onChange={(e) => handleValidationChange(index, 'minLength', e.target.value)}
                                                        className="mt-2 w-full border border-[#1a1a1a] bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor={`field-maxlen-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                        Max Length
                                                    </label>
                                                    <input
                                                        id={`field-maxlen-${index}`}
                                                        type="number"
                                                        min="0"
                                                        value={field.validation?.maxLength ?? ''}
                                                        onChange={(e) => handleValidationChange(index, 'maxLength', e.target.value)}
                                                        className="mt-2 w-full border border-[#1a1a1a] bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor={`field-pat-${index}`} className="block text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
                                                        Custom Format (Regex)
                                                    </label>
                                                    <input
                                                        id={`field-pat-${index}`}
                                                        type="text"
                                                        value={field.validation?.pattern ?? ''}
                                                        onChange={(e) => handleValidationChange(index, 'pattern', e.target.value)}
                                                        className="mt-2 w-full border border-[#1a1a1a] bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                        placeholder={field.type === 'email' ? 'Email regex preset' : field.type === 'tel' ? 'Phone regex preset' : 'Optional'}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-6 flex items-center justify-between border-t border-[#1a1a1a]/10 pt-4">
                                            <label className="flex items-center gap-2 text-[10px] uppercase tracking-[1px] text-[#4a4a4a] cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(field.required)}
                                                    onChange={(e) => handleFieldChange(index, 'required', e.target.checked)}
                                                    className="h-3.5 w-3.5 focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    disabled={field.type === 'section'}
                                                />
                                                Required question
                                            </label>
                                            <div className="flex items-center gap-2 sm:gap-3 text-[#1a1a1a]">
                                                <button
                                                    type="button"
                                                    onClick={() => moveField(index, index - 1)}
                                                    disabled={index === 0}
                                                    className="p-1.5 border border-[#1a1a1a]/20 hover:border-[#1a1a1a] disabled:opacity-30 disabled:pointer-events-none transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    aria-label={`Move field ${index + 1} up`}
                                                    title="Move Up"
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => moveField(index, index + 1)}
                                                    disabled={index === fields.length - 1}
                                                    className="p-1.5 border border-[#1a1a1a]/20 hover:border-[#1a1a1a] disabled:opacity-30 disabled:pointer-events-none transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    aria-label={`Move field ${index + 1} down`}
                                                    title="Move Down"
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDuplicateField(index)}
                                                    className="p-1.5 border border-[#1a1a1a]/20 hover:border-[#1a1a1a] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                                    aria-label={`Duplicate field ${index + 1}`}
                                                    title="Duplicate Field"
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </button>
                                                {fields.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveField(index)}
                                                        className="p-1.5 border border-red-200 hover:border-red-600 hover:bg-red-50 text-red-600 transition-colors focus-visible:ring-2 focus-visible:ring-red-600"
                                                        aria-label={`Delete field ${index + 1}`}
                                                        title="Delete Field"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={handleAddField}
                                className="mt-8 border border-dashed border-[#1a1a1a] bg-white px-8 sm:px-12 py-4 text-[10px] font-semibold uppercase tracking-[2px] hover:bg-[#1a1a1a]/5 transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                            >
                                + Add Question
                            </button>
                        </section>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="border-t border-[#1a1a1a] bg-[#f5f5f0] px-6 sm:px-12 py-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="text-[9px] uppercase tracking-[0.9px] text-[#4a4a4a]">Status:</div>
                                <div className="text-[10px] font-semibold uppercase tracking-[1px]">
                                    {isEditMode ? 'Published (Editing)' : createdForm?._id ? 'Published' : 'Unsaved Draft'}
                                </div>
                                {draftStatus && (
                                    <div className="mt-1 text-[9px] uppercase tracking-[0.9px] text-emerald-800 font-medium">{draftStatus}</div>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {!isEditMode && (
                                    <button
                                        type="button"
                                        onClick={cacheDraft}
                                        className="border border-[#1a1a1a] bg-white px-6 sm:px-8 py-3 text-[10px] font-semibold uppercase tracking-[1.5px] hover:bg-[#f5f5f0] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                    >
                                        Save Draft
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-[#1a1a1a] px-8 sm:px-12 py-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#f5f5f0] shadow-[1px_1px_0px_0px_#1a1a1a] hover:bg-[#333] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                                >
                                    {loading ? (isEditMode ? 'Saving Changes...' : 'Publishing...') : (isEditMode ? 'Save Changes' : 'Publish Form')}
                                </button>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Right Side Live Blueprint Preview */}
                <aside className="hidden h-full w-[450px] shrink-0 flex-col bg-[#1a1a1a] text-[#f5f5f0] lg:flex border-l border-[#1a1a1a]">
                    <div className="min-h-0 flex-1 overflow-y-auto p-12">
                        <div className="border-b border-white/20 pb-8">
                            <div className="font-crimson text-[36px] uppercase tracking-[-1.8px] leading-tight break-words">{name || 'Untitled Form'}</div>
                            <div className="mt-4 text-[12px] uppercase tracking-[1.2px] text-[#9ca3af]">Live Preview</div>
                        </div>
                        <div className="mt-10 space-y-8">
                            {fields.filter((f) => f.type !== 'section').map((field, idx) => (
                                <div key={`preview-${idx}`}>
                                    <div className="text-[11px] uppercase tracking-[1.1px] text-[#9ca3af]">
                                        {String(idx + 1).padStart(2, '0')}. {field.label || 'Untitled'} {field.required ? '*' : ''}
                                    </div>
                                    <div className="mt-4 border border-white/20 p-4">
                                        <div className="h-3 w-3 border border-white" />
                                        <div className="mt-2 font-crimson text-[14px]">
                                            {field.type === 'enum' ? 'Select an option...' : field.type === 'boolean' ? 'Yes / No checkbox' : 'Respondent answer...'}
                                        </div>
                                        <div className="mt-3 text-[9px] uppercase tracking-[0.8px] text-[#b3b3b3]">
                                            {PRIVACY_LABELS[field.privacy || getDefaultPrivacy(field.type)]}
                                        </div>
                                        <div className="mt-1 text-[10px] leading-[1.35] text-[#b3b3b3]">
                                            {PRIVACY_DESCRIPTIONS[field.privacy || getDefaultPrivacy(field.type)]}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="border-t border-white/20 py-4 text-center text-[9px] uppercase tracking-[0.8px] text-[#b3b3b3]">
                        How respondents will see your form
                    </div>
                </aside>
            </form>
        </div>
    );
};

export default CreateForm;
