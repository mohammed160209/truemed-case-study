// Case-study build: every call is answered in the browser from invented demo
// data. No request leaves the page. The real app called a Cloudflare Worker.
import { DEMO_ALERTS } from '../data/demo-alerts';
import type {
  ExplainRequest,
  ExplainResponse,
  HealthResponse,
  NsqAlertRow,
  RegistryResponse,
  ScanImageRequest,
  ScanImageResponse,
  SupportedLanguage,
  SyncCdscoResponse,
  VerifyRequest,
  VerifyResponse,
  VerifyVerdict,
} from '../types/api';

const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 200) : ms));
const norm = (s?: string | null) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function parseQr(raw?: string) {
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    return { drug: j.drug as string | undefined, batch: j.batch as string | undefined, mfg: j.mfg as string | undefined, exp: j.exp as string | undefined, mfr: j.mfr as string | undefined };
  } catch {
    return null;
  }
}

function expired(exp?: string | null) {
  const m = String(exp ?? '').match(/(\d{1,2})\s*[/-]\s*(\d{4})/);
  if (!m) return false;
  const end = new Date(Number(m[2]), Number(m[1]), 1);
  return end.getTime() < Date.now();
}

const CHECKLIST: Record<VerifyVerdict, string[]> = {
  SPURIOUS: ["Don't take it until a pharmacist has checked the pack.", 'Take the strip and your bill back to the chemist.'],
  NSQ: ["Don't take it until a pharmacist has checked the pack.", 'Take the strip and your bill back to the chemist.'],
  MANUFACTURER_CAUTION: ['Keep taking your medicine unless your doctor or pharmacist says otherwise.', 'Ask your pharmacist to check the pack.'],
  CLEAN: ['Check that the print, seal and spelling look right.', 'Buy from a licensed chemist and keep the bill.'],
};

export function judge(req: VerifyRequest): VerifyResponse {
  const q = parseQr(req.qrRaw);
  const batch = norm(req.batchNo || q?.batch);
  const name = norm(req.drugName || q?.drug);
  const exp = req.expDate || q?.exp;
  const hit = batch ? DEMO_ALERTS.find((a) => a.batch_no_normalized === batch) : undefined;
  const brand = norm(hit?.brand_name);
  const nameMatch = Boolean(hit && name && (name.includes(brand) || brand.includes(name.slice(0, 6))));
  let verdict: VerifyVerdict = 'CLEAN';
  let matched: NsqAlertRow[] = [];
  let related: NsqAlertRow[] = [];
  if (hit && nameMatch) {
    verdict = hit.alert_type === 'SPURIOUS' ? 'SPURIOUS' : 'NSQ';
    matched = [hit];
  } else if (hit) {
    verdict = 'MANUFACTURER_CAUTION';
    related = [hit];
  }
  const isExpired = expired(exp);
  return {
    verdict,
    confidence: batch ? (name ? 'HIGH' : 'MEDIUM') : 'LOW',
    normalizedBatch: batch || null,
    ocrVariantsChecked: batch ? [batch] : [],
    isExpired,
    expiryCheckNote: isExpired ? 'This pack is past its expiry date.' : null,
    matchedAlerts: matched,
    relatedDrugAlerts: related,
    manufacturerRecord: null,
    bangaloreCommunityCount: 0,
    actionChecklist: CHECKLIST[verdict],
    helpline: '',
    parsedQr: q
      ? { raw: req.qrRaw!, format: 'json', drugName: q.drug, batchNo: q.batch, mfgDate: q.mfg, expDate: q.exp, manufacturer: q.mfr }
      : null,
  };
}

export async function getHealth(): Promise<HealthResponse> {
  return {
    ok: true,
    counts: { nsqAlerts: DEMO_ALERTS.length, spuriousCount: DEMO_ALERTS.filter((a) => a.alert_type === 'SPURIOUS').length, manufacturers: 20, bangaloreReports: 0 },
    lastSync: null,
  };
}

export async function verifyBatch(payload: VerifyRequest): Promise<VerifyResponse> {
  await wait(900);
  return judge(payload);
}

