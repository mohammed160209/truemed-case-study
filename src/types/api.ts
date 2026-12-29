export type AlertType = 'NSQ' | 'SPURIOUS' | 'RECALL';
export type ReportSeverity = 'SPURIOUS' | 'NSQ' | 'SUSPECT';
export type VerifyVerdict = 'SPURIOUS' | 'NSQ' | 'MANUFACTURER_CAUTION' | 'CLEAN';
export type SupportedLanguage = 'en' | 'kn' | 'hi';

export interface NsqAlertRow {
  id: number;
  drug_name: string;
  brand_name: string | null;
  batch_no: string;
  batch_no_normalized: string;
  mfg_date: string | null;
  exp_date: string | null;
  manufacturer: string;
  manufacturer_normalized: string;
  failure_reason: string;
  alert_type: AlertType;
  reported_by: string | null;
  alert_month: string;
  source_pdf_url: string | null;
  remarks: string | null;
  created_at: string;
}

export interface ManufacturerRow {
  manufacturer_normalized: string;
  display_name: string;
  state_or_city: string | null;
  nsq_count: number;
  spurious_count: number;
  total_alerts: number;
  last_alert_month: string | null;
  risk_tier: 'CRITICAL' | 'HIGH' | 'ELEVATED' | string;
  sample_drugs_json: string | null;
}

export interface BangaloreReportRow {
  id: number;
  drug_name: string;
  batch_no: string;
  severity: ReportSeverity;
  locality: string;
  pharmacy_name: string | null;
  lat: number;
  lng: number;
  notes: string | null;
  verified_against_cdsco: number;
  reported_at: string;
}

export interface SyncLogRow {
  id: number;
  synced_at: string;
  source_url: string | null;
  notices_found: number;
  latest_notice_title: string | null;
  status: string | null;
}

export interface HealthResponse {
  ok: boolean;
  counts: {
    nsqAlerts: number;
    spuriousCount: number;
    manufacturers: number;
    bangaloreReports: number;
  };
  lastSync: SyncLogRow | null;
}

export interface ParsedQrData {
  raw: string;
  format: 'json' | 'gs1' | 'kv' | 'unknown';
  drugName?: string;
  brandName?: string;
  batchNo?: string;
  mfgDate?: string;
  expDate?: string;
  manufacturer?: string;
  gtin?: string;
  mrp?: string;
  mfgLicense?: string;
}

export interface VerifyRequest {
  batchNo?: string;
  drugName?: string;
  manufacturer?: string;
  qrRaw?: string;
  mfgDate?: string;
  expDate?: string;
}

export interface VerifyResponse {
  verdict: VerifyVerdict;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  normalizedBatch: string | null;
  ocrVariantsChecked: string[];
  isExpired: boolean;
  expiryCheckNote: string | null;
  matchedAlerts: NsqAlertRow[];
  relatedDrugAlerts: NsqAlertRow[];
  manufacturerRecord: ManufacturerRow | null;
  bangaloreCommunityCount: number;
  actionChecklist: string[];
  helpline: string;
  parsedQr?: ParsedQrData | null;
}

export interface ExtractedStripData {
  drugName: string | null;
  brandName: string | null;
  batchNo: string | null;
  mfgDate: string | null;
  expDate: string | null;
  manufacturer: string | null;
  mfgLicense: string | null;
  mrp: string | null;
  rawText: string;
  visualAnomalies: string[];
}

export interface ScanImageRequest {
  imageBase64: string;
  mimeType?: string;
  qrRaw?: string;
  fallbackText?: string;
}

export interface ScanImageResponse {
  extracted: ExtractedStripData;
  verification: VerifyResponse;
  aiModelUsed: string;
}

export interface ExplainRequest {
  verdict: VerifyVerdict | string;
  drugName?: string;
  batchNo?: string;
  manufacturer?: string;
  failureReason?: string;
  alertMonth?: string;
  language?: SupportedLanguage;
}

export interface ExplainResponse {
  language: SupportedLanguage;
  summary: string;
  bullets: string[];
  helpline: string;
  modelUsed: string;
}

export interface RegistryResponse {
  items: NsqAlertRow[];
  total: number;
  limit: number;
  offset: number;
  facets: {
    months: string[];
    labs: string[];
    counts: {
      total: number;
      nsq: number;
      spurious: number;
      recall: number;
    };
  };
}

export interface ManufacturersResponse {
  items: ManufacturerRow[];
  total: number;
}

export interface ManufacturerDetailResponse {
  manufacturer: ManufacturerRow;
  alerts: NsqAlertRow[];
}

export interface ReportsResponse {
  items: BangaloreReportRow[];
  total: number;
  localities: string[];
}

export interface CreateReportRequest {
  drugName: string;
  batchNo: string;
  severity?: ReportSeverity;
  locality: string;
  pharmacyName?: string;
  lat?: number;
  lng?: number;
  notes?: string;
}

export interface CdscoNotice {
  title: string;
  date: string | null;
  pdfUrl: string;
  numId: string | null;
}

export interface SyncCdscoResponse {
  ok: boolean;
  syncedAt: string;
  sourceUrl: string;
  noticesFound: number;
  notices: CdscoNotice[];
}
