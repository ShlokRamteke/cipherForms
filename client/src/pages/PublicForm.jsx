import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import instance from '../axios';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';

function normalizeFormFields(formPayload) {
    const rawFields = Array.isArray(formPayload?.fields) && formPayload.fields.length > 0
        ? formPayload.fields
        : Array.isArray(formPayload?.schema?.fields)
            ? formPayload.schema.fields
            : [];

    return rawFields.map((field, index) => {
        const label = field?.label ?? field?.name ?? `Field ${index + 1}`;
        const key = field?.key ?? field?.name ?? `field_${index + 1}`;
        const type = String(field?.type ?? 'text').toLowerCase();
        return { ...field, key, label, type };
    });
}

const PublicForm = () => {
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [progress, setProgress] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    useEffect(() => {
        const fetchForm = async () => {
            try {
                const response = await instance.get(`/api/forms/${id}`);
                setForm(response.data);
                const fields = normalizeFormFields(response.data);

                const initialData = {};
                fields.forEach((field) => {
                    if (field?.key) initialData[field.key] = '';
                });
                setFormData(initialData);
            } catch (err) {
                console.error('Error loading form:', err);
                setErrorMsg('Could not load this form. Please check the link or ask the owner for a new one.');
            } finally {
                setLoading(false);
            }
        };
        fetchForm();
    }, [id]);

    const handleChange = (name, value) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errorMsg) setErrorMsg(null);
    };

    const sanitizePhoneInput = (value) => {
        const cleaned = String(value || '').replace(/[^0-9+\s()-]/g, '');
        if (!cleaned.includes('+')) return cleaned;
        const noPlus = cleaned.replace(/\+/g, '');
        return cleaned.trim().startsWith('+') ? `+${noPlus}` : noPlus;
    };

    const coerceValue = (field, rawValue) => {
        const type = String(field?.type ?? 'text').toLowerCase();

        if (type === 'number') {
            if (rawValue === '' || rawValue === null || rawValue === undefined) return null;
            const numberValue = Number(rawValue);
            if (Number.isNaN(numberValue)) throw new Error(`Invalid number for "${field?.label ?? field?.key}"`);
            return numberValue;
        }

        if (type === 'boolean') {
            if (rawValue === '' || rawValue === null || rawValue === undefined) return null;
            return rawValue === true || rawValue === 'true';
        }

        if (type === 'object' || type === 'array' || type === 'json') {
            if (rawValue === '' || rawValue === null || rawValue === undefined) return null;
            try {
                return JSON.parse(rawValue);
            } catch {
                throw new Error(`Invalid JSON structure for "${field?.label ?? field?.key}"`);
            }
        }

        return rawValue;
    };

    const validateFieldValue = (field, rawValue) => {
        const type = String(field?.type ?? 'text').toLowerCase();
        const validation = field?.config?.validation || {};

        if (field?.required) {
            if (type === 'boolean') {
                if (rawValue === '' || rawValue === null || rawValue === undefined) {
                    throw new Error(`"${field?.label ?? field?.key}" is required`);
                }
            } else if (rawValue === '' || rawValue === null || rawValue === undefined) {
                throw new Error(`"${field?.label ?? field?.key}" is required`);
            }
        }

        if ((type === 'text' || type === 'textarea') && typeof rawValue === 'string') {
            if (validation.minLength !== undefined && rawValue.length < Number(validation.minLength)) {
                throw new Error(`"${field?.label ?? field?.key}" must be at least ${validation.minLength} characters`);
            }
            if (validation.maxLength !== undefined && rawValue.length > Number(validation.maxLength)) {
                throw new Error(`"${field?.label ?? field?.key}" must be at most ${validation.maxLength} characters`);
            }
            if (validation.pattern) {
                const re = new RegExp(validation.pattern);
                if (!re.test(rawValue)) {
                    throw new Error(`"${field?.label ?? field?.key}" does not match the required pattern`);
                }
            }
        }

        if (type === 'number' && rawValue !== '' && rawValue !== null && rawValue !== undefined) {
            const numberValue = Number(rawValue);
            if (validation.min !== undefined && numberValue < Number(validation.min)) {
                throw new Error(`"${field?.label ?? field?.key}" must be at least ${validation.min}`);
            }
            if (validation.max !== undefined && numberValue > Number(validation.max)) {
                throw new Error(`"${field?.label ?? field?.key}" must be at most ${validation.max}`);
            }
        }

        if (type === 'date' && rawValue) {
            if (validation.min && rawValue < validation.min) {
                throw new Error(`"${field?.label ?? field?.key}" must be on or after ${validation.min}`);
            }
            if (validation.max && rawValue > validation.max) {
                throw new Error(`"${field?.label ?? field?.key}" must be on or before ${validation.max}`);
            }
        }

        if (type === 'email' && rawValue) {
            const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRe.test(String(rawValue).trim())) {
                throw new Error(`"${field?.label ?? field?.key}" must be a valid email`);
            }
        }

        if (type === 'tel' && rawValue) {
            const compact = String(rawValue).replace(/[\s()-]/g, '');
            if (!/^\+?[0-9]{7,15}$/.test(compact)) {
                throw new Error(`"${field?.label ?? field?.key}" must be a valid phone number`);
            }
        }

        if (type === 'enum' && rawValue) {
            const options = field?.config?.options || [];
            if (!options.includes(rawValue)) {
                throw new Error(`"${field?.label ?? field?.key}" has an invalid option`);
            }
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMsg(null);
        const privacyMode = form?.privacyMode ?? 'encrypted';

        setSubmitting(true);
        try {
            const fields = normalizeFormFields(form);
            const payload = {};

            for (const field of fields) {
                const key = field?.key;
                if (!key || String(field?.type ?? '').toLowerCase() === 'section') continue;
                const rawValue = formData[key];
                validateFieldValue(field, rawValue);
                payload[key] = coerceValue(field, rawValue);
            }

            setProgress(privacyMode === 'encrypted' ? 'Encrypting and saving your response...' : 'Saving your response...');
            await instance.post(`/api/forms/${id}/submit`, {
                data: payload,
                mode: privacyMode,
            });

            setSubmitted(true);
        } catch (err) {
            console.error('Submission failed:', err);
            const message = err?.response?.data?.error || err?.message || 'Failed to submit form. Please try again.';
            setErrorMsg(message);
        } finally {
            setSubmitting(false);
            setProgress(null);
        }
    };

    if (loading) {
        return (
            <div className="dark-surface min-h-screen flex flex-col items-center justify-center p-4 bg-[#1a1a1a] text-[#f5f5f0]">
                <div className="h-12 w-12 border border-[#f5f5f0] mb-4 animate-pulse"></div>
                <p className="text-[11px] uppercase tracking-[2px] text-[#f5f5f0]">Loading form...</p>
            </div>
        );
    }

    if (!form) {
        return (
            <div className="dark-surface min-h-screen flex items-center justify-center bg-[#1a1a1a] p-6 text-[#f5f5f0]">
                <div className="border border-white/20 p-8 max-w-md w-full text-center">
                    <h2 className="font-crimson text-2xl uppercase mb-2">Form Not Available</h2>
                    <p className="text-sm text-[#9ca3af]">This link may be incorrect, expired, or removed by the form owner.</p>
                </div>
            </div>
        );
    }

    const fields = normalizeFormFields(form);
    const isEncrypted = (form?.privacyMode ?? 'encrypted') === 'encrypted';

    if (submitted) {
        return (
            <div className="dark-surface min-h-screen bg-[#1a1a1a] flex items-center justify-center p-6 text-[#f5f5f0]">
                <div className="border border-white/20 p-8 max-w-md w-full text-center">
                    <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-4" />
                    <h2 className="font-crimson text-3xl mb-2 uppercase tracking-[-0.5px]">Response Submitted</h2>
                    <p className="text-[13px] leading-6 text-[#9ca3af]">
                        {isEncrypted
                            ? 'Thank you. Your response has been encrypted and saved securely.'
                            : 'Thank you. Your response has been saved.'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="dark-surface min-h-screen bg-[#1a1a1a] text-[#f5f5f0]">
            <div className="mx-auto max-w-[480px] px-6 sm:px-8 py-12">
                <div className="text-[10px] uppercase tracking-[1.2px] text-[#9ca3af]">{isEncrypted ? 'Encrypted Form' : 'Form'}</div>
                <h1 className="mt-6 font-crimson text-[32px] sm:text-[38px] uppercase tracking-[-1.5px] leading-tight break-words">{form.name}</h1>

                {errorMsg && (
                    <div className="mt-6 border border-red-500/60 bg-red-950/30 p-4 text-red-300 flex items-start gap-3 text-[13px]" role="alert">
                        <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold uppercase tracking-[0.5px] text-red-200">Please check your answers</div>
                            <div className="mt-1 leading-5">{errorMsg}</div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
                    {isEncrypted && (
                        <div className="border border-white/20 p-4 text-[10px] uppercase tracking-[1px] text-[#9ca3af] flex items-start gap-3">
                            <Lock className="h-4 w-4 text-[#f5f5f0] shrink-0 mt-0.5" />
                            <div>
                                <span className="font-semibold text-[#f5f5f0]">Encrypted submission</span>
                                <div className="mt-1 text-[11px] tracking-[0.2px] normal-case text-[#9ca3af] leading-4">
                                    Your answers are encrypted with AES-256-GCM before being saved.
                                </div>
                            </div>
                        </div>
                    )}

                    {fields.map((field, idx) => {
                        const fieldId = `field-input-${field.key || idx}`;
                        const isSection = String(field.type ?? '').toLowerCase() === 'section';

                        if (isSection) {
                            return (
                                <div key={idx} className="border-t border-white/20 pt-6 mt-8">
                                    <div className="font-crimson text-[20px] uppercase">{field.label ?? 'Section'}</div>
                                    {field.description ? (
                                        <div className="mt-1 text-[12px] text-[#9ca3af]">{field.description}</div>
                                    ) : null}
                                </div>
                            );
                        }

                        return (
                            <div key={idx} className="space-y-2">
                                <label
                                    htmlFor={fieldId}
                                    className="block text-[11px] uppercase tracking-[1.1px] text-[#9ca3af]"
                                >
                                    {String(idx + 1).padStart(2, '0')}. {field.label}{field.required ? ' *' : ''}
                                </label>

                                <div className="border border-white/20 p-3.5 bg-black/20 focus-within:border-white transition-colors">
                                    {String(field.type ?? '').toLowerCase() === 'boolean' ? (
                                        <label htmlFor={fieldId} className="inline-flex items-center gap-3 text-[15px] cursor-pointer">
                                            <input
                                                id={fieldId}
                                                type="checkbox"
                                                checked={Boolean(formData[field.key])}
                                                onChange={(e) => handleChange(field.key, e.target.checked)}
                                                className="h-4 w-4 bg-transparent border-white/30 text-[#1a1a1a] focus-visible:ring-1 focus-visible:ring-[#f5f5f0]"
                                                aria-required={field.required}
                                            />
                                            <span className="text-[#f5f5f0]">Yes</span>
                                        </label>
                                    ) : (String(field.type ?? '').toLowerCase() === 'category' || String(field.type ?? '').toLowerCase() === 'enum') ? (
                                        <select
                                            id={fieldId}
                                            required={Boolean(field.required)}
                                            aria-required={field.required}
                                            value={formData[field.key]}
                                            onChange={(e) => handleChange(field.key, e.target.value)}
                                            className="w-full bg-transparent text-[16px] text-[#f5f5f0] outline-none cursor-pointer"
                                        >
                                            <option value="" className="bg-[#1a1a1a] text-[#f5f5f0]">Select option...</option>
                                            {(field?.config?.options || []).map((opt) => (
                                                <option key={String(opt)} value={String(opt)} className="bg-[#1a1a1a] text-[#f5f5f0]">{String(opt)}</option>
                                            ))}
                                        </select>
                                    ) : (String(field.type ?? '').toLowerCase() === 'textarea') ? (
                                        <textarea
                                            id={fieldId}
                                            required={Boolean(field.required)}
                                            aria-required={field.required}
                                            minLength={field?.config?.validation?.minLength !== undefined ? Number(field.config.validation.minLength) : undefined}
                                            maxLength={field?.config?.validation?.maxLength !== undefined ? Number(field.config.validation.maxLength) : undefined}
                                            pattern={field?.config?.validation?.pattern || undefined}
                                            value={formData[field.key]}
                                            onChange={(e) => handleChange(field.key, e.target.value)}
                                            className="w-full bg-transparent text-[16px] text-[#f5f5f0] outline-none placeholder:text-[#9ca3af] resize-y"
                                            placeholder="Enter response..."
                                            rows={3}
                                        />
                                    ) : (
                                        <input
                                            id={fieldId}
                                            type={String(field.type ?? '').toLowerCase() === 'number'
                                                ? 'number'
                                                : String(field.type ?? '').toLowerCase() === 'date'
                                                    ? 'date'
                                                    : String(field.type ?? '').toLowerCase() === 'email'
                                                        ? 'email'
                                                        : String(field.type ?? '').toLowerCase() === 'tel'
                                                            ? 'tel'
                                                            : 'text'}
                                            required={Boolean(field.required)}
                                            aria-required={field.required}
                                            min={String(field.type ?? '').toLowerCase() === 'number' || String(field.type ?? '').toLowerCase() === 'date'
                                                ? field?.config?.validation?.min
                                                : undefined}
                                            max={String(field.type ?? '').toLowerCase() === 'number' || String(field.type ?? '').toLowerCase() === 'date'
                                                ? field?.config?.validation?.max
                                                : undefined}
                                            minLength={field?.config?.validation?.minLength !== undefined ? Number(field.config.validation.minLength) : undefined}
                                            maxLength={String(field.type ?? '').toLowerCase() === 'tel'
                                                ? 20
                                                : field?.config?.validation?.maxLength !== undefined
                                                    ? Number(field.config.validation.maxLength)
                                                    : undefined}
                                            pattern={String(field.type ?? '').toLowerCase() === 'tel'
                                                ? '^\\+?[0-9\\s()-]{7,20}$'
                                                : String(field.type ?? '').toLowerCase() === 'email'
                                                    ? '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
                                                : field?.config?.validation?.pattern || undefined}
                                            inputMode={String(field.type ?? '').toLowerCase() === 'tel' ? 'tel' : undefined}
                                            title={String(field.type ?? '').toLowerCase() === 'tel'
                                                ? 'Enter a valid phone number'
                                                : String(field.type ?? '').toLowerCase() === 'email'
                                                    ? 'Enter a valid email address'
                                                    : undefined}
                                            value={formData[field.key]}
                                            onChange={(e) => {
                                                const fieldType = String(field.type ?? '').toLowerCase();
                                                if (fieldType === 'tel') {
                                                    handleChange(field.key, sanitizePhoneInput(e.target.value));
                                                    return;
                                                }
                                                handleChange(field.key, e.target.value);
                                            }}
                                            className="w-full bg-transparent text-[16px] text-[#f5f5f0] outline-none placeholder:text-[#9ca3af]"
                                            placeholder="Enter response..."
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#f5f5f0] py-4 text-[11px] font-semibold uppercase tracking-[3px] text-[#1a1a1a] shadow-[1px_1px_0px_0px_white] hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-[#f5f5f0]"
                    >
                        {submitting ? (progress || 'Submitting...') : 'Submit Response'}
                    </button>
                </form>
            </div>
            <div className="border-t border-white/20 py-5 text-center text-[9px] uppercase tracking-[1px] text-[#9ca3af]">
                Powered by CipherForm · Privacy-first forms
            </div>
        </div>
    );
};

export default PublicForm;
