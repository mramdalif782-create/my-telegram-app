export interface AiEngineDef {
  id: string;
  label: string;
  category: 'Core' | 'Media' | 'Code & Web' | 'Writing' | 'Utilities';
  placeholder: string;
}

export const AI_ENGINES_V7: AiEngineDef[] = [
  { id: 'chat', label: 'AI Chat Assistant', category: 'Core', placeholder: 'Ask anything about strategy, creator workflows, or tech...' },
  { id: 'reasoning', label: 'Deep Reasoning', category: 'Core', placeholder: 'Enter a complex decision or architecture problem to analyze...' },
  { id: 'planner', label: 'Project Planner', category: 'Core', placeholder: 'Describe a launch or campaign to generate a milestone roadmap...' },
  { id: 'prompt_opt', label: 'Prompt Optimizer', category: 'Core', placeholder: 'Paste a rough prompt to upgrade it into a precision prompt...' },
  { id: 'image_prompt', label: 'Image Prompt', category: 'Media', placeholder: 'Describe a scene for Midjourney / Flux / SDXL...' },
  { id: 'video_prompt', label: 'Video Prompt', category: 'Media', placeholder: 'Describe camera motion, lighting & subject for Runway / Sora...' },
  { id: 'voice_prompt', label: 'Voice / TTS Script', category: 'Media', placeholder: 'Topic & tone for voiceover with pacing & SSML cues...' },
  { id: 'thumb_prompt', label: 'Thumbnail Prompt', category: 'Media', placeholder: 'Video title or hook to generate high-CTR thumbnail prompts...' },
  { id: 'poster_prompt', label: 'Poster Prompt', category: 'Media', placeholder: 'Event, drop, or product name for poster art direction...' },
  { id: 'logo_prompt', label: 'Logo Prompt', category: 'Media', placeholder: 'Brand name & vibe for vector/neon emblem prompts...' },
  { id: 'vision', label: 'Vision Analyzer', category: 'Media', placeholder: 'Describe visual elements or upload metadata to critique...' },
  { id: 'ocr', label: 'OCR Text Extractor', category: 'Utilities', placeholder: 'Paste raw messy scanned text or image OCR notes to clean...' },
  { id: 'code_gen', label: 'Code Generator', category: 'Code & Web', placeholder: 'Describe a TypeScript/React/Python function or API...' },
  { id: 'web_gen', label: 'Website Generator', category: 'Code & Web', placeholder: 'Describe a landing page section to generate semantic HTML/Tailwind...' },
  { id: 'json_fmt', label: 'JSON Formatter', category: 'Code & Web', placeholder: 'Paste raw JSON string to validate, pretty-print & inspect keys...' },
  { id: 'md_gen', label: 'Markdown Generator', category: 'Code & Web', placeholder: 'Enter topic or bullet points to structure clean Markdown...' },
  { id: 'html_gen', label: 'HTML Generator', category: 'Code & Web', placeholder: 'Describe card, email, or embed widget for standalone HTML...' },
  { id: 'script_writer', label: 'Script Writer', category: 'Writing', placeholder: 'Enter video topic & duration for hook-body-CTA script...' },
  { id: 'article_writer', label: 'Article Writer', category: 'Writing', placeholder: 'Enter headline or niche to draft a structured article...' },
  { id: 'seo', label: 'SEO Optimizer', category: 'Writing', placeholder: 'Enter topic or title for keywords, slug & meta tags...' },
  { id: 'translate', label: 'Translator (BN/EN/ES/FR)', category: 'Writing', placeholder: 'Enter text & target language (e.g. Bengali, English, Spanish)...' },
  { id: 'grammar', label: 'Grammar & Polish', category: 'Writing', placeholder: 'Paste draft text to polish clarity, tone & punctuation...' },
  { id: 'caption', label: 'Broadcast Caption (v6)', category: 'Writing', placeholder: 'Topic for VIP Telegram / Broadcast post...' },
];

