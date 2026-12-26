# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
General businesses, teams, and operators who need an easy-to-use form builder paired with conversational AI analytics to query and extract insights from respondent submissions.

## Product Purpose
CipherForm allows businesses to create dynamic forms, securely collect and encrypt sensitive respondent data (AES-256-GCM), and analyze unstructured responses conversationally using real-time RAG (retrieval-augmented generation) powered by Google Gemini and vector embeddings.

## Positioning
Privacy-first form infrastructure with zero-leakage AI analytics: granular cryptographic privacy modes (`private`, `derived`, `redacted_analyzable`, `analyzable`) ensure sensitive PII is encrypted at rest and never leaked to LLMs during semantic search and conversational synthesis.

## Operating Context
- Web-based SaaS application (React + Vite + TailwindCSS frontend, Node.js/Express backend, MongoDB database).
- Authenticated workspace for form creators (Clerk multi-tenant auth).
- Public unauthenticated respondent link (`/share/:id`) for friction-free submissions.
- Real-time conversational AI chat interface with streaming SSE responses and granular record citations.
- Bulk CSV/JSON data ingestion pipeline with batch encryption and vectorization.

## Capabilities and Constraints
- Dynamic form schema designer (text, textarea, number, email, tel, date, dropdowns, booleans, sections).
- Multi-draft auto-save syncing to MongoDB and browser `localStorage`.
- Granular field privacy policies: `private` (encrypted at rest, omitted from AI), `derived` (metadata extraction only), `redacted_analyzable` (auto-redacted PII), `analyzable` (full semantic embedding).
- Conversational memory and pronoun resolution for multi-turn RAG questions.
- Built-in rate limiting, security headers, and prompt injection delimiter boundaries.

## Brand Commitments
- Name: CipherForm
- Personality: Security-first cryptographic trust combined with sleek, high-craft developer/analyst SaaS polish.

## Evidence on Hand
- Full working client (`client/`) and server (`server/`) implementations.
- MongoDB data models for Forms, Drafts, Responses, and Conversations.
- Comprehensive technical documentation and architecture in `README.md`.

## Product Principles
1. **Privacy by Design**: Sensitive data is protected cryptographically at rest and filtered before reaching AI context.
2. **Effortless Creation**: Creating, managing, and customizing forms is instant, intuitive, and friction-free.
3. **Actionable Conversational Insights**: Unstructured form submissions transform into instant, citeable answers via natural language.
4. **Security & Craft**: High visual and technical craft, rock-solid security posture, and premium SaaS responsiveness.

## Accessibility & Inclusion
WCAG 2.1 AA compliance across respondent forms and creator dashboards, semantic HTML, keyboard-navigable form builders, and accessible chat streams.
