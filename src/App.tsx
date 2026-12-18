import { lazy, Suspense } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';

const OverviewPage = lazy(() => import('@/pages/OverviewPage'));
const RawDatasetPage = lazy(() => import('@/pages/RawDatasetPage'));
const DataAnalysisPage = lazy(() => import('@/pages/DataAnalysisPage'));
const DataPreprocessingPage = lazy(() => import('@/pages/DataPreprocessingPage'));
const ProcessedDatasetPage = lazy(() => import('@/pages/ProcessedDatasetPage'));
const TensorFlowPage = lazy(() => import('@/pages/TensorFlowPage'));
const RandomForestPage = lazy(() => import('@/pages/RandomForestPage'));
const LogisticRegressionPage = lazy(() => import('@/pages/LogisticRegressionPage'));
const ModelComparisonPage = lazy(() => import('@/pages/ModelComparisonPage'));
const PredictionExplorerPage = lazy(() => import('@/pages/PredictionExplorerPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));

function RouteSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-8 w-64 rounded-xl bg-white/10" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white/5 border border-border-subtle" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white/5 border border-border-subtle" />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <Suspense fallback={<RouteSkeleton />}>
          <Routes location={location}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/raw-dataset" element={<RawDatasetPage />} />
            <Route path="/data-analysis" element={<DataAnalysisPage />} />
            <Route path="/data-preprocessing" element={<DataPreprocessingPage />} />
            <Route path="/processed-dataset" element={<ProcessedDatasetPage />} />
            <Route path="/models/tensorflow" element={<TensorFlowPage />} />
            <Route path="/models/random-forest" element={<RandomForestPage />} />
            <Route path="/models/logistic-regression" element={<LogisticRegressionPage />} />
            <Route path="/model-comparison" element={<ModelComparisonPage />} />
            <Route path="/prediction-explorer" element={<PredictionExplorerPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppLayout>
        <AnimatedRoutes />
      </AppLayout>
    </HashRouter>
  );
}

export default App;
