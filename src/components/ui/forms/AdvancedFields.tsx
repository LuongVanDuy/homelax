import type { ReactNode } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';

/** Rarely used fields stay available without lengthening the everyday form. */
export function AdvancedFields({ title, description, defaultExpanded = false, children }: {
  title: string; description: string; defaultExpanded?: boolean; children: ReactNode;
}) {
  return <Accordion variant="outlined" disableGutters defaultExpanded={defaultExpanded}
    sx={{ borderRadius: '10px !important', '&::before': { display: 'none' } }}>
    <AccordionSummary expandIcon={<ChevronDown size={18} />} sx={{ minHeight: 56 }}>
      <span>
        <Typography component="span" variant="body2" sx={{ display: 'block', fontWeight: 800 }}>{title}</Typography>
        <Typography component="span" variant="caption" color="text.secondary">{description}</Typography>
      </span>
    </AccordionSummary>
    <AccordionDetails>{children}</AccordionDetails>
  </Accordion>;
}
