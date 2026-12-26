import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";

const LandingAuthNavLink = () => {
  const { isAuthenticated, isLoading } = useAuth0();
  if (isLoading) return null;
  return <Link to="/app">{isAuthenticated ? "Dashboard" : "Log In"}</Link>;
};

const Landing = () => {
  const auth0Configured = Boolean(
    import.meta.env.VITE_AUTH0_DOMAIN && import.meta.env.VITE_AUTH0_CLIENT_ID
  );

  return (
    <div className="bg-[#f5f5f0] text-[#1a1a1a]">
      <header className="border-b border-[#1a1a1a] px-6 sm:px-8">
        <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between gap-4">
          <div className="font-crimson text-2xl uppercase tracking-[-0.48px]">CipherForm</div>
          <nav className="hidden items-center gap-12 text-[10px] font-semibold uppercase tracking-[2px] md:flex">
            <a href="#product" className="hover:underline underline-offset-4">Overview</a>
            <a href="#pillars" className="hover:underline underline-offset-4">How It Works</a>
            <a href="#security" className="hover:underline underline-offset-4">Security</a>
          </nav>
          <div className="flex items-center gap-5 sm:gap-8 text-[10px] font-semibold uppercase tracking-[2px]">
            {auth0Configured ? <LandingAuthNavLink /> : <Link to="/app" className="hover:underline underline-offset-4">Log In</Link>}
            <Link
              to="/app/forms/new"
              className="border border-[#1a1a1a] bg-[#1a1a1a] px-5 py-3 sm:px-[33px] sm:py-[17px] text-[11px] sm:text-[12px] tracking-[1.2px] text-[#f5f5f0] hover:bg-[#333] transition-colors whitespace-nowrap"
            >
              Create Form
            </Link>
          </div>
        </div>
      </header>

      <section id="product" className="border-b border-[#1a1a1a] px-8 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_580px]">
          <div className="max-w-[800px]">
            <div className="inline-flex border border-[#1a1a1a] px-[13px] py-[5px] text-[10px] font-semibold uppercase tracking-[1px]">
              Encrypted Forms &amp; AI Analytics
            </div>
            <h1 className="font-crimson mt-8 text-[60px] leading-[60px] tracking-[-1.8px] md:text-[96px] md:leading-[90px] md:tracking-[-2px] xl:text-[110px] xl:leading-[102px]">
              Collect private
              <span className="block italic text-[#4a4a4a]">responses.</span>
              <span className="block italic">Ask AI anything.</span>
            </h1>
            <p className="mt-6 max-w-[560px] text-[18px] font-light leading-[28px] text-[#4a4a4a] md:text-[20px] md:leading-[32.5px]">
              Build forms that encrypt sensitive answers automatically, then summarize feedback and spot trends in plain English — without leaking private fields to AI.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 pt-2">
              <Link
                to="/app/forms/new"
                className="border border-[#1a1a1a] bg-[#1a1a1a] px-[33px] py-[17px] text-[12px] font-semibold uppercase tracking-[1.2px] text-[#f5f5f0] hover:bg-[#333] transition-colors"
              >
                Create a Form
              </Link>
              <Link
                to="/app"
                className="border border-[#1a1a1a] px-[33px] py-[17px] text-[12px] font-semibold uppercase tracking-[1.2px] hover:bg-[#1a1a1a]/5 transition-colors"
              >
                Open Dashboard
              </Link>
            </div>
          </div>

          <div className="relative border border-[#1a1a1a] bg-white p-3 shadow-[4px_4px_0px_0px_#1a1a1a]">
            {/* Technical corner crosshairs */}
            <div className="absolute -left-[5px] -top-[5px] h-3.5 w-3.5 border-l border-t border-[#1a1a1a]"></div>
            <div className="absolute -right-[5px] -top-[5px] h-3.5 w-3.5 border-r border-t border-[#1a1a1a]"></div>
            <div className="absolute -left-[5px] -bottom-[5px] h-3.5 w-3.5 border-l border-b border-[#1a1a1a]"></div>
            <div className="absolute -right-[5px] -bottom-[5px] h-3.5 w-3.5 border-r border-b border-[#1a1a1a]"></div>

            <div className="overflow-hidden border border-[#1a1a1a]/10 bg-[#f5f5f0]">
              <img
                src="/hero_schema_blueprint.jpg"
                alt="RAG Ingestion and Vector Storage Technical Schema"
                width={580}
                height={380}
                loading="eager"
                className="w-full aspect-[4/3] object-cover grayscale contrast-[1.08] transition-all duration-700 hover:grayscale-0 hover:contrast-100"
              />
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1a1a1a] pt-3 px-1 font-mono-lite text-[10px] uppercase tracking-[1.2px] text-[#4a4a4a]">
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                <span>[01] AES-256 Encrypted</span>
                <span>[02] Per-Field Privacy</span>
                <span>[03] AI Search &amp; Chat</span>
              </div>
              <span className="shrink-0 font-semibold text-[#1a1a1a]">CIPHERFORM</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#1a1a1a] bg-[#e5e5e0] px-8 py-24">
        <div className="mx-auto max-w-[1400px] border border-[#1a1a1a] bg-[#f5f5f0] p-10">
          <div className="flex items-end justify-between border-b border-[#1a1a1a] pb-6">
            <div>
              <div className="text-[10px] uppercase tracking-[1px]">Form Builder Preview</div>
              <h2 className="font-crimson text-[30px] italic tracking-[-0.6px]">Set privacy for every question</h2>
            </div>
            <div className="flex gap-2">
              <span className="h-2 w-2 border border-[#1a1a1a]" />
              <span className="h-2 w-2 border border-[#1a1a1a] bg-[#1a1a1a]" />
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_420px]">
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[1px]">Form Name</div>
                <div className="border border-[#1a1a1a] px-4 py-3 font-crimson text-[18px] italic">
                  Customer Feedback Survey
                </div>
              </div>
              <div>
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[1px]">Storage Security</div>
                <div className="border border-[#1a1a1a] px-4 py-3 text-[14px]">AES-256 Encrypted (Default)</div>
              </div>
              <Link
                to="/app/forms/new"
                className="flex w-full items-center justify-center border border-dashed border-[#1a1a1a] py-10 text-[10px] font-semibold uppercase tracking-[1px]"
              >
                + Add Question
              </Link>
            </div>

            <div className="border-t border-[#1a1a1a] pt-8 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-8">
              <div className="mb-5 text-[10px] font-semibold uppercase tracking-[1px]">Privacy Overview</div>
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-[9px] uppercase tracking-[1px]">Responses Encrypted</div>
                  <div className="h-4 w-full bg-[#1a1a1a]" />
                </div>
                <div>
                  <div className="mb-2 text-[9px] uppercase tracking-[1px]">Safe Fields Shared with AI</div>
                  <div className="h-4 w-[60%] bg-[#4a4a4a]" />
                </div>
                <div className="border border-[#1a1a1a] px-4 py-3 text-[12px]">
                  See live response counts and drafts in your dashboard.
                </div>
                <div className="border border-[#1a1a1a] px-4 py-3 text-[12px]">
                  Ask plain-English questions and get answers that cite specific responses.
                </div>
                <div className="border border-[#1a1a1a] bg-[#1a1a1a]/20 px-6 py-4 text-center text-[12px] font-semibold uppercase tracking-[1.2px]">
                  Publish Form
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#1a1a1a] bg-[#1a1a1a] px-8 py-24 text-[#f5f5f0]">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[540px_1fr]">
            <div className="relative order-2 border border-white/20 bg-[#1a1a1a] p-3 shadow-[4px_4px_0px_0px_rgba(245,245,240,0.15)] lg:order-1">
              <div className="absolute -left-[5px] -top-[5px] h-3.5 w-3.5 border-l border-t border-white/40"></div>
              <div className="absolute -right-[5px] -top-[5px] h-3.5 w-3.5 border-r border-t border-white/40"></div>
              <div className="absolute -left-[5px] -bottom-[5px] h-3.5 w-3.5 border-l border-b border-white/40"></div>
              <div className="absolute -right-[5px] -bottom-[5px] h-3.5 w-3.5 border-r border-b border-white/40"></div>

              <div className="overflow-hidden border border-white/5 bg-[#1a1a1a]">
                <img
                  src="/analysis_schema_blueprint.jpg"
                  alt="Retrieval-Augmented Generation & Vector Synthesis Schema"
                  width={540}
                  height={360}
                  loading="lazy"
                  className="w-full aspect-[3/2] object-cover opacity-90 grayscale transition-all duration-700 hover:opacity-100 hover:grayscale-0"
                />
              </div>
              
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-3 px-1 font-mono-lite text-[10px] uppercase tracking-[1.2px] text-[#b3b3b3]">
                <span>AI SEARCH &amp; CHAT</span>
                <span>CITED ANSWERS FROM YOUR DATA</span>
              </div>
            </div>

            <div className="order-1 space-y-6 lg:order-2">
              <div className="inline-flex border border-white/30 px-[13px] py-[5px] text-[10px] font-semibold uppercase tracking-[1.5px] text-[#d4d4d4]">
                AI Analytics
              </div>
              <h2 className="font-crimson text-[40px] sm:text-[48px] leading-tight italic tracking-[-1px] md:text-[64px]">
                Ask questions in plain English
              </h2>
              <p className="text-[16px] font-light leading-[26px] text-[#d4d4d4]">
                CipherForm indexes only the fields you approve for AI analysis. Private fields stay completely hidden, while emails, phone numbers, and IDs can be automatically redacted or reduced to safe metadata.
              </p>
              <div className="border-l-2 border-[#f5f5f0] pl-6 py-1 text-[14px] italic text-[#c9c9c9]">
                &ldquo;Turn hundreds of open-ended form responses into clear summaries and cited answers in seconds.&rdquo;
              </div>
              <div className="pt-4">
                <Link
                  to="/app"
                  className="inline-flex border border-white px-8 py-3.5 text-[10px] font-semibold uppercase tracking-[2px] text-white hover:bg-white hover:text-[#1a1a1a] transition-all focus-visible:ring-2 focus-visible:ring-white"
                >
                  Try AI Analytics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pillars" className="border-b border-[#1a1a1a] px-8 py-24">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-crimson text-[44px] sm:text-[56px] md:text-[72px] italic tracking-[-1.44px] leading-tight">How It Works</h2>
          <div className="mt-4 h-px w-32 bg-[#1a1a1a]" />
          <div className="mt-10 grid grid-cols-1 border-l border-t border-[#1a1a1a] md:grid-cols-3">
            {[
              {
                title: "Encrypted Storage",
                body: "Every response is encrypted with AES-256-GCM before it is saved to the database.",
              },
              {
                title: "Simple Form Builder",
                body: "Add text, dropdowns, dates, emails, phone numbers, and sections with built-in validation and saved drafts.",
              },
              {
                title: "Private AI Analysis",
                body: "Control what AI sees for every field: full text, redacted text, summary info only, or nothing at all.",
              },
            ].map((pillar) => (
              <div key={pillar.title} className="border-b border-r border-[#1a1a1a] p-12">
                <div className="font-crimson text-[30px] font-light">{pillar.title}</div>
                <p className="mt-6 text-[14px] font-light leading-[22.75px] text-[#4a4a4a]">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="bg-[#1a1a1a] px-8 py-24 text-[#f5f5f0]">
        <div className="mx-auto max-w-[1400px] text-center">
          <h2 className="font-crimson text-[44px] sm:text-[64px] md:text-[84px] xl:text-[96px] italic tracking-[-1.44px] md:tracking-[-1.92px] leading-none">Ready to build securely?</h2>
          <p className="mx-auto mt-6 max-w-[672px] text-[18px] sm:text-[20px] font-light leading-[28px] text-[#d4d4d4]">
            Create your first encrypted form in minutes and get clear, cited answers from every response.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-6 pt-4">
            <Link
              to="/app/forms/new"
              className="border border-[#f5f5f0] bg-[#f5f5f0] px-8 sm:px-[49px] py-4 sm:py-[21px] text-[10px] font-semibold uppercase tracking-[1px] text-[#1a1a1a] hover:bg-white transition-colors"
            >
              Create a Form
            </Link>
            <Link
              to="/app"
              className="border border-[#f5f5f0] px-8 sm:px-[49px] py-4 sm:py-[21px] text-[10px] font-semibold uppercase tracking-[1px] hover:bg-white/10 transition-colors"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1a1a1a] px-8 py-20">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 gap-10 border-b border-[#1a1a1a] pb-12 md:grid-cols-[1fr_268px_268px]">
            <div>
              <div className="font-crimson text-[30px] uppercase">CipherForm</div>
              <p className="mt-6 max-w-[384px] text-[14px] font-light leading-[22.75px] text-[#4a4a4a]">
                Privacy-first forms with built-in AES-256 encryption and conversational AI analytics.
              </p>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[1px]">Workspace</div>
              <div className="mt-6 space-y-4 text-[11px] font-semibold uppercase tracking-[0.55px]">
                <Link className="block" to="/app">Dashboard</Link>
                <Link className="block" to="/app/forms/new">Create a Form</Link>
                <Link className="block" to="/app">AI Analytics</Link>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[1px]">Learn</div>
              <div className="mt-6 space-y-4 text-[11px] font-semibold uppercase tracking-[0.55px]">
                <a className="block" href="#security">Security</a>
                <a className="block" href="#pillars">How It Works</a>
                <a className="block" href="#product">Overview</a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-12 text-[10px] font-semibold uppercase tracking-[1px] text-[#4a4a4a]">
            <div>© 2026 CipherForm. All rights reserved.</div>
            <div className="flex gap-12">
              <span>AES-256-GCM Encryption</span>
              <span>Privacy-First AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
