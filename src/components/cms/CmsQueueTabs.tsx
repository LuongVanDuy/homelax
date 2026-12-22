import { Box, Tab, Tabs } from '@mui/material';

export type CmsQueueTab<T extends string> = {
  value: T;
  label: string;
  count?: number;
  /** Highlights the count when work is waiting. */
  attention?: boolean;
};

/** One-click work queues above a CMS list; replaces a hidden status dropdown. */
export function CmsQueueTabs<T extends string>({ value, tabs, label, onChange }: {
  value: T;
  tabs: readonly CmsQueueTab<T>[];
  label: string;
  onChange: (value: T) => void;
}) {
  return <Tabs value={value} onChange={(_, next: T) => onChange(next)} aria-label={label}
    slotProps={{ indicator: { sx: { display: 'none' } } }}
    variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile
    sx={{ minHeight: 48, px: { xs: 0, sm: 1 }, borderBottom: 1, borderColor: 'divider' }}>
    {tabs.map((tab) => <Tab key={tab.value} value={tab.value}
      // The underline belongs to the tab itself, so it stays put when counts load and widen the row.
      sx={{ minHeight: 48, px: 1.75, textTransform: 'none', fontWeight: 600, '&.Mui-selected': { boxShadow: 'inset 0 -2px 0 currentColor' } }}
      label={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, whiteSpace: 'nowrap' }}>
        {tab.label}
        {tab.count !== undefined && <Box component="span" sx={{
          minWidth: 22, px: 0.75, py: 0.125, borderRadius: 5, fontSize: 12, lineHeight: 1.5, textAlign: 'center',
          bgcolor: tab.attention && tab.count > 0 ? 'error.main' : 'action.selected',
          color: tab.attention && tab.count > 0 ? 'common.white' : 'text.secondary',
        }}>{tab.count}</Box>}
      </Box>} />)}
  </Tabs>;
}
