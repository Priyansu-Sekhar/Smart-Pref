# 🎓 Student Performance Prediction System — Frontend Requirements
### Production-Level Web Application | Interview-Ready Spec

---

> [!IMPORTANT]
> This is a **complete, production-grade** frontend specification. Every screen, component, color, font, interaction, and API integration is defined here. Hand this directly to your frontend developer.

---

## 1. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **React 18 + Vite** | Fast, modern, industry standard |
| Routing | **React Router v6** | Protected routes, nested routing |
| Styling | **Tailwind CSS v3** | Utility-first, responsive out of the box |
| State Management | **Zustand** | Lightweight, simpler than Redux |
| HTTP Client | **Axios** | API calls with interceptors for JWT |
| Charts | **Recharts** | Grade probability charts, analytics |
| Form Handling | **React Hook Form + Zod** | Validation, schema-based |
| Auth | **JWT (access + refresh token)** | Stored in httpOnly cookie / localStorage |
| Notifications | **React Hot Toast** | Toast messages for success/error |
| Icons | **Lucide React** | Clean, consistent icon set |
| Animations | **Framer Motion** | Page transitions, result reveal animations |
| PDF Export | **jsPDF + html2canvas** | Export prediction result as PDF |
| Table | **TanStack Table v8** | Sortable, filterable prediction history |
| Date | **Day.js** | Lightweight date formatting |

---

## 2. Design System

### 2.1 Color Palette

```
PRIMARY (Deep Navy Blue)
  --primary-900:  #0A1628   ← darkest (navbar bg, dark mode bg)
  --primary-800:  #0F2044
  --primary-700:  #1A3660
  --primary-600:  #1E4080   ← main brand color
  --primary-500:  #2563EB   ← buttons, links, active states
  --primary-400:  #3B82F6
  --primary-300:  #93C5FD
  --primary-100:  #DBEAFE   ← light backgrounds

ACCENT (Emerald Green — success, good scores)
  --accent-600:   #059669
  --accent-500:   #10B981   ← main accent
  --accent-400:   #34D399
  --accent-100:   #D1FAE5

DANGER (Red — at-risk students)
  --danger-600:   #DC2626
  --danger-500:   #EF4444
  --danger-100:   #FEE2E2

WARNING (Amber — average performance)
  --warning-500:  #F59E0B
  --warning-100:  #FEF3C7

NEUTRAL
  --gray-900:     #111827   ← body text
  --gray-700:     #374151
  --gray-500:     #6B7280   ← secondary text
  --gray-300:     #D1D5DB   ← borders
  --gray-100:     #F3F4F6   ← card backgrounds
  --white:        #FFFFFF

GRADE COLORS
  Grade A:        #10B981  (emerald)
  Grade B:        #3B82F6  (blue)
  Grade C:        #F59E0B  (amber)
  Grade D:        #F97316  (orange)
  Grade F:        #EF4444  (red)
```

### 2.2 Typography

```
Font Family:
  Headings:  'Inter' (Google Fonts) — font-weight: 700, 600
  Body:      'Inter' — font-weight: 400, 500
  Mono:      'JetBrains Mono' — for scores/numbers

Type Scale:
  text-xs:    12px
  text-sm:    14px
  text-base:  16px   ← body default
  text-lg:    18px
  text-xl:    20px
  text-2xl:   24px
  text-3xl:   30px
  text-4xl:   36px   ← hero headings
  text-5xl:   48px   ← landing page hero
```

### 2.3 Spacing & Layout

```
Border Radius:
  Cards:    rounded-2xl  (16px)
  Buttons:  rounded-xl   (12px)
  Inputs:   rounded-lg   (8px)
  Badges:   rounded-full

Shadows:
  Cards:    shadow-md + hover:shadow-xl (transition)
  Navbar:   shadow-sm with backdrop-blur

Breakpoints (Tailwind defaults):
  sm:  640px   (mobile landscape)
  md:  768px   (tablet)
  lg:  1024px  (desktop)
  xl:  1280px  (wide desktop)
```

