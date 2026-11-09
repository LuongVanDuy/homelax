import { useRef, useState } from 'react';
import { Box, Button, ButtonBase, Collapse, IconButton, Stack, Typography } from '@mui/material';
import {
  AlertCircle, ArrowRight, Building2, Calculator, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, ClipboardCheck,
  FileText, Home, Landmark, Layers, MessageSquareWarning, MessageSquareText, MonitorCog, PhoneCall, Scale, ShieldAlert,
  ShieldCheck, Star, TrendingUp, UserRound, Users, Workflow, Wrench, ZoomIn, type LucideIcon,
} from 'lucide-react';
import { PublicContainer } from '../../components/public';
import ImageLightboxModal from '../../components/ui/media/ImageLightboxModal';
import { homeBriefMetrics } from '../home/homeContent';
import { homeDesign } from '../home/homeDesign';
import { metricIcons, useMetricCount } from '../home/components/AnimatedMetric';
import { landlordDesign as design } from './landlordDesign';
import { landlordCases, landlordHero, landlordModel, landlordPainPoints, landlordServiceGroups, type LandlordRole } from './landlordContent';

export const landlordIcons: Record<string, LucideIcon> = {
  home: Home, phone: PhoneCall, calculator: Calculator, shield: ShieldAlert, users: Users, alert: MessageSquareWarning,
  layers: Layers, file: FileText, workflow: Workflow, monitor: MonitorCog, clipboard: ClipboardCheck, wrench: Wrench,
  scale: Scale, landmark: Landmark, trending: TrendingUp, shieldCheck: ShieldCheck,
};

