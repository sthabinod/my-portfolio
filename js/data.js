// All the content for the diagrams and the experience timeline.
// Edit this file to update projects, jobs or links.

const SITE = {
  github: "",     // e.g. "https://github.com/your-username"
  linkedin: "",   // e.g. "https://www.linkedin.com/in/your-name"
  email: "binodshrestha2223@gmail.com",
  mresStart: "2026-09-01",
  mresEnd: "2028-09-01",
};

// Helper to keep node definitions short.
// box(id, x, y, width, height, title, subtitle, description, type)
function box(id, x, y, w, h, title, sub, info, type) {
  return { id, x, y, w, h, title, sub, info, type };
}

// Each system: boxes, edges [id, from, to, svgPath, style], and flows.
// A flow step is [edgeId, logMessage, reverse?, isLastStep?]
const SYSTEMS = [
  {
    id: "stack",
    name: "Production stack",
    size: [660, 380],
    boxes: [
      box("client", 20, 40, 110, 52, "Client", "web / mobile", "Browsers and mobile apps calling a versioned REST API."),
      box("gateway", 220, 40, 130, 52, "Gateway", "Nginx, APISIX", "Handles TLS, routing and rate limits so Django isn't exposed directly."),
      box("api", 450, 40, 170, 52, "Django + DRF", "REST API", "Serializers, permissions and tenant-aware querysets. Most of my code lives here."),
      box("redis", 450, 170, 170, 52, "Redis", "cache, broker", "Caches hot reads and works as the Celery broker."),
      box("celery", 220, 170, 130, 52, "Celery", "workers, Beat", "Anything slow or scheduled: reports, syncs, reminders, notifications."),
      box("s3", 20, 170, 110, 52, "AWS S3", "files, CDN", "User uploads and generated files, served through a CDN.", "external"),
      box("db", 450, 300, 170, 52, "PostgreSQL", "main database", "I design the schema for data integrity first, then add indexes for the real queries."),
      box("model", 200, 300, 170, 52, "Model service", "learning in my MRes", "What I'm working towards: serving trained models behind the same kind of API.", "ai"),
    ],
    edges: [
      ["e1", "client", "gateway", "M130 66 H220"],
      ["e2", "gateway", "api", "M350 66 H450"],
      ["e3", "api", "redis", "M535 92 V170"],
      ["e4", "redis", "celery", "M450 196 H350"],
      ["e5", "celery", "s3", "M220 196 H130"],
      ["e6", "api", "db", "M620 66 H645 V326 H620"],
      ["e7", "celery", "model", "M285 222 V300", "future"],
    ],
    flows: [
      {
        name: "GET /api/feed",
        steps: [
          ["e1", "route matched /api/feed"],
          ["e2", "JWT checked, tenant=uk-01"],
          ["e3", "cache miss feed:1042"],
          ["e6", "SELECT 20 rows (index scan)"],
          ["e6", "rows serialised", true],
          ["e2", "200 response", true],
          ["e1", "200 OK, 20 items", true, true],
        ],
      },
      {
        name: "POST /api/reports",
        steps: [
          ["e1", "route matched /api/reports"],
          ["e2", "payload validated"],
          ["e3", "generate_report task queued"],
          ["e2", "202 Accepted", true],
          ["e1", "202 with job id", true, true],
          ["e4", "worker picked up the task"],
          ["e5", "PDF uploaded to S3", false, true],
        ],
      },
      {
        name: "Serve a model",
        steps: [
          ["e1", "POST /api/recommend"],
          ["e2", "user features loaded"],
          ["e3", "inference task queued"],
          ["e4", "worker took the job"],
          ["e7", "model scores the candidates (my MRes work)", false, true],
        ],
      },
    ],
  },

  {
    id: "platform",
    name: "Multi-tenant platform",
    company: "Musezade, Senior Backend Engineer, 2025 to 2026",
    points: [
      "Split the backend into Django and Node.js microservices behind an APISIX gateway.",
      "Built multi-tenancy in from the start: tenant and region travel inside every token.",
      "Stripe one-off payments and subscriptions, behind a Payment Intent layer so other providers can be added.",
      "CJ Dropshipping product import, stock sync and orders, plus cart, checkout, commission and affiliate rewards.",
      "Video feed on S3 and a CDN, and one-to-one and group chat over WebSockets.",
    ],
    tools: ["Django", "Node.js", "APISIX", "Stripe", "WebSockets", "Docker", "AWS"],
    size: [760, 410],
    boxes: [
      box("client", 20, 184, 100, 52, "Client", "tenant app", "Every tenant's web and mobile apps use the same API."),
      box("gateway", 160, 184, 130, 52, "APISIX gateway", "routing, limits", "Routes to each service, applies rate limits and rejects bad tokens early."),
      box("auth", 370, 20, 140, 48, "Auth service", "social, 2FA, JWT", "Google, Facebook and Apple login, 2FA, and JWTs with tenant and region claims."),
      box("shop", 370, 100, 140, 48, "Shop service", "cart, checkout", "Cart, checkout, commission and affiliate rewards."),
      box("pay", 370, 180, 140, 48, "Payments", "Payment Intents", "One payment layer for every provider. Stripe for now."),
      box("feed", 370, 260, 140, 48, "Feed service", "posts, video", "Posts, likes, comments and video uploads."),
      box("chat", 370, 340, 140, 48, "Chat service", "WebSockets", "One-to-one and group chat with media and push notifications."),
      box("cj", 590, 60, 150, 48, "CJ Dropshipping", "external API", "Product import, stock sync and order placement.", "external"),
      box("stripe", 590, 150, 150, 48, "Stripe", "external API", "Payments, subscriptions and the webhooks that confirm them.", "external"),
      box("s3", 590, 260, 150, 48, "S3 + CDN", "video delivery", "Videos are stored in S3 and streamed through the CDN.", "external"),
      box("redis", 590, 340, 150, 48, "Redis", "pub/sub", "Sends each chat message out to every connected socket."),
    ],
    edges: [
      ["c", "client", "gateway", "M120 210 H160"],
      ["ga", "gateway", "auth", "M290 210 H330 V44 H370"],
      ["gs", "gateway", "shop", "M290 210 H330 V124 H370"],
      ["gp", "gateway", "pay", "M290 210 H330 V204 H370"],
      ["gf", "gateway", "feed", "M290 210 H330 V284 H370"],
      ["gc", "gateway", "chat", "M290 210 H330 V364 H370"],
      ["sp", "shop", "pay", "M440 148 V180"],
      ["sc", "shop", "cj", "M510 124 H550 V84 H590"],
      ["ps", "pay", "stripe", "M510 204 H550 V174 H590"],
      ["fs", "feed", "s3", "M510 284 H590"],
      ["cr", "chat", "redis", "M510 364 H590"],
    ],
    flows: [
      {
        name: "Checkout",
        steps: [
          ["c", "POST /checkout tenant=uk-01"],
          ["ga", "JWT ok, region=eu-west"],
          ["ga", "claims attached", true],
          ["gs", "cart priced, commission added"],
          ["sp", "Payment Intent created"],
          ["ps", "charge sent to Stripe"],
          ["ps", "webhook: payment succeeded", true],
          ["sp", "order confirmed", true],
          ["sc", "order placed with CJ"],
          ["gs", "201 Created", true],
          ["c", "confirmation shown", true, true],
        ],
      },
      {
        name: "Upload a video",
        steps: [
          ["c", "POST /posts (multipart)"],
          ["ga", "token checked"],
          ["ga", "ok", true],
          ["gf", "post saved"],
          ["fs", "video stored, CDN URL returned"],
          ["gf", "201 Created", true],
          ["c", "post shows in the feed", true, true],
        ],
      },
      {
        name: "Send a message",
        steps: [
          ["c", "WebSocket upgrade"],
          ["ga", "socket authorised"],
          ["ga", "ok", true],
          ["gc", "joined room:42"],
          ["cr", "PUBLISH room:42"],
          ["cr", "sent to 3 sockets", true],
          ["gc", "delivered", true],
          ["c", "message delivered", true, true],
        ],
      },
    ],
  },

  {
    id: "auth",
    name: "Login and 2FA",
    company: "Musezade, custom authentication",
    points: [
      "A custom auth service with Google, Facebook and Apple login.",
      "Two-factor authentication before any token is issued.",
      "JWTs include tenant and region, so each service can check access without another lookup.",
    ],
    tools: ["OAuth", "2FA", "JWT", "Multi-tenant"],
    size: [700, 350],
    boxes: [
      box("client", 20, 140, 110, 52, "Client", "app", "Starts the login and stores the tokens."),
      box("auth", 230, 140, 150, 52, "Auth service", "Django", "Runs the provider login, the second factor and token creation."),
      box("idp", 480, 20, 190, 52, "Google, Facebook, Apple", "OAuth providers", "Confirm who the user is. We never see their password.", "external"),
      box("mfa", 480, 140, 190, 52, "2FA", "one-time codes", "A second check before any token is issued."),
      box("jwt", 480, 260, 190, 52, "Token issuer", "JWT: tenant, region", "Short-lived access tokens with tenant and region, plus refresh tokens."),
      box("gateway", 230, 260, 150, 52, "Gateway", "checks JWT", "Checks the signature and claims on every request."),
    ],
    edges: [
      ["ca", "client", "auth", "M130 166 H230"],
      ["ai", "auth", "idp", "M380 156 H430 V46 H480"],
      ["am", "auth", "mfa", "M380 166 H480"],
      ["aj", "auth", "jwt", "M380 176 H430 V286 H480"],
      ["cg", "client", "gateway", "M75 192 V286 H230"],
    ],
    flows: [
      {
        name: "Log in with Google",
        steps: [
          ["ca", "POST /auth/social provider=google"],
          ["ai", "auth code exchanged"],
          ["ai", "id_token verified", true],
          ["am", "one-time code sent"],
          ["am", "code accepted", true],
          ["aj", "JWT signed with tenant and region"],
          ["aj", "tokens ready", true],
          ["ca", "access and refresh tokens returned", true],
          ["cg", "GET /api/me with Bearer token"],
          ["cg", "signature and claims valid", true, true],
        ],
      },
    ],
  },

  {
    id: "recs",
    name: "Recommendations",
    company: "Musezade, feed ranking",
    points: [
      "Three sources of candidates combined into one ranked feed.",
      "Collaborative filtering from likes, content matching on tags and creators, and a trending score that decays over time.",
      "Planned semantic search next. This project is the reason I started the MRes.",
    ],
    tools: ["Python", "Data structures", "Collaborative filtering", "Ranking", "Redis"],
    size: [700, 360],
    boxes: [
      box("events", 20, 30, 150, 52, "User events", "views, likes, follows", "Every interaction is saved as a signal."),
      box("db", 20, 170, 150, 52, "PostgreSQL", "interactions", "Interactions stored so they're cheap to aggregate."),
      box("cf", 250, 30, 180, 52, "Collaborative filtering", "similar users", "Finds posts liked by users with similar taste.", "ai"),
      box("content", 250, 170, 180, 52, "Content-based", "tags, creators", "Matches posts to the tags and creators a user engages with.", "ai"),
      box("trending", 250, 290, 180, 52, "Trending", "decays with age", "Recent engagement, reduced over time so the feed stays fresh.", "ai"),
      box("ranker", 510, 170, 160, 52, "Ranker", "blend, dedupe", "Weights the three sources and removes duplicates and seen posts."),
      box("feed", 510, 290, 160, 52, "Feed API", "cached in Redis", "Returns the ranked page and caches it for a short time."),
    ],
    edges: [
      ["ed", "events", "db", "M95 82 V170"],
      ["dc", "db", "cf", "M170 196 H210 V56 H250"],
      ["db2", "db", "content", "M170 196 H250"],
      ["dt", "db", "trending", "M170 196 H210 V316 H250"],
      ["cr", "cf", "ranker", "M430 56 H470 V186 H510"],
      ["br", "content", "ranker", "M430 196 H510"],
      ["tr", "trending", "ranker", "M430 316 H470 V206 H510"],
      ["rf", "ranker", "feed", "M590 222 V290"],
    ],
    flows: [
      {
        name: "Build a feed",
        steps: [
          ["ed", "like saved"],
          ["dc", "neighbours from shared likes"],
          ["db2", "tag and creator match"],
          ["dt", "engagement score with decay"],
          ["cr", "120 candidates"],
          ["br", "80 candidates"],
          ["tr", "40 candidates, blended"],
          ["rf", "top 20 cached for 60s", false, true],
        ],
      },
    ],
  },

  {
    id: "notifications",
    name: "Notifications and jobs",
    company: "Clipsi, Developer, 2026",
    points: [
      "Push, email and in-app notifications triggered by events in the app.",
      "Celery Beat for recurring jobs: data sync, reminders and reports.",
      "Used logs and monitoring to trace failures back to the cause.",
    ],
    tools: ["Django", "Celery", "Redis", "Docker", "AWS"],
    size: [700, 350],
    boxes: [
      box("app", 20, 30, 150, 52, "Django app", "app event", "Fires an event when something happens, for example an order ships."),
      box("beat", 20, 260, 150, 52, "Celery Beat", "schedules", "Runs recurring tasks on a cron-like schedule."),
      box("queue", 230, 145, 140, 52, "Redis broker", "task queue", "Holds tasks until a worker is free and retries failures."),
      box("push", 470, 10, 200, 48, "Push worker", "mobile devices", "Sends push notifications to phones."),
      box("email", 470, 90, 200, 48, "Email worker", "templated emails", "Renders and sends transactional emails."),
      box("inapp", 470, 170, 200, 48, "In-app worker", "notification list", "Saves the notification the user sees in the app."),
      box("jobs", 470, 270, 200, 48, "Scheduled jobs", "sync, reminders, reports", "Nightly syncs with partner systems, reminders and reports."),
    ],
    edges: [
      ["aq", "app", "queue", "M95 82 V120 H300 V145"],
      ["bq", "beat", "queue", "M95 260 V230 H280 V197"],
      ["qp", "queue", "push", "M370 161 H420 V34 H470"],
      ["qe", "queue", "email", "M370 171 H430 V114 H470"],
      ["qi", "queue", "inapp", "M370 181 H440 V194 H470"],
      ["qj", "queue", "jobs", "M320 197 V294 H470"],
    ],
    flows: [
      {
        name: "Order shipped",
        steps: [
          ["aq", "order.shipped, notify task queued"],
          ["qp", "push sent to 2 devices"],
          ["qe", "email sent"],
          ["qi", "in-app notification saved", false, true],
        ],
      },
      {
        name: "Nightly sync",
        steps: [
          ["bq", "02:00 schedule fired"],
          ["qj", "partner data synced, report emailed", false, true],
        ],
      },
    ],
  },

  {
    id: "masking",
    name: "ID masking and proctoring",
    company: "Code Himalaya, 2022 to 2024",
    points: [
      "Services that mask Aadhaar card numbers for an India-based team, deployed on AWS.",
      "The Flask API for an AI proctoring system, with token decryption for secure data exchange.",
      "Led backend work and managed the team. Docker, Nginx, Lambda and Celery Beat in production.",
    ],
    tools: ["Django", "Flask", "Celery", "AWS Lambda", "Nginx", "Security"],
    size: [700, 320],
    boxes: [
      box("partner", 20, 130, 130, 52, "Partner app", "uploads", "Sends ID documents to be processed."),
      box("api", 220, 130, 150, 52, "Django API", "upload endpoint", "Validates the upload and passes the work to the queue."),
      box("queue", 420, 20, 130, 52, "Celery", "masking task", "Does the masking outside the request."),
      box("masker", 580, 20, 100, 52, "Masker", "hides digits", "Hides the sensitive part of the Aadhaar number before saving."),
      box("s3", 580, 130, 100, 52, "AWS S3", "masked copy", "Only the masked image is stored.", "external"),
      box("proctor", 420, 240, 150, 52, "Proctor API", "Flask", "Exam proctoring endpoints that use encrypted tokens.", "ai"),
    ],
    edges: [
      ["pa", "partner", "api", "M150 156 H220"],
      ["aq", "api", "queue", "M370 146 H395 V46 H420"],
      ["qm", "queue", "masker", "M550 46 H580"],
      ["ms", "masker", "s3", "M630 72 V130"],
      ["pp", "partner", "proctor", "M85 182 V266 H420"],
    ],
    flows: [
      {
        name: "Mask an ID card",
        steps: [
          ["pa", "POST /documents"],
          ["aq", "mask_aadhaar task queued"],
          ["pa", "202 with job id", true],
          ["qm", "digits masked"],
          ["ms", "masked image saved", false, true],
        ],
      },
      {
        name: "Proctor check",
        steps: [["pp", "token decrypted, session valid", false, true]],
      },
    ],
  },
];