export async function scanImage(payload: ScanImageRequest): Promise<ScanImageResponse> {
  await wait(1600);
  const q = parseQr(payload.qrRaw);
  const text = payload.fallbackText ?? '';
  const pick = (re: RegExp) => text.match(re)?.[1]?.trim() ?? null;
  const batchNo = q?.batch ?? pick(/B\.No\.?:?\s*(\S+)/i);
  const brandName = pick(/Brand:\s*(.+)/i) ?? q?.drug?.split(' (')[0] ?? null;
  const drugName = pick(/Drug:\s*(.+)/i) ?? q?.drug ?? null;
  const mfgDate = q?.mfg ?? pick(/MFG\.?:?\s*(\S+)/i);
  const expDate = q?.exp ?? pick(/EXP\.?:?\s*(\S+)/i);
  const manufacturer = q?.mfr ?? pick(/Mfg by:\s*(.+)/i);
  const verification = judge({ batchNo: batchNo ?? undefined, drugName: brandName ?? drugName ?? undefined, expDate: expDate ?? undefined, qrRaw: payload.qrRaw });
  return {
    extracted: {
      drugName, brandName, batchNo, mfgDate, expDate, manufacturer,
      mfgLicense: pick(/Lic:\s*(\S+)/i), mrp: pick(/M\.R\.P\.?:?\s*(.+)/i),
      rawText: text || payload.qrRaw || '', visualAnomalies: [],
    },
    verification,
    aiModelUsed: 'Vision model (simulated for the demo)',
  };
}

export const EXPLAIN: Record<SupportedLanguage, Record<VerifyVerdict, [string, string[]]>> = {
  en: {
    SPURIOUS: ['This batch matches a fake-medicine alert from the drug regulator.', ["Don't take it until a pharmacist has checked the pack.", 'Take the strip and your bill back to the chemist.', 'Demo result. The data is invented.']],
    NSQ: ['This batch failed a government lab test.', ["Don't take it until a pharmacist has checked the pack.", 'Take the strip and your bill back to the chemist.', 'Demo result. The data is invented.']],
    MANUFACTURER_CAUTION: ['The batch number matches an alert for a different medicine. It is probably not the same product.', ['Keep taking your medicine unless your doctor or pharmacist says otherwise.', 'Ask your pharmacist to check the pack.']],
    CLEAN: ["This batch isn't on the alert list I have. That doesn't prove the pack is genuine.", ['Check that the print, seal and spelling look right.', 'Buy from a licensed chemist and keep the bill.']],
  },
  hi: {
    SPURIOUS: ['यह बैच ड्रग रेगुलेटर की नकली दवा वाली चेतावनी से मेल खाता है।', ['फ़ार्मासिस्ट से जाँच करवाए बिना यह दवा न लें।', 'पत्ता और बिल केमिस्ट के पास वापस ले जाएँ।', 'यह डेमो नतीजा है, इसका डेटा काल्पनिक है।']],
    NSQ: ['यह बैच सरकारी लैब जाँच में फ़ेल हुआ था।', ['फ़ार्मासिस्ट से जाँच करवाए बिना यह दवा न लें।', 'पत्ता और बिल केमिस्ट के पास वापस ले जाएँ।', 'यह डेमो नतीजा है, इसका डेटा काल्पनिक है।']],
    MANUFACTURER_CAUTION: ['यह बैच नंबर किसी दूसरी दवा की चेतावनी से मेल खाता है। शायद यह वही दवा नहीं है।', ['डॉक्टर या फ़ार्मासिस्ट के कहे बिना दवा बंद न करें।', 'फ़ार्मासिस्ट से पैक जाँचने को कहें।']],
    CLEAN: ['यह बैच मेरी चेतावनी सूची में नहीं है। इससे यह साबित नहीं होता कि दवा असली है।', ['देखें कि छपाई, सील और स्पेलिंग ठीक हैं।', 'लाइसेंस वाले केमिस्ट से खरीदें और बिल रखें।']],
  },
  kn: {
    SPURIOUS: ['ಈ ಬ್ಯಾಚ್ ನಕಲಿ ಔಷಧಿ ಎಚ್ಚರಿಕೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.', ['ಫಾರ್ಮಸಿಸ್ಟ್ ಪರಿಶೀಲಿಸುವವರೆಗೆ ಈ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.', 'ಸ್ಟ್ರಿಪ್ ಮತ್ತು ಬಿಲ್ ಅನ್ನು ಕೆಮಿಸ್ಟ್‌ಗೆ ಹಿಂತಿರುಗಿಸಿ.', 'ಇದು ಡೆಮೊ ಫಲಿತಾಂಶ, ಡೇಟಾ ಕಾಲ್ಪನಿಕ.']],
    NSQ: ['ಈ ಬ್ಯಾಚ್ ಸರ್ಕಾರಿ ಪ್ರಯೋಗಾಲಯ ಪರೀಕ್ಷೆಯಲ್ಲಿ ವಿಫಲವಾಗಿದೆ.', ['ಫಾರ್ಮಸಿಸ್ಟ್ ಪರಿಶೀಲಿಸುವವರೆಗೆ ಈ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.', 'ಸ್ಟ್ರಿಪ್ ಮತ್ತು ಬಿಲ್ ಅನ್ನು ಕೆಮಿಸ್ಟ್‌ಗೆ ಹಿಂತಿರುಗಿಸಿ.', 'ಇದು ಡೆಮೊ ಫಲಿತಾಂಶ, ಡೇಟಾ ಕಾಲ್ಪನಿಕ.']],
    MANUFACTURER_CAUTION: ['ಈ ಬ್ಯಾಚ್ ಸಂಖ್ಯೆ ಬೇರೆ ಔಷಧಿಯ ಎಚ್ಚರಿಕೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ. ಇದು ಅದೇ ಔಷಧಿ ಆಗಿರದಿರಬಹುದು.', ['ವೈದ್ಯರು ಅಥವಾ ಫಾರ್ಮಸಿಸ್ಟ್ ಹೇಳದ ಹೊರತು ಔಷಧಿ ನಿಲ್ಲಿಸಬೇಡಿ.', 'ಪ್ಯಾಕ್ ಪರಿಶೀಲಿಸಲು ಫಾರ್ಮಸಿಸ್ಟ್‌ಗೆ ಕೇಳಿ.']],
    CLEAN: ['ಈ ಬ್ಯಾಚ್ ನನ್ನ ಎಚ್ಚರಿಕೆ ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ. ಇದರಿಂದ ಔಷಧಿ ಅಸಲಿ ಎಂದು ಖಚಿತವಾಗುವುದಿಲ್ಲ.', ['ಮುದ್ರಣ, ಸೀಲ್ ಮತ್ತು ಕಾಗುಣಿತ ಸರಿಯಾಗಿದೆಯೇ ನೋಡಿ.', 'ಪರವಾನಗಿ ಇರುವ ಕೆಮಿಸ್ಟ್‌ನಿಂದ ಖರೀದಿಸಿ ಮತ್ತು ಬಿಲ್ ಇಟ್ಟುಕೊಳ್ಳಿ.']],
  },
};

