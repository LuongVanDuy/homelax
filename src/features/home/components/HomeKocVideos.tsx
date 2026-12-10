import { useId, useRef } from 'react';
import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { ReviewVideo } from '@tinyhouse/contracts';
import { useDragScroll } from '../../../hooks/useDragScroll';
import { publicSocialLinks } from '../../../components/public/publicSite';
import { homeKocVideos as content } from '../homeContent';
import { homeDesign as design } from '../homeDesign';
import { reviewCover } from '../homeAppearance';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

const moreVideosUrl = publicSocialLinks.find(link => link.id === 'tiktok')?.href;
const gap = 24;

/** Home position 6: KOC videos. Desktop shows three cards, then scrolls; mobile swipes horizontally. */
export function HomeKocVideos({ videos = content.videos }: { videos?: readonly ReviewVideo[] }) {
  const titleId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  useDragScroll(trackRef);
  const hasMore = videos.length > content.visibleCount;
  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (track && card) track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  if (!videos.length) return null;
  return <HomeSection tone="canvas" labelledBy={titleId}>
      <Stack direction="row" sx={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 2 }}>
        <HomeSectionHeading eyebrow="Video trải nghiệm" title={content.title} id={titleId} />
        {hasMore && <Stack direction="row" sx={{ gap: 1, display: { xs: 'none', md: 'flex' }, flexShrink: 0 }}>
          {([[-1, ChevronLeft, 'Video trước'], [1, ChevronRight, 'Video tiếp theo']] as const).map(([direction, Icon, label]) =>
            <IconButton key={label} aria-label={label} onClick={() => scrollByCard(direction)}
              sx={{ width: 44, height: 44, border: `1px solid ${design.border}`, bgcolor: design.surface, color: design.navy, '&:hover': { bgcolor: design.surface, borderColor: design.accent, color: design.accent } }}>
              <Icon size={20} aria-hidden="true" />
            </IconButton>)}
        </Stack>}
      </Stack>
      <Box component="ul" ref={trackRef} sx={{ listStyle: 'none', p: 0, m: 0, mt: design.headingGap, display: 'flex', gap: `${gap}px`,
        overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, pb: 1 }}>
        {videos.map(video => <Box component="li" key={video.url}
          sx={{ flex: { xs: '0 0 72%', sm: '0 0 44%', md: `0 0 calc((100% - ${gap * 2}px) / 3)` }, minWidth: 0, scrollSnapAlign: 'start' }}>
          <Box component="a" href={video.url} target="_blank" rel="noopener noreferrer" aria-label={`${video.title} (mở tab mới)`}
            sx={{ ...design.card, height: '100%', display: 'flex', flexDirection: 'column', color: 'inherit', textDecoration: 'none', overflow: 'hidden',
              '&:hover .koc-cover': { transform: 'scale(1.04)' }, '&:hover .koc-cta': { color: design.accent } }}>
            <Box sx={{ position: 'relative', aspectRatio: '9 / 16', maxHeight: { md: 480 }, overflow: 'hidden', bgcolor: design.navy }}>
              {reviewCover(video) && <Box className="koc-cover" component="img" src={reviewCover(video)} alt="" loading="lazy" referrerPolicy="no-referrer"
                sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .3s ease' }} />}
              <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'linear-gradient(180deg, transparent 55%, rgba(10,19,31,.55))' }}>
                <Box sx={{ width: 56, height: 56, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,.92)', color: design.accent }}>
                  <Play size={26} fill="currentColor" />
                </Box>
              </Box>
            </Box>
            <Stack sx={{ flex: 1, p: 2.5, gap: 1 }}>
              <Typography component="h3" sx={{ ...design.subheading, fontSize: '1rem', color: design.navy, flex: 1 }}>{video.title}</Typography>
              {video.creator && <Typography sx={{ fontSize: '.875rem', color: design.muted }}>{video.creator}</Typography>}
              <Stack className="koc-cta" direction="row" sx={{ alignItems: 'center', gap: .5, mt: .5, color: design.navy, transition: 'color .2s ease' }}>
                <Typography component="span" sx={{ fontWeight: 700, fontSize: '.9375rem', color: 'inherit' }}>Xem video</Typography>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Stack>
            </Stack>
          </Box>
        </Box>)}
      </Box>
      {hasMore && moreVideosUrl && <Box sx={{ textAlign: 'center', mt: 4 }}>
        <Button component="a" href={moreVideosUrl} target="_blank" rel="noopener noreferrer" variant="outlined" color="secondary"
          endIcon={<ArrowUpRight size={18} aria-hidden="true" />} sx={{ minHeight: 44, px: 3 }}>Xem thêm video</Button>
      </Box>}
  </HomeSection>;
}
