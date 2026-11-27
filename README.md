# PrivacyGuard AI 🛡️
### AI-Powered Sensitive Data Detection & Privacy Protection System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-cyan.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-SDK%20v3.6-8b5cf6.svg)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black.svg)
![Vitest](https://img.shields.io/badge/Tests-35%20passing-10b981.svg)

**PrivacyGuard AI** is a production-oriented cybersecurity web application that detects Personally Identifiable Information (PII) and confidential credentials in text before sharing documents, submitting prompts to Large Language Models (LLMs), distributing support tickets, or publishing logs.

The platform provides a **defense-in-depth dual engine**: deterministic algorithms (regex, Luhn checksum verification, structural rules) combined with the official Google Gemini API (`@google/genai`) for unstructured contextual discovery.

---

## 📋 Table of Contents

1. [Problem Statement](#-problem-statement)
2. [Solution & Architecture](#-solution--architecture)
3. [Key Features](#-key-features)
4. [Supported PII & Sensitive Data Types](#-supported-pii--sensitive-data-types)
5. [Technology Stack](#-technology-stack)
6. [Folder Structure](#-folder-structure)
7. [Installation & Local Setup](#-installation--local-setup)
8. [Google Gemini API Configuration](#-google-gemini-api-configuration)
9. [Running Tests](#-running-tests)
10. [Building for Production](#-building-for-production)
11. [Vercel Deployment Guide](#-vercel-deployment-guide)
12. [GitHub Publishing Guide](#-github-publishing-guide)
13. [Security Architecture & Disclosures](#-security-architecture--disclosures)

---

## 🎯 Problem Statement

Modern workflows frequently require sharing text across external services:
- Submitting prompts, code, and bug reports to public AI models.
- Sharing customer support tickets with third-party vendors.
- Exporting server crash logs and traces.
- Transmitting candidate resumes and financial wire requests.

Accidentally exposing names, emails, Social Security Numbers, payment cards, or cloud API credentials leads to critical security breaches, identity theft, financial fraud, and non-compliance fines.

---

## 💡 Solution & Architecture

PrivacyGuard AI implements a **zero-retention, dual-engine inspection pipeline**:

```
 [User Input Text]
         │
         ▼
 [Input Pre-Validation (Zod)] ──► Max 50,000 Chars, Sanitization
         │
 ┌───────┴────────────────────────┐
 │                                │
 ▼                                ▼
[Deterministic Pattern Engine]   [Google Gemini Contextual Engine]
• RFC 5322 Email regex           • Unstructured Person Names
• Luhn Checksum Card Verification• Conversational Addresses
• SSN Area/Group Structural Rules• Clinical Health Diagnoses
• AWS / GitHub Secret Token RegEx• Obfuscated Credentials
 │                                │
 └───────┬────────────────────────┘
         │
         ▼
[Hybrid Entity Merger & Deduplicator] ──► Overlap Resolution & Confidence Scoring
         │
 ┌───────┴────────────────────────┐
 │                                │
 ▼                                ▼
[Multi-Style Masking Engine]     [Automated Privacy Risk Index (0-100)]
• Token Labels [PERSON]          • Severity-weighted scoring
• Blackout (████████)            • Low / Medium / High classification
• Asterisks (***)                • Primary risk drivers & recommendations
• Synthetic Anonymized           • Non-certification disclaimer
         │
         ▼
[Interactive Studio & Safe Export] ──► Side-by-Side Diff, One-Click Copy, .txt Download
```

---

## ✨ Key Features

- **Dual-Engine Precision:** Combines deterministic mathematical checks (e.g. Luhn algorithm for payment cards, valid SSN ranges) with Gemini AI semantic reasoning.
- **Selective Non-Destructive Masking:** Users can inspect every single finding in a tabular inspector, toggle redaction on/off per item, and edit replacement tokens without altering the original input.
- **Multiple Masking Formats:**
  - Standard Labels: `[PERSON]`, `[EMAIL]`, `[PHONE]`, `[ADDRESS]`, `[FINANCIAL_DATA]`.
  - Blackout Blocks: `████████`.
  - Asterisks: `***`.
  - Synthetic Placeholders: `[Person_1]`, `user1@redacted.internal`.
- **Side-by-Side Visual Diff Studio:** Live highlighted original text with color-coded risk pills compared against the sanitized output.
- **Automated Privacy Risk Score:** Transparent score (0 to 100) and risk tier (Low, Medium, High) with root-cause explanations and mitigation guidance.
- **Zero-Storage Privacy Guarantee:** Raw text is processed exclusively in volatile memory and never persisted to databases or written to server logs.
- **Resilient Offline Fallback:** If external AI is unavailable or the user chooses **Local Shield Mode**, execution falls back seamlessly to an in-browser deterministic engine without errors.
- **Synthetic Pre-Configured Scenarios:** 5 pre-loaded realistic scenarios: Healthcare Consultation, DevOps Server Crash Log, Customer Support Ticket, HR Resume, and Commercial Bank Wire.

---

## 🔍 Supported PII & Sensitive Data Types

| Category | Detection Technique | Risk Severity | Default Token |
|---|---|---|---|
| **Payment Cards** | Regex + Luhn Checksum Algorithm | `HIGH` | `[FINANCIAL_DATA]` |
| **Government IDs & SSN** | Format + Area/Group structural rules | `HIGH` | `[GOVERNMENT_ID]` |
| **API Keys & Credentials** | AWS `AKIA`, GitHub `ghp_`, Bearer, Private Keys | `HIGH` | `[SECRET_CREDENTIAL]` |
| **Bank Account / IBAN** | IBAN format verification | `HIGH` | `[FINANCIAL_DATA]` |
| **Medical / Health Records** | Contextual Gemini NLP + Clinical terms | `MEDIUM` | `[HEALTH_RECORD]` |
| **Phone Numbers** | E.164, formatted US & International | `MEDIUM` | `[PHONE]` |
| **Physical Addresses** | Street, Ave, Blvd, Terrace, Place + ZIP | `MEDIUM` | `[ADDRESS]` |
| **Dates of Birth** | Lead-in phrases (`DOB:`, `Born:`) + Date formats | `MEDIUM` | `[DATE_OF_BIRTH]` |
| **Email Addresses** | RFC 5322 compliant regex | `LOW` | `[EMAIL]` |
| **Person Names** | Gemini NLP Context + Common title heuristics | `LOW` | `[PERSON]` |
| **IP Addresses** | IPv4 & IPv6 valid octet patterns | `LOW` | `[IP_ADDRESS]` |

---

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 3.4, Lucide React icons.
- **Backend / Serverless:** Node.js, TypeScript, Vercel Serverless Functions (`api/analyze.ts`).
- **AI Integration:** Google Gemini API via the official `@google/genai` SDK.
- **Validation:** Zod schemas for request bounds and response structures.
- **Testing:** Vitest with 35 unit & integration tests.
- **Deployment:** GitHub & Vercel.

---

## 📁 Folder Structure

```
PrivacyGuard-AI/
├── api/
│   └── analyze.ts             # Vercel serverless function & backend endpoint
├── src/
│   ├── types/
│   │   ├── detection.ts       # Core entities, categories, risk types, schemas
│   │   └── session.ts         # Session telemetry & activity models
│   ├── lib/
│   │   ├── detection/
│   │   │   ├── deterministic.ts # Regex, Luhn verification, SSN rules
│   │   │   ├── gemini.ts        # Official @google/genai SDK integration
│   │   │   ├── merger.ts        # Hybrid fusion & span deduplication
│   │   │   ├── masking.ts       # Redaction engines (token, blackout, asterisk, synthetic)
│   │   │   └── risk.ts          # Transparent risk score & recommendations
│   │   ├── synthetic/
│   │   │   └── samples.ts       # Pre-loaded realistic scenarios
│   │   ├── validation/
│   │   │   └── schemas.ts       # Zod schemas for requests & responses
│   │   └── utils.ts             # Tailwind class merging & helpers
│   ├── context/
│   │   └── SessionContext.tsx   # Privacy-preserving in-memory session stats
│   ├── services/
│   │   └── analyzerService.ts   # API client with automatic client fallback
│   ├── components/
│   │   ├── common/              # Navbar, Footer, Badge, Toast
│   │   ├── landing/             # Hero, Live Demo, Features, How It Works, Notice
│   │   ├── dashboard/           # Metric cards, Risk Radar, Session Audit Log
│   │   ├── workspace/           # Input Studio, Side-by-Side Diff, Entity Inspector
│   │   └── audit/               # Architecture & Transparency Disclosures View
│   ├── App.tsx                  # Root layout & tab router
│   ├── main.tsx                 # React DOM mount
│   └── index.css                # Custom cyber theme styling & scrollbars
├── tests/
│   ├── deterministic.test.ts    # Tests for Luhn, SSN, regex patterns
│   ├── masking.test.ts          # Tests for all 4 masking styles & selective mode
│   ├── risk.test.ts             # Tests for risk scoring formula & bounds
│   ├── merger.test.ts           # Tests for AI + rule fusion & overlap resolution
│   ├── api-validation.test.ts   # Tests for Zod input constraints
│   └── api-handler.test.ts      # Tests for serverless handler & security headers
├── .env.example                 # Template for Gemini API credentials
├── vercel.json                  # Vercel routing & security header rules
├── vite.config.ts               # Vite configuration + local API dev middleware
├── tailwind.config.js           # Dark cybersecurity color system
├── tsconfig.json                # Strict TypeScript configuration
└── package.json                 # Project dependencies & scripts
```

---

## 🚀 Installation & Local Setup

### Prerequisites
- Node.js (v18 or higher recommended, tested on Node v24).
- npm (v9 or higher).

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/PrivacyGuard-AI.git
cd PrivacyGuard-AI
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy the template configuration file:
```bash
cp .env.example .env
```

Edit `.env` and provide your Google Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

> **Note:** If you run without a Gemini API key or with an invalid key, the application automatically runs in **Local Shield Mode**, performing 100% of detection and redaction using the deterministic pattern engine!

### Step 4: Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`. The Vite development server automatically includes an integrated API middleware that executes `api/analyze.ts` locally without requiring a separate backend process!

---

## 🤖 Google Gemini API Configuration

PrivacyGuard AI uses the **official Google GenAI SDK** (`@google/genai`).

1. Obtain a free or enterprise API key from [Google AI Studio](https://aistudio.google.com/).
2. Set the key in `.env`:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```
3. **Security Architecture:** The key is strictly read via `process.env.GEMINI_API_KEY` on the server in `api/analyze.ts`. It is **never** bundled into the client-side JavaScript bundle or exposed in HTTP responses.

---

## 🧪 Running Tests

PrivacyGuard AI includes a suite of 35 automated tests covering algorithmic verification, data masking, risk scoring, and API validation:

```bash
# Run all test suites with Vitest
npm test

# Run tests in watch mode
npm run test:watch
```

Test coverage includes:
- **Luhn Algorithm:** Valid card verification and rejection of counterfeit numbers.
- **SSN Validation:** Structural rule checks (area 000/666/900+, group 00, serial 0000).
- **Pattern Matchers:** Emails, phone numbers, AWS keys, GitHub tokens, IPs, addresses, DOBs.
- **Masking Engine:** Label tags, blackout blocks, asterisks, synthetic anonymization, and selective inclusion/exclusion.
- **Risk Assessment:** Weighted score normalization, tier assignment, reason generation.
- **Merger:** AI and deterministic span overlap resolution and deduplication.
- **API Handler:** Method restrictions (POST only), Zod input constraints, and security headers.

---

## 📦 Building for Production

Compile TypeScript and build the optimized production client bundle:

```bash
npm run build
```

This compiles client assets into `dist/` and runs full strict type checking (`tsc --noEmit`).

To preview the production build locally:
```bash
npm run preview
```

---

## ☁️ Vercel Deployment Guide

PrivacyGuard AI is structured for 1-click deployment on Vercel:

1. Push your repository to GitHub.
2. Log in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Import your `PrivacyGuard-AI` repository.
4. Framework Preset: **Vite**.
5. Build Command: `npm run build`.
6. Output Directory: `dist`.
7. In **Environment Variables**, add:
   - Key: `GEMINI_API_KEY`
   - Value: `your_gemini_api_key_here`
8. Click **Deploy**.

Vercel automatically detects `api/analyze.ts` as a Serverless Function and applies the rewrites and security headers configured in `vercel.json`.

---

## 🐙 GitHub Publishing Guide

```bash
# Initialize git if not already initialized
git init

# Add all project files
git add .

# Create initial commit
git commit -m "feat: initial commit for PrivacyGuard AI platform"

# Set branch to main
git branch -M main

# Link your GitHub remote repository
git remote add origin https://github.com/your-username/PrivacyGuard-AI.git

# Push to GitHub
git push -u origin main
```

---

## 🔒 Security Architecture & Disclosures

### 1. Zero-Retention Guarantee
- Original text submitted by users is never persisted to any database or local disk.
- Processing takes place exclusively in volatile memory.

### 2. Log Hygiene
- Server application logs explicitly omit raw text, user queries, and detected PII values.
- Logs capture only non-sensitive metrics: `{ chars: 412, entities: 5, engine: "gemini-hybrid", durationMs: 120 }`.

### 3. External AI Processing Notice
- When **Hybrid AI Mode** is chosen, text is forwarded via encrypted TLS to Google's Gemini models subject to Google Cloud terms.
- For strict air-gapped or confidential requirements, switch to **Local Shield Mode**, ensuring text never leaves the client/local runtime.

### 4. Legal & Regulatory Non-Certification Disclaimer
- PrivacyGuard AI risk scores and classifications are **application-defined privacy indicators** designed for data minimization assistance.
- This software does **NOT** claim certified HIPAA, GDPR, PCI-DSS, or legal compliance without an independent formal third-party audit and appropriate statutory agreements.

---

## 📄 License

This project is licensed under the MIT License. See `LICENSE` for details.