export async function explainVerdict(payload: ExplainRequest): Promise<ExplainResponse> {
  await wait(700);
  const lang = payload.language ?? 'en';
  const v = (payload.verdict in EXPLAIN.en ? payload.verdict : 'CLEAN') as VerifyVerdict;
  const [summary, bullets] = EXPLAIN[lang][v];
  return { language: lang, summary, bullets, helpline: '', modelUsed: 'Prewritten for the demo' };
}

export async function getRegistry(params: {
  q?: string; type?: 'ALL' | 'NSQ' | 'SPURIOUS' | 'RECALL'; month?: string; lab?: string; manufacturer?: string; limit?: number; offset?: number;
}): Promise<RegistryResponse> {
  await wait(250);
  const q = norm(params.q);
  let rows = DEMO_ALERTS.filter(
    (a) =>
      (!q || norm(a.drug_name + a.batch_no + a.manufacturer).includes(q)) &&
      (!params.type || params.type === 'ALL' || a.alert_type === params.type) &&
      (!params.month || a.alert_month === params.month) &&
      (!params.lab || a.reported_by === params.lab)
  );
  rows = rows.sort((a, b) => b.alert_month.localeCompare(a.alert_month));
  const limit = params.limit ?? 20, offset = params.offset ?? 0;
  return {
    items: rows.slice(offset, offset + limit),
    total: rows.length,
    limit,
    offset,
    facets: {
      months: [...new Set(DEMO_ALERTS.map((a) => a.alert_month))].sort().reverse(),
      labs: [...new Set(DEMO_ALERTS.map((a) => a.reported_by ?? ''))],
      counts: {
        total: DEMO_ALERTS.length,
        nsq: DEMO_ALERTS.filter((a) => a.alert_type === 'NSQ').length,
        spurious: DEMO_ALERTS.filter((a) => a.alert_type === 'SPURIOUS').length,
        recall: 0,
      },
    },
  };
}

export async function syncCdsco(): Promise<SyncCdscoResponse> {
  throw new Error('Live sync is not part of the demo.');
}

// Not used in the case-study build (factory, map and reporting screens were cut).
export async function getManufacturers(): Promise<never> { throw new Error('Not in the demo'); }
export async function getManufacturerDetail(): Promise<never> { throw new Error('Not in the demo'); }
export async function getReports(): Promise<never> { throw new Error('Not in the demo'); }
export async function createReport(): Promise<never> { throw new Error('Not in the demo'); }