### 2.4 Dark Mode
Full dark mode toggle — stored in `localStorage`.
- Light mode: white background, navy accents
- Dark mode: `#0A1628` background, same accents

---

## 3. Project Folder Structure

```
src/
├── assets/                   ← logos, images
├── components/
│   ├── ui/                   ← reusable: Button, Input, Card, Badge, Modal, Spinner
│   ├── layout/               ← Navbar, Sidebar, Footer, PageWrapper
│   ├── charts/               ← GradePieChart, ScoreGauge, TrendLineChart
│   └── forms/                ← PredictionForm, LoginForm, RegisterForm
├── pages/
│   ├── Landing.jsx            ← public home page
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── dashboard/
│   │   └── Dashboard.jsx
│   ├── predict/
│   │   └── Predict.jsx
│   ├── history/
│   │   └── History.jsx
│   ├── analytics/
│   │   └── Analytics.jsx
│   ├── profile/
│   │   └── Profile.jsx
│   └── NotFound.jsx
├── store/
│   ├── authStore.js           ← Zustand: user, token
│   └── predictionStore.js    ← Zustand: predictions list
├── services/
│   ├── api.js                 ← Axios instance with interceptors
│   ├── authService.js
│   └── predictionService.js
├── hooks/
│   ├── useAuth.js
│   └── usePrediction.js
├── utils/
│   ├── gradeColors.js
│   └── formatScore.js
├── router/
│   └── AppRouter.jsx          ← all routes + ProtectedRoute wrapper
├── App.jsx
└── main.jsx
```

---

## 4. Pages — Full Specification

---

### 4.1 🏠 Landing Page (`/`) — Public

**Purpose:** Marketing page, first impression. Converts visitors to sign up.

**Sections (top to bottom):**

#### Hero Section
- Full-width, gradient background: `from-primary-900 via-primary-700 to-primary-600`
- Animated particles or subtle grid pattern in background (CSS only)
- Left side:
  - Badge: `🎓 AI-Powered · Machine Learning`
  - H1: "Predict Your Academic Performance Before It's Too Late"
  - Subtext: "Get instant predictions on your score and grade using advanced ML models trained on 1,000+ students"
  - Two CTA buttons:
    - `Get Started Free` → `/register` (primary, solid blue)
    - `See How It Works` → smooth scroll to How It Works section (outline)
- Right side: Animated mockup card showing a sample prediction result (score gauge + grade badge)

#### Stats Bar
- 4 animated counter cards (count up on scroll-into-view):
  - `1,000+` Students Analyzed
  - `82%` Model Accuracy
  - `7` Key Factors
  - `3.3` Avg Error Margin (marks)
- Background: `primary-800`, white text

#### How It Works Section
- Section title: "How It Works" (centered)
- 3 steps in a horizontal card row (vertical on mobile):
  1. 🔐 **Sign Up** — Create your free account in 30 seconds
  2. 📝 **Enter Your Data** — Fill in 7 simple inputs about your habits
  3. 📊 **Get Prediction** — Instant AI prediction with detailed insights
- Each card: icon, step number badge, title, description
- Animated line/connector between cards (desktop only)

#### Features Section
- Title: "Everything You Need to Understand Your Performance"
- 6 feature cards in 3×2 grid (2×3 on mobile):
  1. 🤖 ML-Powered Predictions
  2. 📈 Score + Grade Prediction
  3. 📋 Full History Log
  4. 📊 Visual Analytics
  5. 📄 PDF Export
  6. 🌙 Dark Mode

#### Testimonials Section (static/dummy — looks professional)
- 3 cards with student names (fictional), star ratings, and quotes about the tool

#### CTA Banner
- Full-width dark banner: "Ready to predict your performance?"
- One big button: `Start Predicting Now →`

#### Footer
- Logo + tagline
- 3 columns: Product links, Resources, Contact
- Copyright: `© 2024 EduPredict AI. Built with ❤️ using Machine Learning`
- Social icons (GitHub, LinkedIn — link to yours)

---

### 4.2 🔐 Login Page (`/login`) — Public

