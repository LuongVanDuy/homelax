import { useId, type ReactNode } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Eye,
  HeartHandshake,
  Search,
  Sprout,
  UsersRound,
} from "lucide-react";
import { PublicLink } from "../../app/router/PublicLink";
import { PublicContainer } from "./PublicLayout";
import { homeDesign as design } from "../../features/home/homeDesign";
import { deviceTextSx, type DeviceText } from "../../features/home/homeAppearance";
import { DeviceTextContent } from "../../features/home/components/DeviceTextContent";
import { homeAppearanceCopy } from "../../features/home/homeContent";

const actions = [
  { to: "/tim-phong", label: "Bạn đang tìm phòng?", icon: Search },
  { to: "/chu-nha", label: "Chủ nhà có phòng cho thuê?", icon: Building2 },
  { to: "/cong-tac-vien", label: "CTV sale phòng & nhận hoa hồng", icon: UsersRound },
] as const;
// Feedback "Gộp trang chủ + về chúng tôi", vị trí 1 (2026-11-20).
const values = [
  { icon: ClipboardCheck, label: "Chuẩn hoá" },
  { icon: Eye, label: "Minh bạch" },
  { icon: HeartHandshake, label: "Đồng hành" },
  { icon: Sprout, label: "Bền vững" },
];

export function HomeHero({
  children,
  imageSrc,
  titleSettings,
}: {
  children?: ReactNode;
  imageSrc?: string;
  titleSettings?: DeviceText;
}) {
  const titleId = useId();
  return (
    <Box component="section" aria-labelledby={titleId}>
      <Box
        sx={{
          position: "relative",
          isolation: "isolate",
          display: "flex",
          alignItems: "center",
          bgcolor: design.navy,
          color: "#FFF",
          minHeight: { lg: 520, xl: 600 },
          pt: { xs: 5, lg: 7 },
          pb: children ? { xs: 10, lg: 13 } : { xs: 5, lg: 7 },
        }}
      >
        {imageSrc && (
          <Box
            component="img"
            src={imageSrc}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              zIndex: -2,
            }}
          />
        )}
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: -1,
            background: {
              xs: "linear-gradient(100deg, rgba(10,19,31,.85), rgba(10,19,31,.5))",
              lg: "linear-gradient(90deg, rgba(10,19,31,.82) 0%, rgba(10,19,31,.52) 46%, rgba(10,19,31,.12) 100%)",
            },
          }}
        />
        <PublicContainer>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                lg: "minmax(0, 1fr) 350px",
              },
              gap: { xs: 4, lg: 7 },
              alignItems: "center",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="h1"
                className="home-hero-title"
                id={titleId}
                sx={[{
                  fontWeight: 800,
                  lineHeight: 1.25,
                  textTransform: "uppercase",
                  fontSize: {
                    xs: "clamp(1.125rem, 5.7vw, 2rem)",
                    sm: "2rem",
                    xl: "2.25rem",
                  },
                  letterSpacing: "-.02em",
                }, deviceTextSx(titleSettings)]}
              >
                <DeviceTextContent settings={titleSettings}>
                  {homeAppearanceCopy.heroTitle.split('\n').map(line => <Box key={line} component="span"
                    sx={{ display: 'block', overflowWrap: 'anywhere' }}>{line}</Box>)}
                </DeviceTextContent>
              </Typography>
              <Typography sx={{ mt: 1.5, fontSize: { xs: '1.0625rem', sm: '1.25rem' }, fontWeight: 600, color: design.accent }}>
                Chọn quản gia - Trọn thảnh thơi
              </Typography>
              {/* Readers hear the slogan with dashes; the pills are the visual form of the same sentence. */}
              <Typography component="p" sx={{ position: "absolute", width: "1px", height: "1px", m: 0, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
                {values.map(value => value.label).join(" - ")}
              </Typography>
              <Stack
                aria-hidden="true"
                direction="row"
                sx={{ mt: 3, gap: 1, flexWrap: "wrap", alignItems: "center" }}
              >
                {values.map(({ icon: Icon, label }) => (
                  <Box
                    key={label}
                    sx={{
                      display: "inline-flex",
                      gap: 0.75,
                      alignItems: "center",
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 999,
                      bgcolor: "rgba(255,255,255,.1)",
                      border: "1px solid rgba(255,255,255,.18)",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      style={{ color: design.accent, flexShrink: 0 }}
                    />
                    <Typography component="span" sx={{ fontSize: { xs: ".8125rem", sm: ".9375rem" }, fontWeight: 600, lineHeight: 1.4, color: "#FFF" }}>
                      {label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
            <Box
              component="nav"
              aria-label="Bạn đang cần gì?"
              sx={{
                p: 2.5,
                borderRadius: design.radius,
                border: "1px solid rgba(255,255,255,.6)",
                bgcolor: "rgba(16,29,48,.76)",
                backdropFilter: "blur(8px)",
                boxShadow: "0 8px 32px rgba(0,0,0,.12)",
              }}
            >
              <Typography
                sx={{ fontSize: "1.0625rem", fontWeight: 700, mb: 1 }}
              >
                Homelax đồng hành cùng bạn
              </Typography>
              {actions.map(({ to, label, icon: Icon }, index) => (
                <Button
                  key={to}
                  component={PublicLink}
                  to={to}
                  sx={{
                    width: "100%",
                    minHeight: 54,
                    justifyContent: "flex-start",
                    gap: 1.5,
                    px: 0.5,
                    py: 1.5,
                    borderRadius: 0,
                    borderTop: index
                      ? "1px solid rgba(255,255,255,.16)"
                      : "none",
                    color: "#FFF",
                    textAlign: "left",
                    fontSize: ".875rem",
                    fontWeight: 500,
                    lineHeight: 1.5,
                    "&:hover": { bgcolor: "rgba(255,255,255,.1)" },
                    "&:focus-visible": {
                      outline: "2px solid white",
                      outlineOffset: 2,
                    },
                  }}
                >
                  <Icon
                    size={23}
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  />
                  <Box component="span" sx={{ flex: 1 }}>
                    {label}
                  </Box>
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              ))}
            </Box>
          </Box>
        </PublicContainer>
      </Box>
      {children && <PublicContainer>
        <Box
          sx={{
            position: "relative",
            mt: { xs: -6, lg: -8 },
            p: { xs: 2, md: 3 },
            bgcolor: "#FFF",
            color: design.navy,
            borderRadius: "20px",
            boxShadow: "0 2px 4px rgba(16,29,48,.04), 0 24px 48px -20px rgba(16,29,48,.28)",
            border: `1px solid ${design.border}`,
          }}
        >
          {children}
        </Box>
      </PublicContainer>}
    </Box>
  );
}
