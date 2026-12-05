# Fraud Shield – Scam Check

Paste what the caller or message said and get an instant, plain-language verdict and exactly what to do next.

Live demo: https://rithvikmittapalli28.github.io/fraud-guard/

## The Problem

Scams in India no longer look like obvious spelling-mistake emails. Fraudsters now stage realistic **"digital arrest"** video calls pretending to be CBI, ED, Customs, TRAI, or Cyber Cell officers, send urgent bank KYC or SIM-block SMS messages, fake FedEx/India Post drug-parcel notices, pay-first Telegram jobs, and AI voice-cloned "relative in trouble" emergencies. Victims are panicked, told to keep the call secret, and rushed to transfer money or share OTPs before anyone around them can intervene.

## Chosen Stage & Focus

- **Scam stage:** **The Hook** — the moment a scammer first contacts the victim and uses fear, authority, secrecy, or urgency to stop them from thinking clearly.
- **Scam focus:** "Digital arrest" and fake-authority calls (Police / CBI / ED / Customs / TRAI), alongside bank KYC/SIM block SMS, seized courier/parcel scams, pay-first job/investment traps, and cloned-voice family emergency messages.

## Who It Is For

Non-technical everyday users — elderly parents, first-time smartphone users, students, and job seekers — who are scared and rushed in the moment and need calm, high-contrast, plain-English guidance they can act on immediately.

## Features

- **Always-visible 1930 helpline banner** at the top of the page with a one-tap `tel:1930` call link.
- **Instant on-device check** with a clear verdict (*Very likely a scam*, *Suspicious. Be careful*, or *No clear warning signs found*), a 0–100 risk meter, and colour + text labels.
- **Five one-tap real-world examples** (*Police / CBI call*, *Bank KYC SMS*, *Courier parcel*, *Job or investment*, *Relative in trouble*) to test or demonstrate how scammers talk.
- **Plain-language explanations ("Why we think so")**, including explicitly reminding users that **"digital arrest" does not exist in Indian law**.
- **Safe highlighted text view** marking exact trigger phrases without HTML injection.
- **Actionable next steps** tailored to the risk level, plus one-tap buttons to call **1930**, open **cybercrime.gov.in**, or send a pre-filled **WhatsApp warning** to family.
- **Elderly-friendly accessibility tools:** One-tap **Larger text (A+)** toggle, **Paste copied message** and **Clear** buttons, **Speak what they said** microphone dictation (browser speech recognition), a no-typing **step-by-step adaptive guided check** (asks 4 relevant questions one at a time based on who contacted you), and a **Read result aloud** voice button (works offline via `speechSynthesis`).
- **Optional Gemini AI second opinion & Grok backup + call recording analysis** using the user's own API keys (kept strictly in memory, never saved): upload an audio call recording (MP3, WAV, M4A, OGG, WebM up to 15 MB) for Gemini audio transcription + analysis into the exact same Fraud Shield warning level, or enter an optional **Grok (xAI) API key** as automatic backup for text checks if Gemini quota runs out.

## How It Works

1. **Rule engine (`js/rules.js` + `js/analyzer.js`):** Scans the pasted text locally against 11 weighted scam-signal patterns (fake authority, digital arrest, secrecy, panic deadlines, "safe/RBI" account transfers, OTP/PIN/CVV/Aadhaar requests, links/AnyDesk/APK installs, KYC/SIM block threats, seized parcel claims, pay-first jobs/crypto, and family-emergency new-number requests). Each matched rule contributes its weight once; 3 or more matched signals add a +15 multi-signal bonus; total score is capped at 100. Overlapping highlight ranges are merged cleanly and rendered using safe DOM text nodes.
2. **Optional Gemini & Grok backup (`js/ai.js`):** When the user expands *Optional: AI second opinion (Gemini or Grok backup)* and enters their own Gemini API key (and/or Grok API key), they can get a 3-sentence AI second opinion on pasted text (up to 2,000 characters) — automatically falling back to `grok-3` at `https://api.x.ai/v1/chat/completions` if Gemini fails or runs out of quota — or upload a call recording (up to 15 MB) for multimodal audio analysis via `gemini-2.5-flash`. For call recordings, Gemini transcribes the call and evaluates scam tricks, then Fraud Shield runs the local rule engine on the transcript and displays the exact same warning level, risk meter, highlighted transcript, and action buttons. If keys are blank, invalid, or offline, the local rule-engine verdict still stands.