export const landlordStyles = {
  eyebrow: { color: design.accent, fontSize: '.8125rem', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' },
  heading: { fontSize: { xs: '6vw', sm: '1.75rem', md: '2.5rem' }, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-.03em', color: design.navy },
  body: { fontSize: '1rem', lineHeight: 1.75, color: design.muted },
  section: { py: { xs: 7, md: 10 } },
  iconBox: { width: 44, height: 44, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '10px', bgcolor: '#FFF4E8', color: design.accent, border: '1px solid #FBD9B4' },
} as const;
const s = landlordStyles;
const consultationHref = '#landlord-consultation';

function HeroMetric({ value, label, index }: { value: string; label: string; index: number }) {
  const { ref, count, entered } = useMetricCount(value, index);
  const Icon = metricIcons[index] ?? metricIcons[0];
  return <Stack ref={ref} sx={{ minWidth: 0, alignItems: 'flex-start', gap: { xs: 1, md: 1.5 }, pl: { xs: 1.5, md: 4 }, borderLeft: index ? '1px solid rgba(255,255,255,.18)' : 'none',
    '@keyframes landlordMetricEnter': { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
    animation: entered ? `landlordMetricEnter 600ms ease-out ${index * 120}ms both` : 'none' }}>
    <Box sx={{ display: 'flex', color: homeDesign.accent }}><Icon size={28} strokeWidth={1.7} aria-hidden="true" /></Box>
    <Typography component="dd" aria-label={value} sx={{ m: 0, order: 1, fontSize: { xs: '1.75rem', sm: '2.75rem', md: '3rem' }, lineHeight: 1.15, fontWeight: 700, letterSpacing: '-.045em', fontVariantNumeric: 'tabular-nums', color: '#FFF' }}>
      <span aria-hidden="true">{count}<Box component="span" sx={{ color: homeDesign.accent, ml: .25 }}>+</Box></span>
    </Typography>
    <Typography component="dt" sx={{ order: 2, fontSize: { xs: '.8125rem', sm: '.875rem' }, color: '#E2E8F0' }}>{label}</Typography>
  </Stack>;
}

function HeroMetrics() {
  return <Box component="section" aria-label="Quy mô Homelax" sx={{ py: { xs: 3, md: 4 }, bgcolor: homeDesign.navy }}>
    <PublicContainer>
      <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {homeBriefMetrics.map((metric, index) => <HeroMetric key={metric.label} {...metric} index={index} />)}
      </Box>
    </PublicContainer>
  </Box>;
}

function Hero() {
  return <>
    <Box component="section" aria-labelledby="landlord-title" sx={{ background: 'linear-gradient(180deg, #F1F5F9 0%, #FFF 100%)' }}>
      <PublicContainer>
        {/* The portrait bleeds to the section's top and bottom edges, so it scales with the copy at every width. */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.35fr) minmax(0, 1fr)' }, gap: { xs: 0, md: 6 }, alignItems: 'stretch' }}>
          <Stack sx={{ py: { xs: 5, md: 8 }, gap: 2.5, alignItems: 'flex-start', justifyContent: 'center' }}>
            <Typography sx={{ ...s.eyebrow, fontSize: { xs: '3.2vw', sm: '.8125rem' }, letterSpacing: { xs: '.04em', md: '.08em' }, whiteSpace: 'nowrap', px: { xs: 1, md: 1.5 }, py: { xs: .5, md: .75 }, borderRadius: 1, bgcolor: '#FFF1E0' }}>{landlordHero.eyebrow}</Typography>
            <Typography id="landlord-title" className="landlord-hero-title" component="h1" sx={{ fontSize: { xs: '8.4vw', sm: '2.75rem', md: '2.125rem', lg: '3rem' }, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-.02em', textTransform: 'uppercase', color: design.navy }}>
              {landlordHero.title}<Box component="span" sx={{ display: 'block', color: design.accent }}>{landlordHero.highlight}</Box>
            </Typography>
            {landlordHero.description.map(paragraph => <Typography key={paragraph} sx={{ ...s.body, fontSize: { xs: '1.0625rem', md: '1.125rem' }, lineHeight: { xs: 1.8, md: 1.75 } }}>{paragraph}</Typography>)}
            <Stack component="ul" sx={{ listStyle: 'none', p: 0, m: 0, gap: 1.25 }}>
              {landlordHero.benefits.map(item => <Stack component="li" key={item} direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
                <Box sx={{ width: 26, height: 26, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#FFF1E0', border: '1px solid #FBD9B4', color: design.accent }}><Check size={15} aria-hidden="true" /></Box>
                <Typography sx={{ fontSize: { xs: '1rem', md: '1.0625rem' }, color: design.navy }}>{item}</Typography>
              </Stack>)}
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, width: { xs: '100%', sm: 'auto' } }}>
              <Button component="a" href={consultationHref} variant="contained" size="large" sx={{ fontWeight: 800, minHeight: 52, px: 3 }}>{landlordHero.primaryCta}</Button>
              <Button component="a" href="#landlord-model" variant="outlined" color="secondary" size="large" sx={{ fontWeight: 800, minHeight: 52, px: 3 }}>{landlordHero.secondaryCta}</Button>
            </Stack>
          </Stack>
          <Box sx={{ position: 'relative', minHeight: { xs: 0, md: 620 }, aspectRatio: { xs: '4 / 5', md: 'auto' }, overflow: 'hidden' }}>
            <Box component="img" src="/images/landlord-hero-owners.webp" alt="Hai người ngồi cạnh nhau trên sofa, một người mặc áo polo cam Homelax" fetchPriority="high"
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 70%' }} />
          </Box>
        </Box>
      </PublicContainer>
    </Box>
    <HeroMetrics />
  </>;
}

function PainPoints({ onChooseRole }: { onChooseRole: (role: LandlordRole) => void }) {
  const { conclusion } = landlordPainPoints;
  return <Box component="section" aria-labelledby="landlord-pain" sx={{ ...s.section, bgcolor: '#EEF2F6' }}>
    <PublicContainer>
      <Typography sx={s.eyebrow}>{landlordPainPoints.eyebrow}</Typography>
      <Typography id="landlord-pain" component="h2" sx={{ ...s.heading, mt: 1 }}>{landlordPainPoints.title} <Box component="span" sx={{ color: design.accent }}>{landlordPainPoints.highlight}</Box></Typography>
      <Box sx={{ mt: { xs: 4, md: 6 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
        {landlordPainPoints.roles.map(role => <Box key={role.label} sx={{ bgcolor: '#FFF', borderRadius: '16px', border: `1px solid ${design.border}`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ p: { xs: 3, md: 4 }, bgcolor: '#F8FAFC', borderBottom: `1px solid ${design.border}` }}>
            <Typography sx={s.eyebrow}>{role.label}</Typography>
            <Typography component="h3" sx={{ mt: 1.5, fontSize: { xs: '1.125rem', md: '1.1875rem' }, fontWeight: 800, lineHeight: 1.35, color: design.navy }}>{role.title}</Typography>
            <Typography sx={{ ...s.body, mt: 1.5 }}>{role.description}</Typography>
          </Box>
          <Stack sx={{ p: { xs: 3, md: 4 }, flex: 1 }}>
            {role.items.map((item, index) => {
              const Icon = landlordIcons[item.icon] ?? AlertCircle;
              return <Stack key={item.title} direction={{ xs: 'column', sm: 'row' }} sx={{ gap: { xs: 1.25, sm: 2 }, py: 2.5, borderTop: index ? `1px solid ${design.border}` : 0 }}>
                <Box sx={s.iconBox}><Icon size={22} aria-hidden="true" /></Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, color: design.navy, fontSize: { xs: '1rem', sm: '1.0625rem' } }}>{item.title}</Typography>
                  <Typography sx={{ ...s.body, mt: .5 }}>{item.description}</Typography>
                </Box>
              </Stack>;
            })}
            <Box sx={{ mt: 'auto', pt: 3 }}>
              <Button component="a" href={consultationHref} variant="contained" color="secondary" endIcon={<ArrowRight size={18} />}
                onClick={() => onChooseRole(role.role)} sx={{ fontWeight: 800 }}>{role.cta}</Button>
            </Box>
          </Stack>
        </Box>)}
      </Box>
      <Box sx={{ mt: 4, p: { xs: 2.5, md: 3.5 }, bgcolor: '#FFF', borderRadius: '12px', borderLeft: `5px solid ${design.accent}`, boxShadow: design.shadow }}>
        <Typography sx={{ fontWeight: 700, fontSize: { xs: '1rem', md: '1.25rem' }, lineHeight: 1.6, color: design.navy }}>
          {conclusion.before}<Box component="span" sx={{ color: design.accent }}>{conclusion.first}</Box>{conclusion.middle}
          <Box component="span" sx={{ color: design.accent }}>{conclusion.second}</Box>{conclusion.after}
        </Typography>
      </Box>
    </PublicContainer>
  </Box>;
}

function OperatingModel() {
  return <Box component="section" id="landlord-model" aria-labelledby="landlord-model-title" sx={{ ...s.section, bgcolor: design.navy, color: '#FFF', scrollMarginTop: 80 }}>
    <PublicContainer>
      <Box sx={{ maxWidth: 1120, mx: 'auto' }}>
        <Box sx={{ textAlign: 'center', maxWidth: 1000, mx: 'auto' }}>
          <Typography id="landlord-model-title" component="h2" sx={{ fontSize: { xs: '2rem', md: '3.25rem' }, fontWeight: 800, letterSpacing: '-.02em', textTransform: 'uppercase', color: design.accent }}>{landlordModel.title}</Typography>
          <Typography sx={{ mt: 1, fontSize: { xs: '1.25rem', md: '2rem' }, fontWeight: 800, textTransform: 'uppercase' }}>{landlordModel.subtitle} <Box component="span" sx={{ color: design.accent }}>{landlordModel.highlight}</Box></Typography>
        </Box>
        <Stack direction="row" sx={{ mt: 5, pt: 5, borderTop: '1px solid rgba(255,255,255,.12)', justifyContent: 'center', alignItems: 'center', gap: { xs: 3, md: 10 } }}>
          {landlordModel.stats.map((stat, index) => <Stack key={stat.label} direction="row" sx={{ alignItems: 'center', gap: { xs: 3, md: 10 } }}>
            {index > 0 && <Typography aria-hidden="true" sx={{ fontSize: '2rem', color: '#64748B' }}>+</Typography>}
            <Box sx={{ textAlign: 'center' }}>
              <Typography sx={{ fontSize: { xs: '3.5rem', md: '5rem' }, fontWeight: 800, lineHeight: 1, color: design.accent }}>{stat.value}</Typography>
              <Typography sx={{ mt: 1, fontSize: { xs: '.875rem', md: '1rem' }, color: '#E2E8F0' }}>{stat.label}</Typography>
            </Box>
          </Stack>)}
        </Stack>
        <Box sx={{ mt: 6, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {landlordModel.features.map((feature, index) => {
            const Icon = landlordIcons[feature.icon] ?? Users;
            return <Box key={feature.title} sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1.1fr) minmax(0, .9fr)' }, overflow: 'hidden', borderRadius: '16px', bgcolor: '#FFF8F2', color: design.navy }}>
              {/* Solid panel above the photo's layer so the copy never sits on the image (06/11 phone screenshots). */}
              <Stack sx={{ order: { xs: 2, sm: 1 }, position: 'relative', zIndex: 1, bgcolor: '#FFF8F2', p: { xs: 2.5, md: 3 }, gap: 1.5, justifyContent: 'center' }}>
                <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
                  <Box aria-hidden="true" sx={{ px: 1.25, py: .5, borderRadius: '8px', bgcolor: design.accent, color: '#FFF', fontWeight: 800, fontSize: '1.25rem', lineHeight: 1.2 }}>{String(index + 1).padStart(2, '0')}</Box>
                  <Box sx={{ display: 'flex', color: design.accent }}><Icon size={28} strokeWidth={1.7} aria-hidden="true" /></Box>
                </Stack>
                <Typography component="h3" sx={{ fontWeight: 800, fontSize: { xs: '1.0625rem', md: '1.1875rem' }, lineHeight: 1.35, textTransform: 'uppercase', color: design.navy }}>{feature.title}</Typography>
                <Box sx={{ width: 40, height: 3, borderRadius: 2, bgcolor: design.accent }} />
                <Typography sx={{ lineHeight: 1.65, fontSize: '.9375rem', color: '#475569' }}>{feature.description}</Typography>
              </Stack>
              <Box component="img" src={`/images/landlord-model/model-${index + 1}.webp`} alt="" loading="lazy"
                sx={{ order: { xs: 1, sm: 2 }, display: 'block', width: '100%', height: { xs: 'auto', sm: '100%' }, aspectRatio: { xs: '4 / 3', sm: 'auto' }, minHeight: { sm: 260 }, objectFit: 'cover', objectPosition: { xs: '50% 20%', sm: 'center' } }} />
            </Box>;
          })}
        </Box>
        <Stack direction={{ xs: 'column', md: 'row' }} sx={{ mt: 6, p: { xs: 3, md: 4.5 }, gap: 3, alignItems: { md: 'center' }, justifyContent: 'space-between', borderRadius: '16px', bgcolor: design.navyRaised, border: '1px solid rgba(255,255,255,.1)' }}>
          <Box sx={{ maxWidth: 640 }}>
            <Typography component="h3" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 800, lineHeight: 1.4 }}>{landlordModel.cta.title}</Typography>
            <Typography sx={{ mt: 1.5, lineHeight: 1.7, color: '#CBD5E1' }}>{landlordModel.cta.description}</Typography>
          </Box>
          <Button component="a" href={consultationHref} variant="contained" size="large" sx={{ flexShrink: 0, borderRadius: 99, px: 4, minHeight: 56, fontWeight: 800, letterSpacing: '.04em', textTransform: 'uppercase' }}>{landlordModel.cta.label}</Button>
        </Stack>
      </Box>
    </PublicContainer>
  </Box>;
}

function ServiceGroups() {
  const [openGroups, setOpenGroups] = useState<ReadonlySet<number>>(() => new Set());
  const toggleGroup = (index: number) => setOpenGroups(current => {
    const next = new Set(current);
    if (next.has(index)) next.delete(index); else next.add(index);
    return next;
  });
  return <Box component="section" id="landlord-services" aria-labelledby="landlord-services-title" sx={{ ...s.section, bgcolor: '#F5F6F8', scrollMarginTop: 80 }}>
    <PublicContainer>
      <Typography sx={{ ...s.eyebrow, display: 'inline-block', fontSize: { xs: '.6875rem', md: '.8125rem' }, letterSpacing: { xs: '.04em', md: '.08em' }, whiteSpace: 'nowrap', px: { xs: 1, md: 1.5 }, py: { xs: .5, md: .75 }, borderRadius: 1, bgcolor: '#FFF1E0' }}>{landlordServiceGroups.eyebrow}</Typography>
      <Typography id="landlord-services-title" component="h2" sx={{ ...s.heading, mt: 2 }}>{landlordServiceGroups.title}</Typography>
      <Typography sx={{ ...s.body, mt: 2, maxWidth: 820 }}>{landlordServiceGroups.description}</Typography>
      {/* Each group opens on click to show its detail lines (06/11: "Ấn mới hiện ra"); all start closed. */}
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, mt: { xs: 4, md: 5 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
        {landlordServiceGroups.items.map((item, index) => {
          const Icon = landlordIcons[item.icon] ?? Building2;
          const isOpen = openGroups.has(index);
          const panelId = `landlord-service-${index}-details`;
          return <Box component="li" key={item.title} sx={{ bgcolor: '#FFF', borderRadius: '12px', border: `1px solid ${isOpen ? design.accent : design.border}`, overflow: 'hidden', transition: 'border-color 200ms ease' }}>
            <Typography component="h3" sx={{ m: 0 }}>
              <ButtonBase onClick={() => toggleGroup(index)} aria-expanded={isOpen} aria-controls={panelId}
                sx={{ width: '100%', display: 'flex', gap: { xs: 1.5, md: 2 }, alignItems: 'center', justifyContent: 'flex-start', textAlign: 'left', p: { xs: 2, md: 3 }, fontFamily: 'inherit',
                  '&:focus-visible': { outline: `3px solid ${design.accent}`, outlineOffset: -3, borderRadius: '12px' } }}>
                <Box component="span" aria-hidden="true" sx={{ fontSize: { xs: '1.375rem', md: '2rem' }, fontWeight: 800, color: design.accent, minWidth: { xs: 32, md: 48 } }}>{String(index + 1).padStart(2, '0')}</Box>
                <Box component="span" sx={{ flex: 1, fontWeight: 800, fontSize: { xs: '1.0625rem', md: '1.1875rem' }, lineHeight: 1.35, color: design.navy }}>{item.title}</Box>
                <Box component="span" sx={{ ...s.iconBox, display: { xs: 'none', sm: 'grid' } }}><Icon size={22} aria-hidden="true" /></Box>
                <Box component="span" aria-hidden="true" sx={{ width: 30, height: 30, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: isOpen ? '#FFF1E0' : '#F1F5F9', color: isOpen ? design.accent : design.muted,
                  '& svg': { transition: 'transform 200ms ease', transform: isOpen ? 'rotate(180deg)' : 'none' } }}><ChevronDown size={18} /></Box>
              </ButtonBase>
            </Typography>
            <Collapse in={isOpen} id={panelId}>
              <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: { xs: 2.25, md: 2.75 }, borderTop: `1px solid ${design.border}`, bgcolor: '#FCFCFD' }}>
                <Typography sx={{ fontSize: '.75rem', fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: design.muted }}>{landlordServiceGroups.detailsLabel}</Typography>
                <Stack component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.25, gap: 1.25 }}>
                  {item.details.map(detail => <Stack component="li" key={detail} direction="row" sx={{ gap: 1.25, alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', mt: '3px', color: design.accent, flexShrink: 0 }}><CircleCheck size={17} aria-hidden="true" /></Box>
                    <Typography sx={{ fontSize: '.9375rem', lineHeight: 1.6, color: design.navy }}>{detail}</Typography>
                  </Stack>)}
                </Stack>
              </Box>
            </Collapse>
          </Box>;
        })}
      </Box>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ mt: 5, p: { xs: 2.5, md: 3 }, gap: 2.5, alignItems: { md: 'center' }, border: `2px solid ${design.accent}`, borderRadius: { xs: '20px', md: 99 }, bgcolor: '#FFF' }}>
        <Box sx={{ ...s.iconBox, width: 56, height: 56, borderRadius: '50%' }}><Building2 size={26} aria-hidden="true" /></Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 800, color: design.navy, fontSize: { xs: '1rem', md: '1.125rem' } }}>{landlordServiceGroups.banner.title}</Typography>
          <Typography sx={{ fontWeight: 800, color: design.accent, fontSize: { xs: '1rem', md: '1.125rem' } }}>{landlordServiceGroups.banner.highlight}</Typography>
        </Box>
        <Button component="a" href={consultationHref} variant="contained" endIcon={<ArrowRight size={18} />} sx={{ flexShrink: 0, fontWeight: 800, minHeight: 48, px: 3 }}>{landlordServiceGroups.banner.label}</Button>
      </Stack>
    </PublicContainer>
  </Box>;
}

