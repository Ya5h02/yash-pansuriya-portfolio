interface ProjectSchematicProps {
  slug: string;
  title: string;
}

interface MockupSpec {
  windowTitle: string;
  badge: string;
  sidebarItems: [string, string, string];
  mainHeading: string;
  rows: [string, string, string];
  sidePanelTitle: string;
  sidePanelLines: [string, string];
  accentColor: string;
}

function getMockupSpec(slug: string, title: string): MockupSpec {
  switch (slug) {
    case "event-management-platform":
      return {
        windowTitle: "Event Check-In & Live Q&A",
        badge: "WebSocket Active",
        sidebarItems: ["Registrations", "Badge Editor", "Live Q&A"],
        mainHeading: "Moderator Q&A Queue",
        rows: [
          "QR Check-In: Attendee Badge Verified",
          "Q&A: How does badge QR sync with stage?",
          "Channel: Participant -> Moderator Stream",
        ],
        sidePanelTitle: "Badge Template",
        sidePanelLines: ["QR Field Mapping", "Turborepo Shared UI"],
        accentColor: "#22D3EE",
      };
    case "industrial-ai-workflow-automation":
      return {
        windowTitle: "Industrial AI Workflow Console",
        badge: "LangChain + Langfuse",
        sidebarItems: ["AI Agent", "SQL / NoSQL", "Traces"],
        mainHeading: "Multi-Turn Tool Execution",
        rows: [
          "Agent: Production-Line Inspection Query",
          "Stores: PostgreSQL + MySQL + MongoDB",
          "Alert: Langfuse Trace & Slack Monitor",
        ],
        sidePanelTitle: "Observability",
        sidePanelLines: ["Conversational Memory", "Tool Execution Trace"],
        accentColor: "#A78BFA",
      };
    case "elevate-1crm":
      return {
        windowTitle: "Elevate 1CRM Workforce App",
        badge: "iOS & Android",
        sidebarItems: ["Shift Feed", "Attendance", "Expenses"],
        mainHeading: "Cross-Market Shift Operations",
        rows: [
          "Check-In: Server-Time Verified + GPS",
          "Workflow: Reactive Forms Shift Handler",
          "Support: CometChat & Gleap Integrated",
        ],
        sidePanelTitle: "Active Markets",
        sidePanelLines: ["US · UK · Germany · France", "Invoices & Claims"],
        accentColor: "#22D3EE",
      };
    case "dishiv-custom-shopify-e-commerce-platform":
      return {
        windowTitle: "Dishiv Custom Shopify Storefront",
        badge: "Liquid + Frappe",
        sidebarItems: ["Storefront", "Metaobjects", "Analytics"],
        mainHeading: "Men's Ethnic Wear & Pairing",
        rows: [
          "Search: Algolia Instant Size & Color",
          "Checkout: Razorpay + Shiprocket Sync",
          "Automation: WhatsApp Order & Cart Alerts",
        ],
        sidePanelTitle: "Merchant Admin",
        sidePanelLines: ["Frappe Discount Rules", "PostHog Funnel Tracking"],
        accentColor: "#A78BFA",
      };
    case "jukebox-live":
      return {
        windowTitle: "Jukebox Live Entertainment",
        badge: "Ionic React + Firebase",
        sidebarItems: ["Discover", "Venues", "Requests"],
        mainHeading: "Live Artist Song Requests",
        rows: [
          "Queue: Interactive Fan Song Request",
          "Sync: Redux + Firebase Realtime Data",
          "Store: In-App Purchases & Cloud Auth",
        ],
        sidePanelTitle: "Release Target",
        sidePanelLines: ["iOS App Store", "Band & Venue Feed"],
        accentColor: "#22D3EE",
      };
    case "trainerplan":
      return {
        windowTitle: "TrainerPlan Coaching Suite",
        badge: "Ionic Angular",
        sidebarItems: ["Workouts", "Zones", "Athletes"],
        mainHeading: "Zone-Based Workout Editor",
        rows: [
          "Builder: Conditional Zone Validation",
          "State: Configurable Training Parameters",
          "Alerts: Coach Feedback Push Updates",
        ],
        sidePanelTitle: "Session Tracking",
        sidePanelLines: ["Athlete Sync", "iOS App Store Ready"],
        accentColor: "#A78BFA",
      };
    default:
      return {
        windowTitle: title,
        badge: "Production",
        sidebarItems: ["Overview", "Modules", "Metrics"],
        mainHeading: title,
        rows: ["Client Interface", "Service Layer", "Data Persistence"],
        sidePanelTitle: "Architecture",
        sidePanelLines: ["Modular Design", "Type-Safe API"],
        accentColor: "#22D3EE",
      };
  }
}