## Architecture

```text
fraud-shield/
├─ index.html                    # Main page markup (classic <script> tags, no build step)
├─ css/
│  └─ style.css                  # Accessible high-contrast styling (Atkinson Hyperlegible, 360px+)
├─ js/
│  ├─ rules.js                   # 11 weighted scam-signal rules (global FS_RULES)
│  ├─ samples.js                 # 5 realistic example scam texts (global FS_SAMPLES)
│  ├─ analyzer.js                # Local matcher, range merger, scorer (global FS_analyze)
│  ├─ ai.js                      # Optional Gemini 2.5 Flash second opinion (global FS_askGemini)
│  ├─ app.js                     # Event handling, safe DOM rendering, WhatsApp share link
│  └─ tests.js                   # 14 in-browser unit/regression test cases
├─ tests.html                    # Standalone test runner page showing PASS/FAIL
├─ .github/workflows/pages.yml   # GitHub Actions deployment of root folder to GitHub Pages
├─ docs/
│  ├─ LINKEDIN_POST.md           # Ready-to-post LinkedIn summary
│  └─ SUBMISSION_CHECKLIST.md    # Step-by-step Hack2Skill submission checklist
├─ .gitignore
├─ .nojekyll
├─ LICENSE                       # MIT License (2026)
└─ README.md
```

## How to Run Locally

No installation, server, or build step is required:

1. Download or clone the repository.
2. Double-click `index.html` (or open it in any modern browser).
3. Type or paste any suspicious message, or tap one of the five example chips.

## How to Run Tests

1. Open `tests.html` directly in your browser.
2. Confirm every test row shows **PASS** and the summary line reports **14 of 14 passed**.

## How to Deploy

### Option A: GitHub Pages (included workflow)
1. Push this repository to GitHub with `main` as the default branch.
2. In your GitHub repo, open **Settings > Pages**.
3. Under **Build and deployment > Source**, select **GitHub Actions**.
4. Every push to `main` automatically runs `.github/workflows/pages.yml` and publishes the root folder.

### Option B: Netlify Drop
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `fraud-shield/` folder to get an instant live URL.

## Privacy & Security Notes

- **Zero backend, zero tracking:** All rule-based checking runs 100% inside your browser.
- **No data stored:** Pasted messages are never sent anywhere unless you explicitly supply a Gemini API key.
- **In-memory API key only:** The optional Gemini key lives only in the password input field in memory; `localStorage`, `sessionStorage`, and cookies are never used.
- **XSS-safe rendering:** User text is rendered exclusively via `document.createTextNode` and `<mark>` elements, never `innerHTML`.

## Assumptions & Limitations

- **Assumptions:** Targets English-language SMS/WhatsApp/call transcripts common in India; assumes users who want the optional AI second opinion bring their own Gemini API key; the root folder is the GitHub repo root so `pages.yml` deploys cleanly.
- **Rule-based detection:** Scammers constantly reword scripts, so new or heavily disguised phrasing can miss rules.
- **English only:** Regional-language or heavily Romanised non-English messages are not yet covered by the local rules.
- **Not a guarantee:** A green *"No clear warning signs found"* result is guidance only, never proof that a call or message is safe.

## Future Work

- **Screenshot analysis:** OCR + visual layout checks for fake police notices, doctored arrest warrants, and QR-code payment traps.
- **Call-time panic mode:** Extra-large single-screen emergency prompts and a loud one-tap "Ask family to verify" alert while on an active call.
- **Regional Indian languages:** Rule packs and plain-language guidance in Hindi, Kannada, Tamil, Telugu, Marathi, and Bengali.
- **Serverless proxy:** A lightweight backend proxy so non-technical users can use the AI second opinion without creating or pasting an API key.

## License

MIT License (c) 2026 — see [LICENSE](LICENSE).