type ResidentCase = (typeof landlordCases.items)[number];
type PartnerFeedback = (typeof landlordCases.feedbacks)[number];
type ReviewSlide = { type: 'resident'; item: ResidentCase } | { type: 'partner'; item: PartnerFeedback };

/** Residents, owners and operators take turns (cư dân → chủ nhà → chủ thầu → …) so no group clusters together. */
const reviewSlides: ReviewSlide[] = (() => {
  const queues: ReviewSlide[][] = [
    landlordCases.items.map(item => ({ type: 'resident' as const, item })),
    ...(['Chủ nhà', 'Chủ thầu'] as const).map(kind => landlordCases.feedbacks.filter(item => item.kind === kind).map(item => ({ type: 'partner' as const, item }))),
  ];
  const slides: ReviewSlide[] = [];
  for (let round = 0; queues.some(queue => round < queue.length); round += 1) {
    queues.forEach(queue => {
      const slide = queue[round];
      if (slide) slides.push(slide);
    });
  }
  return slides;
})();

const evidenceImages = (code: string) => [`/images/landlord-feedback/${code}-request.webp`, `/images/landlord-feedback/${code}-rating.webp`];
const reviewTag = { px: 1.25, py: .25, borderRadius: 1, bgcolor: '#FFF4E8', color: design.accent, fontWeight: 800, fontSize: '.75rem', letterSpacing: '.04em', textTransform: 'uppercase', border: '1px solid #FBD9B4' } as const;
const reviewCard = { scrollSnapAlign: 'start', p: { xs: 2.5, md: 3 }, bgcolor: '#FFF', borderRadius: '16px', border: `1px solid ${design.border}`, gap: 2.25 } as const;
const reviewTitle = { fontWeight: 800, fontSize: { xs: '1.0625rem', md: '1.125rem' }, lineHeight: 1.4, color: design.navy, minHeight: { sm: 50 } } as const;