const JOBS = [
  {
    id: "mres", name: "MRes, Artificial Intelligence", role: "Full-time student, London",
    from: "2026-09", to: "2028-09", type: "now",
    skills: ["Python", "AI / ML"],
    points: [
      "Two-year research master's in AI, started September 2026.",
      "Interested in recommender systems, semantic search and serving models reliably.",
    ],
  },
  {
    id: "clipsi", name: "Clipsi", role: "Developer, remote",
    from: "2026-05", to: "2026-09", type: "work", project: "notifications",
    skills: ["Python", "Django", "DRF", "Celery", "Redis", "Docker", "AWS", "Microservices"],
    points: [
      "Django and DRF microservices with clear boundaries.",
      "Push, email and in-app notifications.",
      "Celery jobs for syncing, reminders and reports; debugging from logs.",
      "Docker builds and AWS deployments; worked directly with the UK client.",
    ],
  },
  {
    id: "musezade", name: "Musezade", role: "Senior Backend Engineer, Kathmandu",
    from: "2025-07", to: "2026-02", type: "work", project: "platform",
    skills: ["Python", "Django", "Node.js", "Microservices", "Docker", "AWS", "Redis", "AI / ML"],
    points: [
      "Microservices behind APISIX with multi-tenant support.",
      "Social login, 2FA and tenant-aware JWTs.",
      "Stripe payments and CJ Dropshipping e-commerce.",
      "Video feed, WebSocket chat and a recommendation engine.",
    ],
  },
  {
    id: "sangatha", name: "SangathaAI", role: "Lead Backend Engineer, California",
    from: "2025-01", to: "2025-05", type: "work",
    skills: ["Python", "Django", "Celery", "Redis", "PostgreSQL", "Docker", "AWS"],
    points: [
      "Led the backend for a habit-building app.",
      "Celery and Redis for async tasks; PostgreSQL schema design.",
      "Docker and AWS EC2/S3 deployments; sprints, code reviews and CI/CD.",
      "Built to-do lists, habit challenges and relaxation tools.",
    ],
  },
  {
    id: "codehimalaya", name: "Code Himalaya", role: "Python Django Developer, Lalitpur",
    from: "2022-04", to: "2024-11", type: "work", project: "masking",
    skills: ["Python", "Django", "Flask", "Celery", "Docker", "AWS", "PostgreSQL"],
    points: [
      "Managed a backend team and did code reviews.",
      "Aadhaar masking services for an India-based team, on AWS.",
      "AI proctoring API in Flask with encrypted tokens.",
      "Docker, Nginx, Lambda and Celery Beat in production.",
    ],
  },
  {
    id: "kushtech", name: "Kush Tech", role: "Junior Python Developer, remote",
    from: "2021-04", to: "2021-10", type: "work",
    skills: ["Python", "Django", "DRF"],
    points: ["REST API projects with front-end developers.", "A lot of Django ORM work."],
  },
  {
    id: "bytecare", name: "Byte Care Technology", role: "Intern, remote",
    from: "2021-03", to: "2021-05", type: "work",
    skills: ["Python", "Django"],
    points: ["Built an e-commerce app for local users while learning Django."],
  },
  {
    id: "bit", name: "BIT, Itahari International College", role: "First Class Honours",
    from: "2018-09", to: "2021-03", type: "study",
    skills: ["Python"],
    points: ["Bachelor of Information Technology (Tribhuvan University affiliate)."],
  },
];

const FILTER_SKILLS = [
  "Python", "Django", "DRF", "Celery", "Redis", "PostgreSQL",
  "Docker", "AWS", "Microservices", "Flask", "Node.js", "AI / ML",
];

const SKILL_GROUPS = [
  ["Backend", ["Python", "Django", "DRF", "Flask", "Node.js", "REST APIs"]],
  ["Data and async", ["Celery", "Celery Beat", "Redis", "PostgreSQL", "SQL", "Multi-tenancy"]],
  ["Infrastructure", ["AWS (EC2, S3, Lambda)", "Docker", "Nginx", "APISIX", "Linux, shell", "Git, CI/CD"]],
  ["Learning now", ["Machine learning", "Recommender systems", "Semantic search", "Model serving"]],
];

// Skills shown around the photo, with their angle on the circle in degrees.
const PORTRAIT_SKILLS = [
  ["Python", 290], ["Redis", 322], ["Django", 254], ["Celery", 228],
  ["AWS", 66], ["PostgreSQL", 112], ["Docker", 140],
];
