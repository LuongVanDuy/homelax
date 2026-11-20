import { Box } from '@mui/material';
import { homeBriefMetrics } from '../homeContent';
import { AnimatedMetric } from './AnimatedMetric';

/** Metrics shown inside the floating card that overlaps the bottom of the Home hero. */
export function HomeImpact() {
  return <Box component="dl" aria-label="Quy mô Homelax" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', m: 0 }}>
    {homeBriefMetrics.map((metric, index) => <AnimatedMetric key={metric.label} {...metric} index={index} />)}
  </Box>;
}