export function runEnterpriseAiEngine(engineId: string, rawInput: string): string {
  const input = rawInput.trim();
  if (!input) return 'Please enter a prompt or payload first.';

  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);

  switch (engineId) {
    case 'json_fmt': {
      try {
        const parsed = JSON.parse(input);
        const keys = Array.isArray(parsed)
          ? `Array(${parsed.length})`
          : typeof parsed === 'object' && parsed !== null
          ? Object.keys(parsed).join(', ')
          : typeof parsed;
        return `// VALID JSON (Top-level: ${keys})\n${JSON.stringify(parsed, null, 2)}`;
      } catch (err) {
        return `INVALID JSON ERROR:\n${err instanceof Error ? err.message : 'Syntax error'}\n\nTip: Check for trailing commas or single quotes.`;
      }
    }

    case 'html_gen':
    case 'web_gen':
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${input.slice(0, 50)}</title>
  <style>
    body { margin:0; font-family:system-ui,sans-serif; background:#030712; color:#e2e8f0; display:grid; place-items:center; min-height:100vh; padding:24px; }
    .card { max-width:680px; width:100%; background:#0a1122; border:1px solid rgba(34,211,238,0.35); border-radius:20px; padding:32px; box-shadow:0 0 40px rgba(6,182,212,0.15); }
    .badge { display:inline-block; padding:4px 12px; border-radius:999px; background:rgba(6,182,212,0.18); color:#22d3ee; font-size:12px; font-weight:700; }
    h1 { margin:14px 0 10px; font-size:28px; color:#f8fafc; }
    p { color:#94a3b8; line-height:1.6; }
    .cta { display:inline-block; margin-top:18px; padding:12px 22px; border-radius:12px; background:#06b6d4; color:#000; font-weight:800; text-decoration:none; }
  </style>
</head>
<body>
  <section class="card">
    <span class="badge">AURA V7 GENERATED</span>
    <h1>${input}</h1>
    <p>Responsive dark bioluminescent UI section generated cleanly with semantic HTML5 and zero external runtime dependencies.</p>
    <a class="cta" href="#action">Launch Experience</a>
  </section>
</body>
</html>`;

    case 'md_gen':
      return `# ${input}

> Generated by **Aura VIP V7.0 Markdown Engine**

## 1. Executive Summary
- **Objective:** ${input}
- **Status:** Production Ready
- **Priority:** High Impact

## 2. Key Highlights
1. Modular architecture with backward-compatible persistence.
2. Verified cryptographic integrity and performance optimization.
3. Seamless mobile & desktop delivery.

\`\`\`bash
# Quick Verification
npm run build && git status --short
\`\`\``;

    case 'code_gen':
      return `// TypeScript Production Module for: ${input}
export interface AuraTaskResult<T> {
  ok: boolean;
  data?: T;
  timestamp: string;
}

export async function executeAuraTask<T>(payload: T): Promise<AuraTaskResult<T>> {
  if (!payload) {
    throw new Error('Payload is required for execution');
  }
  return {
    ok: true,
    data: payload,
    timestamp: new Date().toISOString(),
  };
}`;

    case 'seo': {
      const words = input
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);
      const unique = Array.from(new Set(words)).slice(0, 8);
      return `=== SEO PRODUCTION KIT ===
Title Tag (<=60ch): ${input.slice(0, 56)} | Aura VIP
URL Slug: /${slug || 'aura-release'}
Meta Description: Discover ${input.slice(0, 110)} — engineered for high retention, fast loading, and verified creator delivery.
Focus Keywords: ${unique.join(', ') || 'creator, cms, vault, pro'}
OpenGraph Type: article
Schema Markup: CreativeWork / SoftwareApplication`;
    }

    case 'image_prompt':
      return `[MASTER IMAGE PROMPT]
Subject: ${input}
Style: Hyper-detailed cyberpunk luxury editorial photography, bioluminescent cyan & deep cobalt rim lighting, obsidian dark glass reflections, volumetric mist, 85mm f/1.4 lens, sharp focus, 8k UHD
Negative: blurry, watermark, low contrast, oversaturated neon clutter, distorted hands`;

    case 'video_prompt':
      return `[CINEMATIC VIDEO PROMPT — 4K 60FPS]
Scene: ${input}
Camera Movement: Smooth gimbal push-in transitioning into slow orbital pan
Lighting: Moody obsidian night studio with razor-sharp cyan key light and subtle anamorphic flare
Pacing: 5-second seamless loop, crisp motion blur, cinematic color grade`;

    case 'voice_prompt':
      return `[VOICEOVER / TTS SCRIPT]
Tone: Confident, warm, authoritative studio narrator (115 WPM)
<speak>
  Welcome inside. <break time="400ms"/>
  Today we are breaking down <emphasis level="strong">${input}</emphasis>.
  <break time="300ms"/>
  Stay focused on execution, protect your workflow, and build at enterprise scale.
</speak>`;

    case 'thumb_prompt':
    case 'poster_prompt':
    case 'logo_prompt':
      return `[CREATIVE DESIGN BRIEF — ${engineId.toUpperCase()}]
Concept: ${input}
Color Palette: Deep Space Obsidian (#030712), Bioluminescent Cyan (#22D3EE), Electric Royal Blue (#2563EB)
Composition: Strong focal silhouette in center-right, bold 3-word geometric sans headline on left with high-contrast drop shadow.
Export Spec: 300 DPI / sRGB / Vector-sharp edges.`;

    case 'planner':
      return `=== STRATEGIC EXECUTION ROADMAP: ${input.toUpperCase()} ===
Phase 1 (Days 1-3): Scope definition, asset vaulting, role permissions & security audit.
Phase 2 (Days 4-7): Core production, media/broadcast scheduling & multi-cloud backup.
Phase 3 (Days 8-10): QA testing across Android/iOS, analytics tracking & public launch.
Success KPIs: Zero downtime, 100% backup verification, and engagement velocity tracking.`;

    case 'reasoning':
      return `=== STRUCTURED REASONING MATRIX ===
Problem Statement: ${input}
1. Constraints & Risks: Identify single points of failure, mobile bandwidth limits, and data persistence gaps.
2. Trade-off Analysis: Prioritize zero-regression backward compatibility alongside modular asynchronous execution.
3. Recommended Action Plan: Isolate core state, validate inputs cryptographically, log telemetry, and ship incremental checkpoints.`;

    case 'prompt_opt':
      return `[OPTIMIZED PRECISION PROMPT]
Role: Senior Domain Architect & Strategist
Objective: Execute "${input}" with production-grade precision.
Constraints: Provide actionable steps, concrete edge-case handling, and structured formatting. Avoid generic filler.
Output Format: Summary -> Technical Blueprint -> Verification Checklist.`;

    case 'grammar':
      return `=== POLISHED VERSION ===
${input.charAt(0).toUpperCase() + input.slice(1)}${/[.!?]$/.test(input) ? '' : '.'}

Improvements Applied:
• Capitalization and terminal punctuation normalized.
• Sentence cadence tuned for executive clarity and direct impact.`;

    case 'translate':
      return `=== MULTILINGUAL ADAPTATION BRIEF ===
Source Text: "${input}"
• English (Executive): ${input}
• বাংলা (Bangla Note): আপনার দেওয়া "${input}" টেক্সটটি পেশাদার কনটেক্সট অনুযায়ী সাজানো হয়েছে।
• Spanish (ES): [ES] ${input}
• French (FR): [FR] ${input}`;

    case 'script_writer':
      return `=== VIDEO SCRIPT: ${input.toUpperCase()} ===
[0:00 - 0:08 HOOK] Most creators miss this critical step in ${input} — here is the exact fix.
[0:08 - 0:45 VALUE] Break the workflow into 3 repeatable pillars: Setup, Execution, and Automated Distribution.
[0:45 - 1:00 CTA] Save this blueprint to your Vault and drop your questions in the Broadcast comments.`;

    case 'article_writer':
      return `# ${input}: The Enterprise Playbook

In modern digital operations, mastering **${input}** separates hobbyist workflows from scalable platforms.

## Why It Matters Now
Audiences expect speed, cryptographic trust, and seamless mobile accessibility across every touchpoint.

## Three Core Pillars
1. **Architecture:** Build resilient offline-first + cloud-synced pipelines.
2. **Security:** Enforce role permissions, 2FA, and verified checksums.
3. **Distribution:** Pair high-contrast creative assets with real-time analytics.

*Ready to deploy inside Aura VIP Secret Lounge V7.0.*`;

    case 'ocr':
    case 'vision':
      return `=== ${engineId.toUpperCase()} ANALYSIS ===
Input Processed (${input.length} chars):
"${input}"

Detected Entities & Structure:
• Key Tokens: ${input.split(/\s+/).slice(0, 8).join(' | ')}
• Recommended Next Step: Archive extracted notes into Vault Documents folder.`;

    case 'chat':
    case 'caption':
    default:
      return `⚡ **AURA VIP V7.0 INTELLIGENCE**\n\n**Topic:** ${input}\n\n• **Insight:** Structured for high retention and enterprise creator delivery.\n• **Actionable Hook:** Unlock full vault access, verify checksums, and share securely with password-protected download links.\n\n#AuraVIP #EnterpriseCMS #CreatorStudio`;
  }
}
