import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ArrowRight, BarChart3, Building2, Clock3, HandCoins, Headset, Link2, Minus, Plus } from 'lucide-react';
import { PublicContainer } from '../../../components/public';
import { PublicLink } from '../../../app/router/PublicLink';
import { routePaths } from '../../../app/router/routePaths';
import { designTokens } from '../../../app/theme/tokens';
import { publicBrand } from '../../../app/theme/publicBrand';
import { PublicIntakeForm } from '../../intake/PublicIntakeForm';
import { partnerAudiences, partnerBenefits, partnerCommissionStages, partnerFaqs, partnerHero, partnerSections, partnerSteps } from '../partnerContent';
import type { AppIdentity } from '../../auth/identityStore';
import { CtvToolsSection } from '../../affiliate/components/CtvToolsSection';

/**
 * CTV landing page laid out from the 2026-11-21 ChatGPT design: warm/white alternating bands,
 * open (borderless) benefit grid, numbered audiences and steps, three commission states,
 * one registration form beside its heading, then the FAQ. Brand orange and Inter are kept.
 */
const accent = publicBrand.orange;
const navy = designTokens.colors.navy[900];
const muted = designTokens.colors.neutral[600];
const warm = '#FFFAF6';
const hairline = `1px solid ${designTokens.colors.neutral[200]}`;
const heading = { fontSize: { xs: '1.5rem', md: '2rem' }, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-.025em', color: navy };
const cardTitle = { fontSize: '1rem', fontWeight: 700, lineHeight: 1.4, color: navy };
const cardBody = { fontSize: '.9375rem', lineHeight: 1.7, color: muted };
const icons = [Building2, Link2, Clock3, Headset, BarChart3, HandCoins];
const stageDots = [accent, designTokens.colors.status.info, designTokens.colors.status.success];

function Band({ tone = 'white', children, ...props }: { tone?: 'white' | 'warm'; children: React.ReactNode; id?: string; 'aria-labelledby'?: string }) {
  return <Box component="section" {...props} sx={{ bgcolor: tone === 'warm' ? warm : '#FFF', py: { xs: 6, md: 9 }, scrollMarginTop: 80 }}>
    <PublicContainer>{children}</PublicContainer>
  </Box>;
}

export default function PartnerPage({ currentUser }: { currentUser: AppIdentity }) {
  return <Box sx={{ bgcolor: '#FFF', color: navy, '& h1, & h2, & h3': { textWrap: 'balance' }, '& p': { textWrap: 'pretty' },
    '& .MuiButton-root': { borderRadius: '999px', minHeight: 48, px: 3, fontWeight: 700 } }}>
    <Band tone="warm" aria-labelledby="partner-title">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.05fr) minmax(0, .95fr)' }, gap: { xs: 4, md: 8 }, alignItems: 'center' }}>
        <Stack sx={{ gap: 3, alignItems: 'flex-start' }}>
          <Typography sx={{ color: accent, fontWeight: 700, fontSize: '.8125rem', textTransform: 'uppercase', letterSpacing: '.1em' }}>{partnerHero.eyebrow}</Typography>
          <Typography id="partner-title" className="partner-hero-title" component="h1" sx={{
            fontSize: { xs: 'clamp(1.35rem, 7vw, 1.875rem)', sm: '2.5rem', md: 'clamp(1.5rem, 3.45vw, 3rem)' },
            fontWeight: 800, lineHeight: 1.36, letterSpacing: '-.03em', textTransform: 'uppercase', color: navy,
          }}>
            {partnerHero.title}{' '}<Box component="span" sx={{ display: 'block', color: accent }}>{partnerHero.highlight}</Box>
          </Typography>
          <Typography sx={{ fontSize: '1.0625rem', lineHeight: 1.75, color: muted, maxWidth: 520 }}>{partnerHero.description}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2.5, alignItems: { sm: 'center' }, width: { xs: '100%', sm: 'auto' } }}>
            <Button component={PublicLink} to={`${routePaths.partner}#partner-registration`} variant="contained" endIcon={<ArrowRight size={18} />}>Trở thành CTV ngay</Button>
            <Typography component={PublicLink} to={`${routePaths.partner}#partner-steps`} sx={{ color: navy, fontWeight: 700, fontSize: '.9375rem', textDecoration: 'none', borderBottom: `1.5px solid ${navy}`, pb: .25, alignSelf: { xs: 'flex-start', sm: 'auto' },
              '&:hover': { color: accent, borderColor: accent } }}>Cách hoạt động</Typography>
          </Stack>
          <Typography sx={{ fontSize: '.8125rem', color: muted }}>{partnerHero.note}</Typography>
        </Stack>
        <Box sx={{ position: 'relative', aspectRatio: { xs: '4 / 3', md: '1 / 1' }, borderRadius: '20px', overflow: 'hidden', boxShadow: '0 24px 48px -24px rgba(16,29,48,.35)' }}>
          <Box component="img" src="/images/partner-hero-bedroom.png" alt="Không gian phòng ở minh họa của Homelax" fetchPriority="high"
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        </Box>
      </Box>
    </Band>

    {currentUser && <Box sx={{ pt: { xs: 5, md: 7 } }}><PublicContainer><CtvToolsSection currentUser={currentUser} /></PublicContainer></Box>}

    <Band aria-labelledby="partner-benefits" id="quyen-loi">
      <Typography id="partner-benefits" component="h2" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{partnerSections.benefits}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, columnGap: { sm: 5, md: 8 }, rowGap: { xs: 4, md: 6 } }}>
        {partnerBenefits.map((item, index) => {
          const Icon = icons[index] ?? Building2;
          return <Box key={item.title}>
            <Box sx={{ display: 'inline-grid', placeItems: 'center', width: 44, height: 44, borderRadius: '50%', bgcolor: alpha(accent, .1), color: accent, mb: 2 }}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></Box>
            <Typography component="h3" sx={{ ...cardTitle, mb: 1 }}>{item.title}</Typography>
            <Typography sx={cardBody}>{item.description}</Typography>
          </Box>;
        })}
      </Box>
    </Band>

    <Band tone="warm" aria-labelledby="partner-audiences">
      <Typography id="partner-audiences" component="h2" sx={{ ...heading, mb: { xs: 4, md: 5 } }}>{partnerSections.audiences}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 3, md: 4 } }}>
        {partnerAudiences.map((item, index) => <Box key={item.title} sx={{ borderTop: hairline, pt: 2.5 }}>
          <Typography aria-hidden="true" sx={{ color: accent, fontWeight: 600, fontSize: '.8125rem', letterSpacing: '.08em', mb: 2.5 }}>0{index + 1}</Typography>
          <Typography component="h3" sx={{ ...cardTitle, mb: 1 }}>{item.title}</Typography>
          <Typography sx={cardBody}>{item.description}</Typography>
        </Box>)}
      </Box>
    </Band>

    <Band id="partner-steps" aria-labelledby="partner-steps-title">
      <Typography id="partner-steps-title" component="h2" sx={{ ...heading, mb: { xs: 4, md: 5 } }}>{partnerSections.steps}</Typography>
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(5, minmax(0, 1fr))' }, gap: { xs: 3.5, md: 4 } }}>
        {partnerSteps.map((step, index) => <Box component="li" key={step.title}>
          <Box aria-hidden="true" sx={{ display: 'inline-grid', placeItems: 'center', width: 40, height: 40, borderRadius: '50%', bgcolor: alpha(accent, .1), color: accent, fontSize: '.8125rem', fontWeight: 700, mb: 2.5 }}>0{index + 1}</Box>
          <Typography component="h3" sx={{ ...cardTitle, mb: 1 }}>{step.title}</Typography>
          <Typography sx={cardBody}>{step.description}</Typography>
        </Box>)}
      </Box>
    </Band>

    <Band tone="warm" id="hoa-hong" aria-labelledby="partner-policy">
      <Typography id="partner-policy" component="h2" sx={{ ...heading, mb: { xs: 4, md: 5 } }}>{partnerSections.commission}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
        {partnerCommissionStages.map((stage, index) => <Box key={stage.title} sx={{ bgcolor: '#FFF', border: hairline, borderRadius: '16px', p: { xs: 2.5, md: 3 } }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, mb: 1.25 }}>
            <Box aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: stageDots[index] }} />
            <Typography component="h3" sx={cardTitle}>{stage.title}</Typography>
          </Stack>
          <Typography sx={cardBody}>{stage.description}</Typography>
        </Box>)}
      </Box>
    </Band>

    <Band id="partner-registration" aria-labelledby="partner-forms">
      {/* Anchor kept for the "Tư vấn cộng tác viên" link on /lien-he; the design has a single form. */}
      <Box id="partner-consultation" sx={{ scrollMarginTop: 80, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, .8fr) minmax(0, 1.2fr)' }, gap: { xs: 4, md: 8 }, alignItems: 'start' }}>
        <Box>
          <Typography id="partner-forms" component="h2" sx={{ ...heading, mb: 2 }}>{partnerSections.registration}</Typography>
          <Typography sx={{ ...cardBody, fontSize: '1rem', maxWidth: 380 }}>{partnerSections.registrationLead}</Typography>
          <Typography sx={{ ...cardBody, fontSize: '.8125rem', mt: 3, maxWidth: 380 }}>Đăng ký được tiếp nhận để xét duyệt. Tài khoản và quyền CTV do quản trị viên phê duyệt riêng.</Typography>
        </Box>
        <Box sx={{ bgcolor: '#FFF', border: hairline, borderRadius: '20px', p: { xs: 2.5, sm: 3.5 }, boxShadow: '0 24px 48px -32px rgba(16,29,48,.25)' }}>
          <PublicIntakeForm kind="collaborator_registration" collaborator appearance="feature" showHeader={false} title="Đăng ký làm CTV" submitLabel="Đăng ký trở thành CTV" />
        </Box>
      </Box>
    </Band>

    <Band id="faq" aria-labelledby="partner-faq">
      <Typography id="partner-faq" component="h2" sx={{ ...heading, mb: { xs: 3, md: 4 } }}>{partnerSections.faq}</Typography>
      <Box sx={{ borderTop: hairline }}>{partnerFaqs.map((faq, index) => <Accordion key={faq.question} disableGutters elevation={0} defaultExpanded={index === 0} square
        sx={{ bgcolor: 'transparent', borderBottom: hairline, '&:before': { display: 'none' },
          '& .faq-plus': { display: 'block' }, '& .faq-minus': { display: 'none' },
          '&.Mui-expanded .faq-plus': { display: 'none' }, '&.Mui-expanded .faq-minus': { display: 'block' } }}>
        <AccordionSummary expandIcon={<Box sx={{ color: accent, display: 'flex' }}><Plus className="faq-plus" size={18} /><Minus className="faq-minus" size={18} /></Box>}
          id={`partner-faq-${index}-header`} aria-controls={`partner-faq-${index}-content`}
          sx={{ px: 0, minHeight: 64, '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'none' } }}>
          <Typography component="h3" sx={{ ...cardTitle, fontSize: '1rem' }}>{faq.question}</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 0, pt: 0, pb: 3 }}><Typography sx={cardBody}>{faq.answer}</Typography></AccordionDetails>
      </Accordion>)}</Box>
    </Band>
  </Box>;
}