**Layout:** Centered card, 2-column on desktop (left: illustration/brand panel, right: form)

**Left Panel (desktop only):**
- Dark gradient background (`primary-900`)
- App logo + name
- Tagline: "Know your performance before exams"
- 3 bullet points with checkmark icons highlighting features

**Right Panel (form):**
- "Welcome back 👋" heading
- "Sign in to your account" subheading
- Form fields:
  - **Email** — `type="email"`, placeholder: `you@example.com`
  - **Password** — `type="password"` with show/hide toggle eye icon
- "Forgot Password?" link (right-aligned, links to `/forgot-password`)
- `Sign In` button — full width, primary blue, loading spinner on submit
- Divider: `— or —`
- "Don't have an account? **Sign up**" link → `/register`

**Validation (React Hook Form + Zod):**
- Email: required, valid email format
- Password: required, min 6 characters
- Inline red error messages below each field on blur

**On Success:** Redirect to `/dashboard` + toast "Welcome back, {name}! 👋"
**On Error:** Toast error "Invalid email or password"

---

### 4.3 📋 Register Page (`/register`) — Public

**Layout:** Same 2-column layout as login

**Left Panel:** Same brand panel with tagline "Join thousands of students predicting smarter"

**Right Panel:**
- "Create your account 🚀" heading
- Multi-step form (Step 1 of 2 → Step 2 of 2) with animated progress bar

**Step 1 — Personal Info:**
- Full Name (text)
- Email (email)
- Password (password with strength indicator bar)
- Confirm Password
- `Continue →` button

**Password Strength Indicator:**
- 4-segment color bar: Red → Orange → Yellow → Green
- Label: Weak / Fair / Good / Strong

**Step 2 — Academic Info (optional, for profile):**
- Age (number, 15–30)
- Major (dropdown: Arts / Business / Humanities / STEM)
- Current Year (dropdown: 1st / 2nd / 3rd / 4th)
- `Create Account` button (shows spinner on submit)

**On Success:** Redirect to `/dashboard` + welcome toast + confetti animation (canvas-confetti library — lightweight)

---

### 4.4 📊 Dashboard (`/dashboard`) — Protected

**Layout:** Sidebar (desktop) + Top Navbar + Main Content

**What it shows:**
#### Top Welcome Bar
- "Good morning, {name} ☀️" (time-based greeting)
- Today's date + day

#### Stats Summary Row (4 cards)
| Card | Icon | Value | Description |
|---|---|---|---|
| Total Predictions | 📊 | `{count}` | Predictions made |
| Avg Predicted Score | 🎯 | `{avg}` | Across all predictions |
| Best Grade | 🏆 | `{grade}` | Highest grade predicted |
| Last Prediction | 🕐 | `{date}` | "2 days ago" |

#### Quick Predict CTA Card
- Prominent card with gradient bg
- "Ready to predict your performance?"
- `Make a Prediction →` button (links to `/predict`)

#### Recent Predictions (last 5)
- Table/card list: Date | Score | Grade | Performance Level | Action (View/Delete)
- Empty state illustration if no predictions yet ("No predictions yet. Make your first one! →")

#### Trend Chart (if 3+ predictions)
- Line chart showing score trend over time (Recharts `LineChart`)
- X-axis: dates, Y-axis: score (0–100)

---

### 4.5 🔮 Predict Page (`/predict`) — Protected

**This is the most important page.**

**Layout:** 2-column on desktop — Form (left) | Live Preview (right, sticky)

#### Form Section (left)
Title: "Enter Student Details" with subtitle "Fill in the details below to get an instant prediction"

7 Input fields with labels + helper text:

| # | Field | Type | Range | Helper Text |
|---|---|---|---|---|
| 1 | Study Hours Per Day | Number slider + input | 0–24 | "Average daily study time outside class" |
| 2 | Sleep Hours Per Day | Number slider + input | 0–24 | "Average nightly sleep hours" |
| 3 | Attendance Rate (%) | Number slider + input | 0–100 | "Percentage of classes attended" |
| 4 | Stress Level | Emoji slider (1–10) | 1–10 | "1 = Very relaxed, 10 = Extremely stressed" |
| 5 | Parent Education | Dropdown | 4 options | "Highest qualification of parent/guardian" |
| 6 | Extracurricular Activities | Toggle switch | Yes/No | "Sports, clubs, societies, etc." |
| 7 | Age | Number input | 15–30 | — |