function ResidentReview({ item, onOpenEvidence }: { item: ResidentCase; onOpenEvidence: () => void }) {
  return <Stack component="article" sx={reviewCard}>
    <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
      <Typography sx={reviewTag}>Cư dân</Typography>
      <Typography sx={{ px: 1.25, py: .25, borderRadius: 1, bgcolor: '#F1F5F9', color: design.navy, fontWeight: 700, fontSize: '.75rem' }}>{item.code}</Typography>
      <Stack direction="row" sx={{ ml: 'auto', gap: .5, alignItems: 'center', px: 1.25, py: .25, borderRadius: 99, bgcolor: '#ECFDF3', color: '#15803D', fontSize: '.75rem', fontWeight: 700, border: '1px solid #BBF7D0' }}>
        <CircleCheck size={13} aria-hidden="true" />Đã hoàn thành
      </Stack>
    </Stack>
    <Typography component="h3" sx={reviewTitle}>{item.title}</Typography>
    <ButtonBase onClick={onOpenEvidence} aria-label={`Xem bằng chứng ${item.code}: yêu cầu của cư dân và đánh giá sau xử lý`}
      sx={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '16 / 10', borderRadius: '10px', overflow: 'hidden', bgcolor: '#0F172A',
        '& img': { transition: 'transform 300ms ease' }, '&:hover img': { transform: 'scale(1.03)' },
        '&:focus-visible': { outline: `3px solid ${design.accent}`, outlineOffset: 2 } }}>
      <Box component="img" src={evidenceImages(item.code)[0]} alt="" loading="lazy" sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      <Box component="span" aria-hidden="true" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 45%, rgba(15,23,42,.55) 100%)' }} />
      <Stack component="span" direction="row" aria-hidden="true" sx={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', gap: .75, alignItems: 'center', whiteSpace: 'nowrap',
        px: 1.75, py: .75, borderRadius: 99, bgcolor: 'rgba(15,23,42,.88)', color: '#FFF', fontSize: '.8125rem', fontWeight: 700 }}>
        <ZoomIn size={16} color={design.accent} />Xem bằng chứng
      </Stack>
    </ButtonBase>
    <Box sx={{ mt: 'auto', pt: 2, borderTop: `1px solid ${design.border}` }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', color: design.muted }}><CalendarDays size={16} aria-hidden="true" /><Typography variant="body2">Ngày hoàn thành:</Typography></Stack>
        <Typography variant="body2" sx={{ fontWeight: 700, color: design.navy }}>{item.completedOn}</Typography>
      </Stack>
      <Stack direction="row" sx={{ mt: 1, justifyContent: 'space-between', alignItems: 'center' }}>
        <Stack direction="row" aria-label={`${item.rating} trên 5 sao`} sx={{ gap: .25, color: '#F59E0B' }}>
          {Array.from({ length: 5 }, (_, star) => <Star key={star} size={18} fill={star < item.rating ? 'currentColor' : 'none'} aria-hidden="true" />)}
        </Stack>
        <Typography variant="body2" sx={{ fontWeight: 700, color: design.navy }}>{item.rating}/5 sao</Typography>
      </Stack>
      {item.comment && <Stack direction="row" sx={{ mt: 1.5, gap: 1, alignItems: 'center', p: 1.25, borderRadius: '8px', bgcolor: '#FFF7ED', border: '1px solid #FBD9B4' }}>
        <MessageSquareText size={16} color={design.accent} aria-hidden="true" />
        <Typography variant="body2" sx={{ fontStyle: 'italic', color: design.navy }}>Nhận xét: “{item.comment}”</Typography>
      </Stack>}
    </Box>
  </Stack>;
}

