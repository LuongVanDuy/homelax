import { useId } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import { homePress as content } from '../homeContent';
import { homeDesign as design } from '../homeDesign';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

/** Home position 5: press cards. The whole card links to the original article in a new tab. */
export function HomePress() {
  const titleId = useId();
  if (!content.articles.length) return null;
  return <HomeSection tone="surface" labelledBy={titleId}>
      <HomeSectionHeading eyebrow="Báo chí nói về Homelax" title={content.title} id={titleId} align="center" />
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: design.headingGap, display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
        {content.articles.map(article => <Box component="li" key={article.url} sx={{ minWidth: 0 }}>
          <Box component="a" href={article.url} target="_blank" rel="noopener noreferrer" aria-label={`${article.title} — ${article.outlet} (mở tab mới)`}
            sx={{ ...design.card, height: '100%', display: 'flex', flexDirection: 'column', color: 'inherit', textDecoration: 'none',
              overflow: 'hidden',
              transition: 'transform .2s ease, box-shadow .2s ease',
              '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 14px 32px rgba(16,29,48,.12)' },
              '&:hover .press-cta': { color: design.accent } }}>
            <Box sx={{ aspectRatio: '16 / 9', bgcolor: design.canvas, overflow: 'hidden' }}>
              <Box component="img" src={article.image} alt="" loading="lazy" referrerPolicy="no-referrer"
                sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
            </Box>
            <Stack sx={{ flex: 1, p: 2.5, gap: 1.25 }}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: .75, color: design.accent }}>
                <Newspaper size={16} aria-hidden="true" />
                <Typography sx={{ fontSize: '.875rem', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>{article.outlet}</Typography>
              </Stack>
              <Typography component="h3" sx={{ ...design.subheading, fontSize: '1.0625rem', color: design.navy, flex: 1 }}>{article.title}</Typography>
              <Stack className="press-cta" direction="row" sx={{ alignItems: 'center', gap: .5, mt: 1, color: design.navy, transition: 'color .2s ease' }}>
                <Typography component="span" sx={{ fontWeight: 700, fontSize: '.9375rem', color: 'inherit' }}>Đọc bài viết</Typography>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Stack>
            </Stack>
          </Box>
        </Box>)}
      </Box>
  </HomeSection>;
}
