import { useState } from 'react';
import { Box, ThemeProvider } from '@mui/material';
import { LandlordLanding } from '../LandlordLanding';
import { LandlordCooperation } from '../LandlordCooperation';
import { landlordTheme } from '../landlordDesign';
import type { LandlordRole } from '../landlordContent';

export default function LandlordPage() {
  // Role buttons in the pain-point cards preselect the consultation form.
  const [role, setRole] = useState<LandlordRole | ''>('');
  // Mobile headings fill each line; desktop balances them. Paragraphs avoid a dangling last word.
  return <ThemeProvider theme={landlordTheme}><Box sx={{ bgcolor: '#FFF', typography: 'body1', '& h1, & h2, & h3': { textWrap: { xs: 'pretty', md: 'balance' } }, '& p': { textWrap: 'pretty' } }}>
    <LandlordLanding onChooseRole={setRole} />
    <LandlordCooperation role={role} />
  </Box></ThemeProvider>;
}