function PartnerReview({ item }: { item: PartnerFeedback }) {
  const role = landlordCases.roles[item.kind];
  return <Stack component="article" sx={reviewCard}>
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography sx={reviewTag}>{item.kind}</Typography>
      <Typography sx={{ ...reviewTag, bgcolor: '#FFFBEB', color: '#B45309', borderColor: '#FCD34D' }}>{landlordCases.sampleLabel}</Typography>
    </Stack>
    <Typography component="h3" sx={reviewTitle}>{item.title}</Typography>
    <Box sx={{ p: 1.75, pr: 1, borderRadius: '12px', bgcolor: '#F8FAFC', border: `1px solid ${design.border}` }}>
      <Stack direction="row" sx={{ gap: .75, alignItems: 'center', color: design.accent }}>
        <MessageSquareText size={15} aria-hidden="true" />
        <Typography sx={{ fontSize: '.6875rem', fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: design.muted }}>Nội dung phản hồi</Typography>
      </Stack>
      {/* The quote scrolls inside its box so every card keeps the same height; the scrollbar stays visible as a cue to keep reading. */}
      <Box tabIndex={0} role="region" aria-label={`Nội dung phản hồi của ${item.name}`}
        sx={{ mt: 1, pr: 1.25, height: { xs: 176, md: 168 }, overflowY: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'thin', scrollbarColor: `#94A3B8 transparent`,
          '&:focus-visible': { outline: `2px solid ${design.accent}`, outlineOffset: 2, borderRadius: '6px' } }}>
        <Typography sx={{ fontSize: '.875rem', lineHeight: 1.7, fontStyle: 'italic', color: '#475569' }}>{item.quote}</Typography>
      </Box>
    </Box>
    <Box sx={{ mt: 'auto', pt: 2, borderTop: `1px solid ${design.border}` }}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
        <Box sx={{ width: 32, height: 32, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#FFF4E8', color: design.accent }}><UserRound size={17} aria-hidden="true" /></Box>
        <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: '.9375rem', color: design.navy }}>{item.name}</Typography>
        <Typography sx={{ flexShrink: 0, px: 1, py: .25, borderRadius: 99, bgcolor: '#F1F5F9', color: design.muted, fontSize: '.6875rem', fontWeight: 700 }}>{role.badge}</Typography>
      </Stack>
      <Typography sx={{ mt: 1, fontSize: '.75rem', fontStyle: 'italic', color: '#94A3B8' }}>{role.caption}</Typography>
    </Box>
  </Stack>;
}

