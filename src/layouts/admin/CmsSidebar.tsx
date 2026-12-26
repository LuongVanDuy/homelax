import { useEffect, useState } from "react";
import {
  Box,
  ButtonBase,
  Collapse,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  Tooltip,
  Typography,
} from "@mui/material";
import { ChevronDown, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Link } from "react-router";
import { designTokens } from "../../app/theme/tokens";
import { cmsMenu } from "../../features/cms/navigation";
import type { CmsNavigationItem } from "./CmsShell";

type CmsSidebarProps = {
  navigation: CmsNavigationItem[];
  activeSection: string;
  collapsed: boolean;
  navigationId: string;
  mobile?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
  onToggleCollapse?: () => void;
};

const { colors, layout } = designTokens;

const OPEN_GROUPS_KEY = "homelax:cms-menu-open";

function storedOpenGroups(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(OPEN_GROUPS_KEY) || "[]");
    return Array.isArray(value) ? value.filter((group) => typeof group === "string") : [];
  } catch {
    return [];
  }
}

/** Groups start closed; the one being used opens by itself and every choice is kept on this device. */
function useOpenGroups(activeSection: string, activeGroup: string | undefined) {
  const [open, setOpen] = useState(storedOpenGroups);
  const [openedFor, setOpenedFor] = useState("");
  if (activeGroup && openedFor !== activeSection) {
    setOpenedFor(activeSection);
    if (!open.includes(activeGroup)) setOpen([...open, activeGroup]);
  }
  useEffect(() => {
    try { localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(open)); } catch { /* The menu still works without storage. */ }
  }, [open]);
  const toggle = (group: string) => setOpen((current) => current.includes(group) ? current.filter((name) => name !== group) : [...current, group]);
  return { open, toggle };
}