**Slider Design:** Custom styled range input with blue thumb + value bubble above thumb

**Stress Level Emoji Slider:** Shows emoji based on value (😊 1–3, 😐 4–6, 😰 7–10)

**Parent Education Dropdown options:**
- 🎓 High School
- 🎓 Bachelor's Degree
- 🎓 Master's Degree
- 🎓 PhD

**Predict Button:**
- Full width, `Predict Performance →`
- Shows loading state: spinner + "Analyzing..." text
- Disabled until all fields valid

#### Live Preview Panel (right, sticky)
Updates in real time as user types (debounced 300ms, calls API):

**Score Gauge:**
- Circular/arc gauge (SVG-based) showing score 0–100
- Color changes: Red (<40) → Orange (40–50) → Amber (50–65) → Blue (65–80) → Green (>80)
- Large number in center with decimal (e.g., `72.5`)
- Label below: "Predicted Score"

**Grade Badge:**
- Large pill badge: `Grade B` with grade-specific color
- Confidence text: "79.8% confidence"

**Performance Level Banner:**
- Color-coded banner: "🟢 Good Performance" / "🔴 At Risk" etc.

**Grade Probability Bar Chart (Recharts):**
- Horizontal bars for A / B / C / D / F
- Each bar colored in grade color
- Percentage label on right end

**Advice Card:**
- Lightbulb icon
- 1–2 sentence advice from API

**Action Buttons (after prediction):**
- `💾 Save Prediction` — saves to history
- `📄 Export as PDF` — downloads PDF report
- `🔄 Reset` — clears form

#### PDF Report Content (when exported):
```
[Header: App logo + "Student Performance Report"]
[Generated: 21 Nov 2024, 11:30 AM]
[Student: {name from profile}]

PREDICTION RESULTS
  Predicted Score:        72.5 / 100
  Predicted Grade:        B
  Performance Level:      Good

INPUT DATA
  Study Hours/Day:        6.0 hrs
  Sleep Hours/Day:        7.5 hrs
  Attendance Rate:        85%
  Stress Level:           4/10
  Parent Education:       Master's
  Extracurriculars:       Yes
  Age:                    20

GRADE PROBABILITY
  A: ████░░ 10%
  B: ████████ 80%
  C: ██░░ 10%

ADVICE
  You're doing well! Try to increase study hours slightly.

[Footer: Powered by EduPredict AI]
```

---

### 4.6 📋 History Page (`/history`) — Protected

**Purpose:** View all past predictions in a table.

**Features:**
- **TanStack Table** with:
  - Columns: `#` | `Date & Time` | `Score` | `Grade` | `Performance` | `Study Hrs` | `Stress` | `Actions`
  - Sortable columns (click header to sort)
  - **Search bar** — filter by date range or grade
  - **Grade filter dropdown** — show All / A / B / C / D / F
  - **Pagination** — 10 rows per page, Next/Prev buttons
- **Row Actions:** View Details (modal) | Delete
- **Bulk Delete** — checkbox select + Delete Selected button
- **Export CSV** — button top-right downloads all history as CSV

**Empty State:** Illustrated empty state with "No predictions yet. Go make your first prediction!" + button

**Detail Modal (on View):**
- Full prediction detail popup
- Shows all inputs + result + advice
- Close button

---

### 4.7 📈 Analytics Page (`/analytics`) — Protected

**Purpose:** Visualize performance trends. Most impressive page for interview.

**Charts (Recharts):**

1. **Score Trend Over Time** — `LineChart`
   - X: date, Y: predicted score (0–100)
   - Reference lines at 40 (At Risk), 65 (Good), 80 (Excellent)
   - Animated on load

