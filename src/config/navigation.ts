import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BarChart3,
  Brain,
  Compass,
  Database,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Layers,
  Sparkles,
  Trees,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
  path: string;
  icon: LucideIcon;
  group: 'explore' | 'data' | 'models' | 'output';
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    path: '/',
    icon: Sparkles,
    group: 'explore',
  },
  {
    id: 'raw-dataset',
    label: 'Raw Dataset',
    shortLabel: 'Raw Data',
    path: '/raw-dataset',
    icon: Database,
    group: 'data',
  },
  {
    id: 'data-analysis',
    label: 'Data Analysis',
    shortLabel: 'Analysis',
    path: '/data-analysis',
    icon: BarChart3,
    group: 'data',
  },
  {
    id: 'data-preprocessing',
    label: 'Data Preprocessing',
    shortLabel: 'Cleaning',
    path: '/data-preprocessing',
    icon: Layers,
    group: 'data',
  },
  {
    id: 'processed-dataset',
    label: 'Processed Dataset',
    shortLabel: 'Clean Data',
    path: '/processed-dataset',
    icon: FileSpreadsheet,
    group: 'data',
  },
  {
    id: 'tensorflow',
    label: 'TensorFlow',
    shortLabel: 'TensorFlow',
    path: '/models/tensorflow',
    icon: Brain,
    group: 'models',
  },
  {
    id: 'random-forest',
    label: 'Random Forest',
    shortLabel: 'Random Forest',
    path: '/models/random-forest',
    icon: Trees,
    group: 'models',
  },
  {
    id: 'logistic-regression',
    label: 'Logistic Regression',
    shortLabel: 'Logistic Reg',
    path: '/models/logistic-regression',
    icon: Activity,
    group: 'models',
  },
  {
    id: 'model-comparison',
    label: 'Model Comparison',
    shortLabel: 'Comparison',
    path: '/model-comparison',
    icon: GitCompare,
    group: 'models',
  },
  {
    id: 'prediction-explorer',
    label: 'Prediction Explorer',
    shortLabel: 'Explorer',
    path: '/prediction-explorer',
    icon: Compass,
    group: 'output',
  },
  {
    id: 'reports',
    label: 'Reports',
    shortLabel: 'Reports',
    path: '/reports',
    icon: FileText,
    group: 'output',
  },
];

export const GROUP_LABELS: Record<NavItem['group'], string> = {
  explore: 'Ringkasan',
  data: 'Pipeline Data',
  models: 'Machine Learning',
  output: 'Eksplorasi & Laporan',
};