export function CmsSidebar({
  navigation,
  activeSection,
  collapsed,
  navigationId,
  mobile = false,
  onNavigate,
  onClose,
  onToggleCollapse,
}: CmsSidebarProps) {
  const menu = cmsMenu(navigation);
  const activeGroup = menu.find(({ entries }) => entries.some(({ pages }) => pages.some((page) => page.code === activeSection)))?.group;
  const { open, toggle } = useOpenGroups(activeSection, activeGroup);

  const renderNavigationItem = (item: CmsNavigationItem, pages: readonly CmsNavigationItem[]) => {
    const active = pages.some((page) => page.code === activeSection);
    const Icon = item.icon;
    return (
      <Tooltip
        key={item.code}
        title={collapsed ? item.label : ""}
        placement="right"
        arrow
      >
        <ListItemButton
          component={Link}
          to={item.path}
          selected={active}
          onClick={onNavigate}
          aria-label={collapsed ? item.label : undefined}
          aria-current={active ? "page" : undefined}
          sx={{
            minHeight: 42,
            px: collapsed ? 0 : 1.5,
            borderRadius: 1.5,
            justifyContent: collapsed ? "center" : "flex-start",
            color: colors.neutral[300],
            gap: collapsed ? 0 : 1.5,
            transition: "background-color 150ms ease",
            "&:hover": { bgcolor: colors.navy[800], color: colors.neutral[0] },
            "&.Mui-selected, &.Mui-selected:hover": {
              bgcolor: colors.brand[500],
              color: colors.neutral[0],
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 0, color: "inherit", display: "flex", justifyContent: "center" }}>
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
          </ListItemIcon>
          {!collapsed && (
            <Typography component="span" sx={{ minWidth: 0, flex: 1, fontSize: 14, fontWeight: active ? 700 : 500, lineHeight: 1.45 }}>
              {item.label}
            </Typography>
          )}
        </ListItemButton>
      </Tooltip>
    );
  };
  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: colors.navy[950],
        color: colors.neutral[0],
        "& a:focus-visible, & button:focus-visible": {
          outline: `3px solid ${colors.brand[200]}`,
          outlineOffset: -3,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "& *": { transition: "none", animation: "none" },
        },
      }}
    >
      <Box
        sx={{
          height: layout.headerHeight,
          flexShrink: 0,
          px: collapsed ? 2 : 2.5,
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: `1px solid ${colors.navy[800]}`,
        }}
      >
        <Box
          component={Link}
          to={navigation[0]?.path || "/cms"}
          onClick={onNavigate}
          aria-label="Homelax - trang quản trị"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            color: "inherit",
            textDecoration: "none",
            minWidth: 0,
            minHeight: 44,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1.5,
              bgcolor: colors.brand[500],
              color: colors.neutral[0],
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/logo-icon.png"
              alt=""
              sx={{ width: 30, height: 30, objectFit: "contain" }}
            />
          </Box>
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="span"
                sx={{
                  display: "block",
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 0.7,
                  lineHeight: 1.4,
                }}
              >
                HOMELAX
              </Typography>
              <Typography
                component="span"
                sx={{
                  color: colors.neutral[400],
                  fontSize: 11,
                  letterSpacing: 1,
                }}
              ></Typography>
            </Box>
          )}
        </Box>
        {mobile && (
          <IconButton
            onClick={onClose}
            aria-label="Đóng menu"
            sx={{
              ml: "auto",
              color: colors.neutral[300],
              width: 44,
              height: 44,
            }}
          >
            <X size={20} />
          </IconButton>
        )}
      </Box>

      <Box
        component="nav"
        id={navigationId}
        aria-label="Điều hướng quản trị"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          scrollbarWidth: "thin",
          scrollbarColor: `${colors.navy[700]} transparent`,
          "&::-webkit-scrollbar": {
            width: 8,
          },
          "&::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: colors.navy[700],
            border: `2px solid ${colors.navy[950]}`,
            borderRadius: 999,
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: colors.neutral[500],
          },
          px: collapsed ? 1.5 : 2,
          py: 2,
        }}
      >
        {menu.map(({ group, entries }, index) => {
          // A group holding only the page it is named after is a top-level link.
          const nested = !collapsed && !(entries.length === 1 && entries[0].item.label === group);
          const expanded = !nested || open.includes(group);
          const listId = `${navigationId}-group-${index}`;
          return <Box key={group} sx={{ mt: index === 0 ? 0 : 0.5 }}>
            {nested && (
              <ButtonBase onClick={() => toggle(group)} aria-expanded={expanded} aria-controls={listId}
                sx={{
                  width: "100%", minHeight: 42, px: 1.5, borderRadius: 1.5, justifyContent: "space-between", gap: 1, textAlign: "left",
                  // A closed group still shows that the current page is inside it.
                  color: !expanded && group === activeGroup ? colors.brand[200] : colors.neutral[0],
                  "&:hover": { bgcolor: colors.navy[800] },
                }}>
                <Typography component="span" sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.45 }}>{group}</Typography>
                <ChevronDown size={18} aria-hidden="true" style={{ flexShrink: 0, transition: "transform 150ms ease", transform: expanded ? "none" : "rotate(-90deg)" }} />
              </ButtonBase>
            )}
            <Collapse in={expanded} timeout={150} id={listId}>
            <List component="div" disablePadding sx={{ display: "grid", gap: 0.25, ...(nested && { mt: 0.5, mb: 1, ml: 1.5, pl: 1, borderLeft: `1px solid ${colors.navy[700]}` }) }}>
              {entries.map(({ item, pages }) => renderNavigationItem(item, pages))}
            </List>
            </Collapse>
          </Box>;
        })}
      </Box>

      {!mobile && (
        <Box
          sx={{
            flexShrink: 0,
            minHeight: 66,
            px: collapsed ? 2 : 2.5,
            borderTop: `1px solid ${colors.navy[800]}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Tooltip
            title={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            placement="right"
          >
            <IconButton
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
              aria-expanded={!collapsed}
              aria-controls={navigationId}
              sx={{
                width: 40,
                height: 44,
                color: colors.neutral[300],
                "&:hover": {
                  bgcolor: colors.navy[800],
                  color: colors.neutral[0],
                },
              }}
            >
              {collapsed ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
}
