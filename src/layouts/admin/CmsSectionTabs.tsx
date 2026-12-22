import { Tab, Tabs } from '@mui/material';
import { Link } from 'react-router';
import type { CmsNavigationItem } from './CmsShell';

/** Pages of one work area, shown on the page itself so the sidebar stays short. */
export function CmsSectionTabs({ items, activeSection, label }: {
  items: readonly CmsNavigationItem[]; activeSection: string; label: string;
}) {
  return <Tabs value={activeSection} aria-label={label} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile
    sx={{ mb: 2.5, minHeight: 44, borderBottom: 1, borderColor: 'divider' }}>
    {items.map((item) => <Tab key={item.code} value={item.code} label={item.label} component={Link} to={item.path}
      sx={{ minHeight: 44, px: 2, textTransform: 'none', fontWeight: 600 }} />)}
  </Tabs>;
}