function Cases() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [evidence, setEvidence] = useState<{ code: string; image: number } | null>(null);
  const total = reviewSlides.length;
  const scrollTo = (next: number) => {
    const target = Math.max(0, Math.min(total - 1, next));
    const card = track.current?.children[target] as HTMLElement | undefined;
    track.current?.scrollTo({ left: card ? card.offsetLeft - track.current.offsetLeft : 0, behavior: 'smooth' });
    setIndex(target);
  };
  const navButton = { width: 40, height: 40, border: `1px solid ${design.border}`, bgcolor: '#FFF', color: design.navy,
    '&:hover': { bgcolor: '#FFF', borderColor: design.navy }, '&.Mui-disabled': { bgcolor: '#FFF', color: '#CBD5E1' } } as const;
  return <Box component="section" aria-labelledby="landlord-cases" sx={{ pb: { xs: 7, md: 10 }, bgcolor: '#F5F6F8' }}>
    <PublicContainer>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, alignItems: { xs: 'stretch', md: 'flex-end' }, justifyContent: 'space-between' }}>
        <Typography id="landlord-cases" component="h2" sx={{ ...s.heading, maxWidth: 760, textTransform: 'uppercase', fontSize: { xs: '1.5rem', md: '2.25rem' } }}>{landlordCases.title}</Typography>
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', alignSelf: { xs: 'flex-end', md: 'auto' }, flexShrink: 0 }}>
          <Typography variant="body2" aria-live="polite" sx={{ color: design.muted, fontWeight: 700, minWidth: 44, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{index + 1}/{total}</Typography>
          <IconButton aria-label="Đánh giá trước" disabled={index === 0} onClick={() => scrollTo(index - 1)} sx={navButton}><ChevronLeft size={20} /></IconButton>
          <IconButton aria-label="Đánh giá tiếp theo" disabled={atEnd} onClick={() => scrollTo(index + 1)}
            sx={{ ...navButton, bgcolor: design.navy, color: '#FFF', borderColor: design.navy, '&:hover': { bgcolor: design.navy } }}><ChevronRight size={20} /></IconButton>
        </Stack>
      </Stack>
      <Box ref={track} onScroll={event => {
        const element = event.currentTarget;
        const width = (element.children[0] as HTMLElement | undefined)?.offsetWidth || 1;
        setIndex(Math.min(total - 1, Math.round(element.scrollLeft / (width + 24))));
        setAtEnd(element.scrollLeft + element.clientWidth >= element.scrollWidth - 4);
      }} sx={{ mt: 4, display: 'grid', gridAutoFlow: 'column', gridAutoColumns: { xs: '86%', sm: '48%', md: 'calc((100% - 48px) / 3)', lg: 'calc((100% - 72px) / 3.4)' }, gap: 3,
        overflowX: 'auto', scrollSnapType: 'x mandatory', pb: 1, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        {reviewSlides.map(slide => slide.type === 'resident'
          ? <ResidentReview key={slide.item.code} item={slide.item} onOpenEvidence={() => setEvidence({ code: slide.item.code, image: 0 })} />
          : <PartnerReview key={slide.item.name} item={slide.item} />)}
      </Box>
      <Stack direction="row" sx={{ mt: 3, gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Stack direction="row" role="group" aria-label="Chọn đánh giá" sx={{ gap: .75, alignItems: 'center', flexWrap: 'wrap' }}>
          {reviewSlides.map((_, dot) => <ButtonBase key={dot} aria-label={`Đánh giá ${dot + 1}`} aria-current={dot === index ? 'true' : undefined} onClick={() => scrollTo(dot)}
            sx={{ width: dot === index ? 22 : 7, height: 7, borderRadius: 99, bgcolor: dot === index ? design.accent : '#CBD5E1', transition: 'width 200ms ease, background-color 200ms ease' }} />)}
        </Stack>
        <Stack direction="row" sx={{ gap: .5, alignItems: 'center', color: design.muted }}>
          <Typography variant="body2" sx={{ fontSize: '.8125rem' }}>{landlordCases.swipeHint}</Typography>
          <ChevronRight size={16} aria-hidden="true" />
        </Stack>
      </Stack>
      <Typography variant="body2" sx={{ mt: 3, fontStyle: 'italic', color: design.muted }}>{landlordCases.note}</Typography>
    </PublicContainer>
    <ImageLightboxModal isOpen={evidence !== null} onClose={() => setEvidence(null)}
      images={evidence ? evidenceImages(evidence.code) : []} currentIndex={evidence?.image ?? 0}
      onIndexChange={image => setEvidence(current => current && { ...current, image })}
      title={evidence ? `Bằng chứng ${evidence.code}: yêu cầu của cư dân và đánh giá sau xử lý` : undefined} />
  </Box>;
}

export function LandlordLanding({ onChooseRole }: { onChooseRole: (role: LandlordRole) => void }) {
  return <>
    <Hero />
    <PainPoints onChooseRole={onChooseRole} />
    <OperatingModel />
    <ServiceGroups />
    <Cases />
  </>;
}