2. **Grade Distribution** — `PieChart`
   - Slice per grade (A/B/C/D/F), grade colors
   - Custom tooltip on hover

3. **Study Hours vs Score** — `ScatterChart`
   - Each dot = one prediction
   - X: Study hours, Y: Score
   - Shows positive correlation visually

4. **Stress Level vs Score** — `BarChart`
   - X: Stress level bins (1–3, 4–6, 7–10)
   - Y: Avg predicted score
   - Shows negative correlation

5. **My Best vs Worst** — `RadarChart`
   - Best prediction vs worst prediction plotted on radar
   - Axes: Study, Sleep, Attendance, Stress (inverted), Parent Edu, Extra

**Summary Insight Cards (above charts):**
- "📈 Your scores are improving over time"
- "⚠️ High stress correlates with lower scores in your data"
- "🏆 Best prediction: 91.2 (Grade A)"
- "📉 Worst prediction: 48.3 (Grade D)"

---

### 4.8 👤 Profile Page (`/profile`) — Protected

**Sections:**

#### Profile Header
- Avatar (initials-based colored circle, e.g., "JS" for John Smith)
- Name + Email
- Joined date: "Member since Nov 2024"
- `Edit Profile` button

#### Edit Profile Form
- Full Name
- Email (read-only after verification or editable)
- Age
- Major (dropdown)
- Current Year of Study

#### Change Password Section
- Current Password
- New Password (with strength bar)
- Confirm New Password
- `Update Password` button

#### Danger Zone
- `Delete Account` — red outlined button, opens confirmation modal
- Modal: "Are you sure? This will permanently delete all your predictions and data."

---

### 4.9 🔒 Protected Routes Logic

```
Public routes (accessible without login):
  /              → Landing
  /login         → Login
  /register      → Register

Protected routes (redirect to /login if not authenticated):
  /dashboard
  /predict
  /history
  /analytics
  /profile

If logged-in user visits /login or /register → redirect to /dashboard
```

**ProtectedRoute component logic:**
```jsx
// If token exists + valid → render children
// If token missing/expired → redirect to /login
// Show loading spinner while checking auth state
```

---

## 5. Navigation — Sidebar + Navbar

### Top Navbar (all protected pages)
- Left: Hamburger (mobile) + App Logo + "EduPredict AI"
- Right: Dark mode toggle 🌙 | Notification bell 🔔 | User avatar dropdown
  - Dropdown items: Profile, Settings, Logout

### Sidebar (desktop — 240px wide, collapsible to 64px icon-only)

```
[Logo + App Name]
─────────────────
📊  Dashboard
🔮  Predict
📋  History
📈  Analytics
─────────────────
👤  Profile
🌙  Toggle Dark Mode
🚪  Logout
─────────────────
[Collapse button ◀]
```

Active state: `primary-500` left border + light blue background on active link

### Mobile Bottom Navigation Bar
- 5 icons: Dashboard | Predict | History | Analytics | Profile
- Active icon: filled + primary color + label visible

---

## 6. Authentication Flow (Frontend)

```
Register → POST /auth/register → save JWT token → redirect /dashboard
Login    → POST /auth/login    → save JWT token → redirect /dashboard
Logout   → clear token + Zustand state → redirect /login

JWT Storage: localStorage (simple) or httpOnly cookie (production)

Axios Interceptor:
  - On every request: attach Authorization: Bearer {token} header
  - On 401 response: clear auth state → redirect to /login → show "Session expired" toast
```

---

## 7. API Integration Points

Backend base URL: `http://localhost:8000`

| Frontend Action | API Call |
|---|---|
| Login | `POST /auth/login` |
| Register | `POST /auth/register` |
| Make prediction | `POST /predict` |
| Save prediction | `POST /predictions/save` |
| Get history | `GET /predictions/history` |
| Delete prediction | `DELETE /predictions/{id}` |
| Get profile | `GET /users/me` |
| Update profile | `PUT /users/me` |
| Change password | `PUT /users/password` |
| Get model info | `GET /info` |

