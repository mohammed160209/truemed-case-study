// Invented alert rows modelled on the shape of CDSCO's monthly lists.
import type { AlertType, NsqAlertRow } from '../types/api';

type Seed = [string, string, string, string, AlertType, string, string];
// [brand, generic, batch, maker, type, month, reason]
const SEEDS: Seed[] = [
  ['Cefaxo 200', 'Cefixime Tablets IP 200mg', 'CX24117', 'Demo Pharma A Ltd.', 'SPURIOUS', '2025-06', 'Did not contain the stated medicine'],
  ['Dexorin', 'Dexamethasone Injection IP', 'DX24L220', 'Demo Formulations B Pvt. Ltd.', 'NSQ', '2025-05', 'Particulate matter and assay'],
  ['Sedarin 2', 'Lorazepam Tablets IP 2mg', '3305', 'Demo Remedies E Ltd.', 'NSQ', '2025-03', 'Dissolution'],
  ['Pantozen 40', 'Pantoprazole Gastro-resistant Tablets IP', 'PZ4812', 'Demo Lifesciences F', 'NSQ', '2025-02', 'Assay'],
  ['Azitrol 500', 'Azithromycin Tablets IP 500mg', 'AZ24C66', 'Demo Pharma G (name on label)', 'SPURIOUS', '2025-01', 'Label claims a maker that denies making it'],
  ['Ondavex 4', 'Ondansetron Orally Disintegrating Tablets IP', 'OV1190', 'Demo Labs H Pvt. Ltd.', 'NSQ', '2024-12', 'Description'],
  ['Calvita D3', 'Calcium and Vitamin D3 Tablets', 'CVD0523', 'Demo Nutrition I', 'NSQ', '2024-11', 'Uniformity of content'],
  ['Amoxiclav 625', 'Amoxicillin and Clavulanate Tablets IP', 'AX25B07', 'Demo Pharma J Ltd.', 'NSQ', '2025-04', 'Dissolution'],
  ['Telmira 40', 'Telmisartan Tablets IP 40mg', 'TM24K31', 'Demo Remedies K', 'NSQ', '2025-01', 'Assay'],
  ['Ranozol 150', 'Fluconazole Tablets IP 150mg', 'RZ2409', 'Demo Lifesciences L', 'SPURIOUS', '2025-03', 'Did not contain the stated medicine'],
  ['Montika LC', 'Montelukast and Levocetirizine Tablets', 'ML25A14', 'Demo Healthcare M', 'NSQ', '2025-06', 'Dissolution'],
  ['Atorin 10', 'Atorvastatin Tablets IP 10mg', 'AT2477', 'Demo Pharma N Ltd.', 'NSQ', '2024-12', 'Related substances'],
  ['Clopivex 75', 'Clopidogrel Tablets IP 75mg', 'CV24J02', 'Demo Labs O', 'NSQ', '2025-02', 'Assay'],
  ['Metroxil 400', 'Metronidazole Tablets IP 400mg', 'MX1188', 'Demo Remedies P', 'NSQ', '2025-05', 'Disintegration'],
  ['Glimora 2', 'Glimepiride Tablets IP 2mg', 'GM25C40', 'Demo Pharma Q', 'NSQ', '2025-04', 'Uniformity of content'],
  ['Levocet 5', 'Levocetirizine Tablets IP 5mg', 'LV2461', 'Demo Lifesciences R', 'NSQ', '2024-11', 'Description'],
  ['Cipraz 500', 'Ciprofloxacin Tablets IP 500mg', 'CP24H90', 'Demo Pharma S (name on label)', 'SPURIOUS', '2024-12', 'Label claims a maker that denies making it'],
  ['Omezo 20', 'Omeprazole Capsules IP 20mg', 'OZ25A03', 'Demo Healthcare T', 'NSQ', '2025-01', 'Dissolution'],
  ['Ibuvan 400', 'Ibuprofen Tablets IP 400mg', 'IB2455', 'Demo Labs U', 'NSQ', '2025-03', 'Assay'],
  ['Zincova', 'Zinc Sulphate Dispersible Tablets', 'ZC24F18', 'Demo Nutrition V', 'NSQ', '2025-06', 'Uniformity of weight'],
];

const LABS = ['Central lab (demo)', 'State lab (demo)'];

export const DEMO_ALERTS: NsqAlertRow[] = SEEDS.map(([brand, generic, batch, maker, type, month, reason], i) => ({
  id: i + 1,
  drug_name: `${generic} (${brand})`,
  brand_name: brand,
  batch_no: batch,
  batch_no_normalized: batch.toUpperCase().replace(/[^A-Z0-9]/g, ''),
  mfg_date: null,
  exp_date: null,
  manufacturer: maker,
  manufacturer_normalized: maker.toUpperCase(),
  failure_reason: reason,
  alert_type: type,
  reported_by: LABS[i % 2],
  alert_month: month,
  source_pdf_url: null,
  remarks: null,
  created_at: '2026-01-01T00:00:00Z',
}));
