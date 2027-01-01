interface ProjectSchematicProps {
  slug: string;
  title: string;
}

function getSchematicNodes(slug: string): [string, string, string] {
  switch (slug) {
    case "event-management-platform":
      return ["QR Badge & Invite", "WebSocket Hub", "Moderator Q&A"];
    case "industrial-ai-workflow-automation":
      return ["LangChain Agent", "PostgreSQL / Mongo", "Langfuse & Slack"];
    case "elevate-1crm":
      return ["Ionic Shift App", "Server-Time Sync", "CometChat & Invoices"];
    case "dishiv-custom-shopify-e-commerce-platform":
      return ["Liquid Storefront", "Frappe Admin", "Algolia & Razorpay"];
    case "jukebox-live":
      return ["Fan Song Request", "Redux & Firebase", "Live Venue Queue"];
    case "trainerplan":
      return ["Zone Editor", "Conditional Rules", "Athlete Feedback"];
    default:
      return ["Client Layer", "Service Core", "Data Store"];
  }
}

export function ProjectSchematic({ slug, title }: ProjectSchematicProps) {
  const [left, middle, right] = getSchematicNodes(slug);

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#060611]">
      <svg
        viewBox="0 0 600 180"
        className="h-auto w-full"
        role="img"
        aria-label={`Architecture schematic for ${title}`}
      >
        <defs>
          <pattern
            id={`grid-${slug}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(148, 163, 184, 0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="600" height="180" fill={`url(#grid-${slug})`} />

        {/* Connector lines */}
        <line
          x1="184"
          y1="90"
          x2="226"
          y2="90"
          stroke="rgba(34, 211, 238, 0.45)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <line
          x1="374"
          y1="90"
          x2="416"
          y2="90"
          stroke="rgba(167, 139, 250, 0.45)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Node 1 */}
        <rect
          x="28"
          y="54"
          width="156"
          height="72"
          rx="10"
          fill="#0B0D1E"
          stroke="rgba(34, 211, 238, 0.35)"
          strokeWidth="1.25"
        />
        <text
          x="106"
          y="86"
          textAnchor="middle"
          fill="#22D3EE"
          fontSize="10"
          fontFamily="monospace"
        >
          01 / INPUT
        </text>
        <text
          x="106"
          y="106"
          textAnchor="middle"
          fill="#F4F6FB"
          fontSize="12"
          fontWeight="600"
        >
          {left}
        </text>

        {/* Node 2 */}
        <rect
          x="226"
          y="54"
          width="148"
          height="72"
          rx="10"
          fill="#11142B"
          stroke="rgba(167, 139, 250, 0.4)"
          strokeWidth="1.25"
        />
        <text
          x="300"
          y="86"
          textAnchor="middle"
          fill="#C4B5FD"
          fontSize="10"
          fontFamily="monospace"
        >
          02 / CORE
        </text>
        <text
          x="300"
          y="106"
          textAnchor="middle"
          fill="#F4F6FB"
          fontSize="12"
          fontWeight="600"
        >
          {middle}
        </text>

        {/* Node 3 */}
        <rect
          x="416"
          y="54"
          width="156"
          height="72"
          rx="10"
          fill="#0B0D1E"
          stroke="rgba(34, 211, 238, 0.35)"
          strokeWidth="1.25"
        />
        <text
          x="494"
          y="86"
          textAnchor="middle"
          fill="#22D3EE"
          fontSize="10"
          fontFamily="monospace"
        >
          03 / OUTPUT
        </text>
        <text
          x="494"
          y="106"
          textAnchor="middle"
          fill="#F4F6FB"
          fontSize="12"
          fontWeight="600"
        >
          {right}
        </text>
      </svg>
    </div>
  );
}
