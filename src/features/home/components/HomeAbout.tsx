import { useId, type ReactNode } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ArrowUpRight, CalendarCheck, Compass, FileText, Gem, KeyRound, ReceiptText, Target, UserSearch, Wrench } from 'lucide-react';
import { homeAbout as content, homeAppearanceCopy } from '../homeContent';
import type { DeviceText } from '../homeAppearance';
import { homeDesign as design } from '../homeDesign';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

const accentBadge = { ...design.iconBadge, width: 48, height: 48, bgcolor: alpha(design.accent, .12), color: design.accent };
const founded = content.stats[0];
const target = content.stats[1];

/** Home position 3: brand story, vision, mission, core values and capability profile. */
export function HomeAbout({ purposeSettings }: { purposeSettings?: DeviceText }) {
  const titleId = useId();
  const purposeId = useId();
  const driveId = content.capabilityProfileDriveId;
  const [lead, ...story] = content.story;
  return <HomeSection tone="surface" labelledBy={titleId}>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.05fr)' }, gap: { xs: 6, md: 8 }, alignItems: 'center' }}>
      <Box sx={{ position: 'relative', pb: { xs: 3, md: 4 }, pl: { xs: 2, md: 3 } }}>
        <Box aria-hidden="true" sx={{ position: 'absolute', left: 0, bottom: 0, width: '62%', height: '62%', borderRadius: '24px', bgcolor: alpha(design.accent, .14) }} />
        <Box sx={{ position: 'relative', aspectRatio: { xs: '4 / 3', md: '1 / 1.05' }, borderRadius: '24px', overflow: 'hidden', bgcolor: design.canvas, boxShadow: '0 32px 64px -32px rgba(16,29,48,.35)' }}>
          <Box component="img" src="/images/about-story-interior.png" alt="Không gian sống minh họa với thông điệp Good Rooms Better People" loading="lazy" width={1254} height={1254}
            sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'left center' }} />
        </Box>
        {founded && <Box sx={{ position: 'absolute', right: { xs: 12, md: -24 }, bottom: { xs: 8, md: 40 }, px: 2.5, py: 2, borderRadius: '16px', bgcolor: '#FFF',
          boxShadow: '0 2px 4px rgba(16,29,48,.04), 0 20px 40px -16px rgba(16,29,48,.30)', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ ...accentBadge, width: 44, height: 44, borderRadius: '12px', bgcolor: design.accent, color: '#FFF' }}><CalendarCheck size={22} aria-hidden="true" /></Box>
          <Box>
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1, color: design.navy, letterSpacing: '-.02em' }}>{founded.value}</Typography>
            <Typography sx={{ fontSize: '.8125rem', color: design.muted, fontWeight: 600 }}>{founded.label}</Typography>
          </Box>
        </Box>}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <HomeSectionHeading eyebrow="Về Homelax" title="Câu chuyện thương hiệu" id={titleId} />
        <Typography sx={{ mt: 3, pl: 2.5, borderLeft: `3px solid ${design.accent}`, fontSize: { xs: '1.0625rem', md: '1.125rem' }, lineHeight: 1.7, fontWeight: 500, color: design.navy }}>{lead}</Typography>
        <Stack sx={{ gap: 2, mt: 2.5 }}>
          {story.map(paragraph => <Typography key={paragraph} sx={{ ...design.body, color: design.muted }}>{paragraph}</Typography>)}
        </Stack>
        {target && <Box sx={{ mt: 4, p: { xs: 2.5, sm: 3 }, borderRadius: '16px', bgcolor: design.navy, color: '#FFF', display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 3 }, flexWrap: 'wrap' }}>
          <Typography sx={{ fontSize: { xs: '2rem', sm: '2.5rem' }, fontWeight: 800, lineHeight: 1, letterSpacing: '-.03em', color: design.accent }}>{target.value}</Typography>
          <Box sx={{ minWidth: 0, flex: '1 1 180px' }}>
            <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{target.label}</Typography>
            <Typography sx={{ fontSize: '.875rem', color: '#B6C2D2', mt: .25 }}>Tầm nhìn hệ sinh thái cư dân của Homelax</Typography>
          </Box>
        </Box>}
      </Box>
    </Box>

    <Box sx={{ mt: { xs: 8, md: 12 } }}>
      <HomeSectionHeading eyebrow="Định hướng phát triển" title={homeAppearanceCopy.purposeTitle} id={purposeId} align="center" balance titleSettings={purposeSettings} />
      <Box role="group" aria-labelledby={purposeId} sx={{ mt: design.headingGap, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
        {[{ title: 'Tầm nhìn', Icon: Compass, body: content.vision }, { title: 'Sứ mệnh', Icon: Target, body: content.mission }].map(({ title, Icon, body }, index) =>
          <PurposeCard key={title} index={index + 1} title={title} icon={<Icon size={24} aria-hidden="true" />}>
            <Stack sx={{ gap: 1.5 }}>{body.map(paragraph => <Typography key={paragraph} sx={{ ...design.body, color: design.muted }}>{paragraph}</Typography>)}</Stack>
          </PurposeCard>)}
        <PurposeCard index={3} title="Giá trị cốt lõi" icon={<Gem size={24} aria-hidden="true" />} dark>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.25 }}>
            {content.values.map((value, index) => <Stack key={value} component="li" direction="row" sx={{ gap: 1.5, alignItems: 'center', py: 1.5, px: 2, borderRadius: '12px',
              bgcolor: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)' }}>
              <Typography component="span" aria-hidden="true" sx={{ fontSize: '.8125rem', fontWeight: 700, color: design.accent, fontVariantNumeric: 'tabular-nums' }}>{String(index + 1).padStart(2, '0')}</Typography>
              <Typography sx={{ fontSize: '.9375rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: '#FFF' }}>{value}</Typography>
            </Stack>)}
          </Box>
        </PurposeCard>
      </Box>
    </Box>

    {driveId && <CapabilityProfile driveId={driveId} />}
  </HomeSection>;
}

function PurposeCard({ index, title, icon, dark = false, children }: { index: number; title: string; icon: ReactNode; dark?: boolean; children: ReactNode }) {
  return <Box sx={{ ...design.card, position: 'relative', overflow: 'hidden', minWidth: 0, p: { xs: 3, md: 4 },
    ...(dark && { bgcolor: design.navy, borderColor: design.navy, boxShadow: '0 32px 64px -32px rgba(16,29,48,.55)' }),
    transition: `transform .3s ${design.ease}, box-shadow .3s ${design.ease}, border-color .3s ${design.ease}`,
    '&:hover': dark ? { transform: 'translateY(-3px)' } : { ...design.cardHover, borderColor: alpha(design.accent, .35) } }}>
    <Typography aria-hidden="true" sx={{ position: 'absolute', top: 12, right: 20, fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-.04em',
      color: dark ? 'rgba(255,255,255,.06)' : alpha(design.navy, .05) }}>{String(index).padStart(2, '0')}</Typography>
    <Box sx={{ ...accentBadge, width: 52, height: 52, borderRadius: '14px', mb: 2.5, ...(dark && { bgcolor: alpha(design.accent, .18) }) }}>{icon}</Box>
    <Typography component="h3" sx={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.35, color: dark ? '#FFF' : design.navy, mb: 1.5 }}>{title}</Typography>
    <Box aria-hidden="true" sx={{ width: 32, height: 3, borderRadius: 2, bgcolor: design.accent, mb: 2.5 }} />
    {children}
  </Box>;
}

// Scope wording from the approved brand story (homeAbout.story[1]).
const operatingScope = [
  { label: 'Hỗ trợ tìm khách', Icon: UserSearch },
  { label: 'Bàn giao phòng & hợp đồng', Icon: KeyRound },
  { label: 'Theo dõi thu chi', Icon: ReceiptText },
  { label: 'Bảo trì & chăm sóc cư dân', Icon: Wrench },
];

/** Window-style frame with the Drive PDF preview and a full-view link (reference: seodo.vn/ho-so-nang-luc). */
function CapabilityProfile({ driveId }: { driveId: string }) {
  const titleId = useId();
  const file = `https://drive.google.com/file/d/${encodeURIComponent(driveId)}`;
  const viewUrl = `${file}/view?usp=sharing`;
  return <Box role="group" aria-labelledby={titleId} sx={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', mt: design.blockGap, p: { xs: 2.5, sm: 4, md: 6 }, borderRadius: '24px',
    background: `linear-gradient(135deg, ${alpha(design.accent, .10)} 0%, ${alpha(design.accent, .03)} 45%, ${design.canvas} 100%)`,
    display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, .85fr) minmax(0, 1.15fr)' }, gap: { xs: 4, md: 7 }, alignItems: 'center' }}>
    <Box aria-hidden="true" sx={{ position: 'absolute', zIndex: -1, width: 360, height: 360, borderRadius: '50%', top: -160, left: -120, bgcolor: alpha(design.accent, .10), filter: 'blur(60px)' }} />
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ ...accentBadge, width: 56, height: 56, borderRadius: '16px', bgcolor: '#FFF', boxShadow: design.shadow, mb: 3 }}><FileText size={26} aria-hidden="true" /></Box>
      <Typography sx={{ ...design.eyebrow, color: design.accent, mb: .75 }}>Tài liệu doanh nghiệp</Typography>
      <Typography component="h3" id={titleId} sx={{ ...design.heading, color: design.navy }}>Hồ sơ năng lực Homelax</Typography>
      <Typography sx={{ ...design.body, color: design.muted, mt: 1.5, maxWidth: 440 }}>Đội ngũ chuyên trách và phần mềm quản lý giúp Homelax trực tiếp vận hành từng tòa nhà, để chủ nhà an tâm và cư dân được hỗ trợ trong suốt thời gian ở.</Typography>
      <Box component="ul" aria-label="Phạm vi vận hành" sx={{ listStyle: 'none', p: 0, m: 0, mt: 3.5, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
        {operatingScope.map(({ label, Icon }) => <Stack key={label} component="li" direction="row" sx={{ alignItems: 'center', gap: 1.25, p: 1.5, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.7)', border: `1px solid ${design.border}` }}>
          <Box sx={{ ...accentBadge, width: 36, height: 36, borderRadius: '10px' }}><Icon size={18} aria-hidden="true" /></Box>
          <Typography sx={{ fontSize: '.9375rem', fontWeight: 600, lineHeight: 1.4, color: design.navy }}>{label}</Typography>
        </Stack>)}
      </Box>
    </Box>
    <Box sx={{ ...design.card, minWidth: 0, overflow: 'hidden', borderRadius: '20px', boxShadow: '0 2px 4px rgba(16,29,48,.04), 0 32px 64px -24px rgba(16,29,48,.30)' }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: .75, px: 2, py: 1.25, borderBottom: `1px solid ${design.border}` }}>
        {[design.accent, design.border, design.border].map((color, index) => <Box key={index} aria-hidden="true" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color }} />)}
        <Typography sx={{ ml: 'auto', fontSize: '.8125rem', fontWeight: 600, letterSpacing: '.08em', color: design.muted, fontFamily: 'monospace' }}>VI · PDF</Typography>
      </Stack>
      <Box component="iframe" src={`${file}/preview`} title="Hồ sơ năng lực Homelax (PDF)" loading="lazy" allow="autoplay"
        sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', border: 0, bgcolor: '#202124' }} />
      <Box sx={{ p: 2.5 }}>
        <Button component="a" href={viewUrl} target="_blank" rel="noopener noreferrer" variant="contained" fullWidth endIcon={<ArrowUpRight size={18} aria-hidden="true" />}
          sx={{ minHeight: 52, fontWeight: 700 }}>Xem HỒ SƠ NĂNG LỰC bản đầy đủ qua Google Drive</Button>
      </Box>
    </Box>
  </Box>;
}