> [!NOTE]
> The backend currently has `/predict` and `/info`. Auth + user + history endpoints need to be added to FastAPI (Phase 4b). Frontend developer should mock these with dummy data first, then integrate.

---

## 8. UI States to Handle

Every async action must handle **4 states:**

| State | UI |
|---|---|
| **Loading** | Spinner / skeleton loader |
| **Success** | Toast + data displayed |
| **Error** | Toast error + retry button |
| **Empty** | Illustrated empty state with CTA |

**Skeleton Loaders:** Cards show gray animated shimmer while data loads (not a spinner — skeletons look more professional)

---

## 9. Animations (Framer Motion)

| Element | Animation |
|---|---|
| Page transitions | Fade in + slight slide up (0.3s) |
| Cards on load | Stagger fade-in (each card 100ms after previous) |
| Score gauge | Count up from 0 to result (1.2s, ease-out) |
| Grade badge | Pop scale + fade in after score reveals |
| Sidebar collapse | Smooth width transition |
| Modal open/close | Scale + fade |
| Stats counter (landing) | Count up on scroll into view |
| Chart bars | Animated draw-in |

---

## 10. Responsive Behavior

| Element | Mobile (<768px) | Desktop (>1024px) |
|---|---|---|
| Navbar | Hamburger menu | Full top nav |
| Sidebar | Hidden, bottom nav bar shown | Fixed sidebar (240px) |
| Predict page | Form stacked, preview below | 2-column side by side |
| Dashboard stats | 2×2 grid | 4×1 row |
| History table | Horizontal scroll | Full width |
| Analytics charts | 1 column, full width | 2×3 grid |
| Landing hero | Single column | 2 columns |

---

## 11. Error Pages

### 404 Not Found Page
- Illustration (use undraw.co SVG — student looking confused)
- "Oops! Page Not Found"
- `← Go Back Home` button

### 500 Server Error State (inline)
- When API call fails
- "Something went wrong. Please try again."
- `Retry` button

---

## 12. Accessibility (a11y)

- All inputs have `htmlFor` + `id` labels
- Buttons have `aria-label`
- Color contrast ratio ≥ 4.5:1 (WCAG AA)
- Keyboard navigable (Tab through all interactive elements)
- Focus rings visible (don't use `outline: none` without replacement)
- Form errors announced via `aria-live`

---

## 13. Performance

- Code splitting per route (React lazy + Suspense)
- Images: WebP format, lazy loaded
- Charts only render when in viewport (Intersection Observer)
- Axios calls debounced on live preview (300ms)
- Production build: `vite build` → ~150KB gzipped

---

## 14. Summary — All Pages at a Glance

| Route | Auth? | Purpose |
|---|---|---|
| `/` | Public | Landing / marketing page |
| `/login` | Public | Sign in |
| `/register` | Public | Sign up (2-step) |
| `/dashboard` | ✅ Protected | Overview + stats + recent |
| `/predict` | ✅ Protected | Make a prediction |
| `/history` | ✅ Protected | All past predictions table |
| `/analytics` | ✅ Protected | 5 charts + insights |
| `/profile` | ✅ Protected | Edit profile + password |
| `*` | Public | 404 Not Found |

---

## 15. Interview Talking Points (What to Highlight)

> These are the features that will impress interviewers most:

1. **JWT Auth with Axios interceptors** — industry standard pattern
2. **Multi-step registration form** — shows UX thinking
3. **Live prediction preview** — real-time API calls with debounce
4. **PDF export** — practical feature, shows initiative
5. **5 different chart types** — data visualization skills
6. **Zustand state management** — modern, not outdated Redux
7. **TanStack Table** — sortable, filterable, paginated — enterprise-grade
8. **Dark mode** — shows attention to detail
9. **Responsive with mobile bottom nav** — mobile-first thinking
10. **Framer Motion animations** — polished, production feel
11. **Skeleton loaders** — not just spinners, real UX polish
12. **Full CRUD on predictions** — save, view, delete
13. **Zod schema validation** — type-safe forms

---

*Document version: 1.0 | Generated: Nov 2024 | Project: Student Performance Prediction System*
