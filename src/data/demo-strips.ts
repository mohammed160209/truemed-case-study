// Demo strips for the TrueMed case study. Every name, batch, maker and licence
// here is invented. None of it refers to a real product or company.
export type DemoExpectedVerdict =
  | "SPURIOUS"
  | "NSQ"
  | "MANUFACTURER_CAUTION"
  | "CLEAN";

export interface DemoStrip {
  id: string;
  label: string;
  expectedVerdict: DemoExpectedVerdict;
  drugName: string;
  brandName: string;
  genericName: string;
  batchNo: string;
  mfgDate: string;
  expDate: string;
  mrp: string;
  licenseNo: string;
  manufacturerDisplay: string;
  manufacturerQuery: string;
  manufacturerNormalized?: string;
  manufacturerAlertCount?: number;
  manufacturerRiskTier?: string;
  sampleFlaggedDrug?: string;
  alertMonth?: string;
  failureReason?: string;
  sourcePdfUrl?: string;
  qrPayload: string;
  concept?: boolean;
}

const qr = (drug: string, batch: string, mfg: string, exp: string, mfr: string) =>
  JSON.stringify({ drug, batch, mfg, exp, mfr });

export const DEMO_STRIPS: DemoStrip[] = [
  {
    id: 'demo-genuine-amlovia',
    label: 'Amlovia 5 (genuine, concept)',
    expectedVerdict: 'CLEAN',
    drugName: 'Amlodipine Tablets IP 5mg (Amlovia 5)',
    brandName: 'Amlovia 5',
    genericName: 'Amlodipine Besylate Tablets IP 5mg',
    batchNo: 'AM25K14',
    mfgDate: '05/2025',
    expDate: '04/2028',
    mrp: 'Rs. 48.00 / 15 Tabs',
    licenseNo: 'DEMO/27/0005',
    manufacturerDisplay: 'Demo Lifecare E Ltd.',
    manufacturerQuery: 'Demo Lifecare E',
    concept: true,
    qrPayload: qr('Amlovia 5 (Amlodipine Tablets IP 5mg)', 'AM25K14', '05/2025', '04/2028', 'Demo Lifecare E Ltd.'),
  },
  {
    id: 'demo-spurious-cefaxo',
    label: 'Cefaxo 200 (fake alert)',
    expectedVerdict: 'SPURIOUS',
    drugName: 'Cefixime Tablets IP 200mg (Cefaxo 200)',
    brandName: 'Cefaxo 200',
    genericName: 'Cefixime Tablets IP 200mg',
    batchNo: 'CX24117',
    mfgDate: '07/2024',
    expDate: '06/2027',
    mrp: 'Rs. 110.00 / 10 Tabs',
    licenseNo: 'DEMO/25/0001',
    manufacturerDisplay: 'Demo Pharma A Ltd. (name on label)',
    manufacturerQuery: 'Demo Pharma A',
    alertMonth: '2025-06',
    failureReason: 'Did not contain the stated medicine',
    qrPayload: qr('Cefaxo 200 (Cefixime Tablets IP 200mg)', 'CX24117', '07/2024', '06/2027', 'Demo Pharma A Ltd.'),
  },
  {
    id: 'demo-nsq-dexorin',
    label: 'Dexorin (failed lab test)',
    expectedVerdict: 'NSQ',
    drugName: 'Dexamethasone Injection IP (Dexorin)',
    brandName: 'Dexorin',
    genericName: 'Dexamethasone Sodium Phosphate Injection IP',
    batchNo: 'DX24L220',
    mfgDate: '12/2024',
    expDate: '11/2027',
    mrp: 'Rs. 25.00 / 2ml Vial',
    licenseNo: 'DEMO/28/0002',
    manufacturerDisplay: 'Demo Formulations B Pvt. Ltd.',
    manufacturerQuery: 'Demo Formulations B',
    alertMonth: '2025-05',
    failureReason: 'Particulate matter and assay',
    qrPayload: qr('Dexorin (Dexamethasone Injection IP)', 'DX24L220', '12/2024', '11/2027', 'Demo Formulations B Pvt. Ltd.'),
  },
  {
    id: 'demo-clash-glucofine',
    label: 'Glucofine 500 (batch clash)',
    expectedVerdict: 'MANUFACTURER_CAUTION',
    drugName: 'Metformin Tablets IP 500mg (Glucofine 500)',
    brandName: 'Glucofine 500',
    genericName: 'Metformin Hydrochloride Tablets IP 500mg',
    batchNo: '3305',
    mfgDate: '01/2025',
    expDate: '12/2027',
    mrp: 'Rs. 42.00 / 15 Tabs',
    licenseNo: 'DEMO/12/0003',
    manufacturerDisplay: 'Demo Healthcare C Ltd.',
    manufacturerQuery: 'Demo Healthcare C',
    qrPayload: qr('Glucofine 500 (Metformin Tablets IP 500mg)', '3305', '01/2025', '12/2027', 'Demo Healthcare C Ltd.'),
  },
  {
    id: 'demo-clean-paracin',
    label: 'Paracin 650 (not on the list)',
    expectedVerdict: 'CLEAN',
    drugName: 'Paracetamol Tablets IP 650mg (Paracin 650)',
    brandName: 'Paracin 650',
    genericName: 'Paracetamol Tablets IP 650mg',
    batchNo: 'PC25A09',
    mfgDate: '03/2025',
    expDate: '02/2027',
    mrp: 'Rs. 30.00 / 15 Tabs',
    licenseNo: 'DEMO/25/0004',
    manufacturerDisplay: 'Demo Labs D Ltd.',
    manufacturerQuery: 'Demo Labs D',
    qrPayload: qr('Paracin 650 (Paracetamol Tablets IP 650mg)', 'PC25A09', '03/2025', '02/2027', 'Demo Labs D Ltd.'),
  },
];