export function ProjectSchematic({ slug, title }: ProjectSchematicProps) {
  const spec = getMockupSpec(slug, title);

  return (
    <div className="overflow-hidden rounded-xl border border-cyan-400/25 bg-gradient-to-br from-[#0b0d1e] via-[#090b18] to-[#060611] p-3 shadow-[0_0_32px_rgba(34,211,238,0.08)]">
      <svg
        viewBox="0 0 560 320"
        className="h-auto w-full"
        role="img"
        aria-label={`Application interface preview for ${title}`}
      >
        {/* Outer application window frame */}
        <rect
          x="6"
          y="6"
          width="548"
          height="308"
          rx="12"
          fill="#070916"
          stroke="rgba(34, 211, 238, 0.35)"
          strokeWidth="1.5"
        />

        {/* Window top bar */}
        <rect x="6" y="6" width="548" height="32" rx="12" fill="#0D1126" />
        <rect x="6" y="24" width="548" height="14" fill="#0D1126" />
        <line
          x1="6"
          y1="38"
          x2="554"
          y2="38"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth="1"
        />

        {/* Window traffic lights */}
        <circle cx="24" cy="22" r="4" fill="#F87171" opacity="0.85" />
        <circle cx="38" cy="22" r="4" fill="#FBBF24" opacity="0.85" />
        <circle cx="52" cy="22" r="4" fill="#34D399" opacity="0.85" />

        {/* Window title */}
        <text
          x="74"
          y="26"
          fill="#E2E8F0"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="sans-serif"
        >
          {spec.windowTitle}
        </text>

        {/* Status badge */}
        <rect
          x="408"
          y="13"
          width="132"
          height="18"
          rx="9"
          fill="rgba(34, 211, 238, 0.12)"
          stroke="rgba(34, 211, 238, 0.4)"
          strokeWidth="1"
        />
        <text
          x="474"
          y="25"
          textAnchor="middle"
          fill="#22D3EE"
          fontSize="9.5"
          fontFamily="monospace"
        >
          {spec.badge}
        </text>

        {/* Left sidebar */}
        <rect
          x="16"
          y="48"
          width="108"
          height="254"
          rx="8"
          fill="#0B0F23"
          stroke="rgba(148, 163, 184, 0.12)"
          strokeWidth="1"
        />
        {spec.sidebarItems.map((item, idx) => {
          const y = 64 + idx * 36;
          const active = idx === 0;
          return (
            <g key={item}>
              <rect
                x="24"
                y={y}
                width="92"
                height="26"
                rx="6"
                fill={active ? "rgba(34, 211, 238, 0.14)" : "transparent"}
                stroke={active ? "rgba(34, 211, 238, 0.4)" : "transparent"}
                strokeWidth="1"
              />
              <circle cx="36" cy={y + 13} r="3" fill={active ? "#22D3EE" : "#64748B"} />
              <text
                x="46"
                y={y + 16.5}
                fill={active ? "#F4F6FB" : "#94A3B8"}
                fontSize="10"
                fontFamily="sans-serif"
              >
                {item}
              </text>
            </g>
          );
        })}

        {/* Main workspace card */}
        <rect
          x="136"
          y="48"
          width="270"
          height="112"
          rx="8"
          fill="#0C1329"
          stroke={spec.accentColor}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <text x="152" y="72" fill="#22D3EE" fontSize="9.5" fontFamily="monospace">
          ACTIVE MODULE
        </text>
        <text
          x="152"
          y="94"
          fill="#F4F6FB"
          fontSize="13.5"
          fontWeight="600"
          fontFamily="sans-serif"
        >
          {spec.mainHeading}
        </text>
        {/* Decorative progress/activity bars */}
        <rect
          x="152"
          y="112"
          width="238"
          height="8"
          rx="4"
          fill="rgba(148, 163, 184, 0.12)"
        />
        <rect
          x="152"
          y="112"
          width="174"
          height="8"
          rx="4"
          fill={spec.accentColor}
          opacity="0.85"
        />
        <rect
          x="152"
          y="130"
          width="238"
          height="8"
          rx="4"
          fill="rgba(148, 163, 184, 0.12)"
        />
        <rect
          x="152"
          y="130"
          width="132"
          height="8"
          rx="4"
          fill="#8B5CF6"
          opacity="0.85"
        />

        {/* Right side panel */}
        <rect
          x="418"
          y="48"
          width="126"
          height="112"
          rx="8"
          fill="#0B0F23"
          stroke="rgba(167, 139, 250, 0.35)"
          strokeWidth="1"
        />
        <text x="430" y="70" fill="#C4B5FD" fontSize="9.5" fontFamily="monospace">
          {spec.sidePanelTitle.toUpperCase()}
        </text>
        <rect
          x="430"
          y="82"
          width="102"
          height="28"
          rx="5"
          fill="#060611"
          stroke="rgba(148, 163, 184, 0.16)"
        />
        <text x="438" y="99" fill="#E2E8F0" fontSize="9.5" fontFamily="sans-serif">
          {spec.sidePanelLines[0]}
        </text>
        <rect
          x="430"
          y="118"
          width="102"
          height="28"
          rx="5"
          fill="#060611"
          stroke="rgba(148, 163, 184, 0.16)"
        />
        <text x="438" y="135" fill="#94A3B8" fontSize="9.5" fontFamily="sans-serif">
          {spec.sidePanelLines[1]}
        </text>

        {/* Bottom queue / feed rows */}
        <rect
          x="136"
          y="172"
          width="408"
          height="130"
          rx="8"
          fill="#0B0F23"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth="1"
        />
        <text x="152" y="192" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
          SYSTEM STREAM
        </text>
        {spec.rows.map((row, idx) => {
          const y = 204 + idx * 30;
          return (
            <g key={row}>
              <rect
                x="150"
                y={y}
                width="380"
                height="22"
                rx="5"
                fill="#060611"
                stroke="rgba(148, 163, 184, 0.12)"
              />
              <circle
                cx="164"
                cy={y + 11}
                r="3"
                fill={idx % 2 === 0 ? "#22D3EE" : "#A78BFA"}
              />
              <text
                x="176"
                y={y + 14.5}
                fill="#CBD5E1"
                fontSize="10"
                fontFamily="sans-serif"
              >
                {row}
              </text>
              <rect
                x="462"
                y={y + 7}
                width="56"
                height="8"
                rx="4"
                fill={idx === 0 ? "#22D3EE" : "#8B5CF6"}
                opacity="0.55"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
