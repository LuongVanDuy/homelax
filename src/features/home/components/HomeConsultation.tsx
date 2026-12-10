import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArrowUpRight,
  Building2,
  Phone,
  Search,
  UsersRound,
} from "lucide-react";
import { PublicLink } from "../../../app/router/PublicLink";
import { publicSite } from "../../../components/public/publicSite";
import { PublicIntakeForm } from "../../intake/PublicIntakeForm";
import { PublicConsultationDialog } from "../../intake/PublicConsultationDialog";
import { trackLeadConversion } from "../../../lib/analytics";
import { homeAppearanceCopy, homeConnect as content } from "../homeContent";
import { deviceTextSx, type DeviceText } from "../homeAppearance";
import { DeviceTextContent } from "./DeviceTextContent";
import { homeDesign as design } from "../homeDesign";
import { HomeSection, HomeSectionHeading } from "./HomeSectionHeading";

const icons = [Search, Building2, UsersRound];
const consultationSessionKey = "homelax:home-consultation";

/** Home position 7: audience links and quick-support form. */
export function HomeConnect({ titleSettings, descriptionSettings }: { titleSettings?: DeviceText; descriptionSettings?: DeviceText } = {}) {
  const titleId = useId();
  const [popup, setPopup] = useState<"idle" | "open" | "closed">("idle");
  const consultationSeen = useRef(false);
  const rememberConsultation = useCallback(() => {
    consultationSeen.current = true;
    try {
      window.sessionStorage.setItem(consultationSessionKey, "seen");
    } catch {
      /* Storage can be disabled. */
    }
  }, []);
  const onSubmitted = (receiptId: string) => {
    rememberConsultation();
    void trackLeadConversion(receiptId).catch(() => {});
  };

  useEffect(() => {
    let timer: number;
    const offerConsultation = () => {
      if (consultationSeen.current) return;
      try {
        if (window.sessionStorage.getItem(consultationSessionKey)) return;
      } catch {
        /* Storage can be disabled. */
      }
      const editing = document.activeElement?.closest(
        'input, textarea, select, [contenteditable="true"], [role="combobox"]',
      );
      if (
        document.hidden ||
        editing ||
        document.querySelector('[role="dialog"][aria-modal="true"]')
      ) {
        timer = window.setTimeout(offerConsultation, 2_000);
        return;
      }
      rememberConsultation();
      setPopup("open");
    };
    timer = window.setTimeout(offerConsultation, 20_000);
    return () => window.clearTimeout(timer);
  }, [rememberConsultation]);

  return (
    <HomeSection tone="canvas" labelledBy={titleId}>
      <HomeSectionHeading
        eyebrow="Bắt đầu cùng Homelax"
        title={content.title}
        id={titleId}
        align="center"
      />
      <Box
        component="ul"
        sx={{
          listStyle: "none",
          p: 0,
          m: 0,
          mt: design.headingGap,
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(3, minmax(0, 1fr))",
          },
          gap: { xs: 2, md: 3 },
        }}
      >
        {content.links.map(({ label, to }, index) => {
          const Icon = icons[index];
          return (
            <Box component="li" key={to} sx={{ minWidth: 0 }}>
              <Box
                component={PublicLink}
                to={to}
                sx={{
                  ...design.card,
                  position: "relative",
                  overflow: "hidden",
                  height: "100%",
                  display: "flex",
                  flexDirection: { xs: "row", sm: "column" },
                  alignItems: { xs: "center", sm: "flex-start" },
                  gap: { xs: 2, sm: 2.5 },
                  p: { xs: 2.5, md: 3.5 },
                  color: design.navy,
                  textDecoration: "none",
                  transition: `transform .3s ${design.ease}, box-shadow .3s ${design.ease}, border-color .3s ${design.ease}`,
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(135deg, ${alpha(design.accent, 0.1)}, transparent 60%)`,
                    opacity: 0,
                    transition: `opacity .3s ${design.ease}`,
                  },
                  "&:hover": {
                    ...design.cardHover,
                    borderColor: alpha(design.accent, 0.4),
                  },
                  "&:hover::before": { opacity: 1 },
                  "&:hover .connect-arrow": {
                    bgcolor: design.accent,
                    color: "#FFF",
                    transform: "rotate(45deg)",
                  },
                }}
              >
                <Box
                  sx={{
                    ...design.iconBadge,
                    position: "relative",
                    width: 56,
                    height: 56,
                    borderRadius: "16px",
                    bgcolor: alpha(design.accent, 0.12),
                    color: design.accent,
                  }}
                >
                  <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                </Box>
                <Typography
                  sx={{
                    position: "relative",
                    flex: { xs: 1, sm: "none" },
                    minWidth: 0,
                    pr: { sm: 1 },
                    fontSize: { xs: "1rem", md: "1.125rem" },
                    fontWeight: 700,
                    lineHeight: 1.45,
                  }}
                >
                  {label}
                </Typography>
                <Box
                  className="connect-arrow"
                  aria-hidden="true"
                  sx={{
                    ...design.iconBadge,
                    position: { xs: "relative", sm: "absolute" },
                    top: { sm: 28 },
                    right: { sm: 28 },
                    width: 40,
                    height: 40,
                    border: `1px solid ${design.border}`,
                    color: design.navy,
                    transition: `background-color .3s ${design.ease}, color .3s ${design.ease}, transform .3s ${design.ease}`,
                  }}
                >
                  <ArrowUpRight size={18} />
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box
        sx={{
          mt: { xs: 4, md: 5 },
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, .9fr) minmax(0, 1.1fr)",
          },
          overflow: "hidden",
          bgcolor: "#FFF",
          borderRadius: "24px",
          border: `1px solid ${design.border}`,
          boxShadow:
            "0 2px 4px rgba(16,29,48,.04), 0 32px 64px -32px rgba(16,29,48,.25)",
        }}
      >
        <Box
          sx={{
            position: "relative",
            isolation: "isolate",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 4,
            minHeight: { xs: 240, md: "auto" },
            p: { xs: 3, md: 4.5 },
            color: "#FFF",
            bgcolor: design.navy,
          }}
        >
          <Box
            component="img"
            src="/images/home-hero-bedroom.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "65% center",
              zIndex: -2,
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: -1,
              background:
                "linear-gradient(180deg, rgba(11,19,43,.45) 0%, rgba(11,19,43,.1) 35%, rgba(11,19,43,.92) 100%)",
            }}
          />
          <Stack direction="row" sx={{ gap: 1.25, alignItems: "center" }}>
            <Box
              aria-hidden="true"
              sx={{
                width: 24,
                height: 3,
                bgcolor: design.accent,
                borderRadius: 1,
              }}
            />
            <Typography
              sx={{ fontSize: 13, fontWeight: 700, letterSpacing: ".15em" }}
            >
              HOMELAX
            </Typography>
          </Stack>
          <Box>
            <Typography
              component="p"
              sx={[{
                fontSize: { xs: 28, md: 36 },
                fontWeight: 700,
                lineHeight: 1.25,
                letterSpacing: "-.02em",
              }, deviceTextSx(titleSettings)]}
            >
              <DeviceTextContent settings={titleSettings}>
                <Box component="span" sx={{ whiteSpace: "pre-line" }}>{homeAppearanceCopy.supportTitle}</Box>
              </DeviceTextContent>
            </Typography>
            <Typography
              sx={[{ mt: 1.5, color: "#DCE3EC", maxWidth: 320, lineHeight: 1.7 }, deviceTextSx(descriptionSettings)]}
            >
              <DeviceTextContent settings={descriptionSettings}>{homeAppearanceCopy.supportDescription}</DeviceTextContent>
            </Typography>
            <Button
              component="a"
              href={`tel:${publicSite.phone}`}
              startIcon={<Phone size={18} aria-hidden="true" />}
              sx={{
                mt: 3,
                minHeight: 48,
                px: 2.5,
                borderRadius: "999px",
                color: "#FFF",
                bgcolor: "rgba(255,255,255,.12)",
                border: "1px solid rgba(255,255,255,.25)",
                backdropFilter: "blur(6px)",
                "&:hover": { bgcolor: "rgba(255,255,255,.2)" },
              }}
            >
              Hotline {publicSite.phone}
            </Button>
          </Box>
        </Box>
        <Box sx={{ minWidth: 0, p: { xs: 3, sm: 4, md: 5 } }}>
          <PublicIntakeForm
            kind="general_contact"
            consultation
            appearance="feature"
            title={content.formTitle}
            onSubmitted={onSubmitted}
          />
        </Box>
      </Box>
      {popup !== "idle" && (
        <PublicConsultationDialog
          open={popup === "open"}
          onClose={() => setPopup("closed")}
          onSubmitted={onSubmitted}
        />
      )}
    </HomeSection>
  );
}
