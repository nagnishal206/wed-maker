# AI Full-Stack Builder MVP - Design Guidelines

## Design Approach

**Selected Approach:** Design System + Reference Hybrid
- **Primary Inspiration:** Linear (developer tools), GitHub (code-centric UI), VS Code (editor integration), Vercel (deployment platforms)
- **Core Philosophy:** Clean, professional developer tool aesthetic prioritizing clarity, efficiency, and information hierarchy over decorative elements

## Typography System

**Font Families:**
- **Primary (Interface):** Inter or System UI stack via Google Fonts
- **Monospace (Code):** JetBrains Mono or Fira Code for all code displays, editor content, and technical outputs

**Type Scale:**
- Hero/H1: 3xl-4xl, font-bold (landing page title)
- H2 (Section headers): 2xl, font-semibold 
- H3 (Card titles, step headers): lg-xl, font-semibold
- Body text: base, font-normal
- Small/Meta text: sm, font-normal
- Code/Technical: sm (monospace), font-medium

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, and 16
- Component padding: p-4 to p-8
- Section spacing: space-y-6 to space-y-12
- Card gaps: gap-4 to gap-6
- Margin between major sections: mt-8 to mt-16

**Grid Structure:**
- Landing page: Single column max-w-4xl centered
- Dashboard/Workspace: Sidebar navigation (w-64) + Main content area (flex-1)
- Progress panel: Vertical step list with clear visual connection lines
- Code editor area: Full-width with tabs above

## Component Library

### Landing Page Components

**Hero Section:**
- Large hero image showing abstract code visualization or developer workspace aesthetic
- Centered layout with max-w-4xl
- H1 title: "AI Full-Stack Builder"
- Subtitle explaining core functionality
- Primary CTA: Large "Get Started" button (px-8 py-4)

**Prompt Input Section:**
- Card-based container with subtle elevation
- Large textarea (min-h-32) with placeholder text showing example prompts
- Character counter in bottom-right (text-sm)
- Primary "Generate App" button (w-full on mobile, w-auto on desktop)
- Helper text below showing accepted prompt formats
- Example prompts in expandable accordion below input

**Features Grid:**
- 3-column grid (grid-cols-1 md:grid-cols-3)
- Each feature card includes:
  - Icon at top (from Heroicons - use outline style)
  - Feature title (text-lg font-semibold)
  - 2-3 line description
  - Subtle border with rounded-xl corners

**How It Works Section:**
- Numbered step cards (1-7 matching generation process)
- Vertical timeline on mobile, horizontal on desktop
- Each step shows: number badge, title, brief description
- Visual connector lines between steps

### Workspace/Dashboard Components

**Sidebar Navigation:**
- Fixed left sidebar (w-64)
- Logo/brand at top
- Navigation items with icons (Heroicons)
- Active state with subtle indicator
- Bottom section for user profile/logout

**Progress Panel:**
- Sticky card showing all 7 generation steps
- Each step displays:
  - Step number in circle
  - Step title
  - Status indicator (pending: outline, active: animated pulse, complete: checkmark)
- Vertical line connecting steps
- Current step highlighted with expanded description

**Code Editor Integration:**
- Tab navigation above editor (Backend | Frontend)
- Monaco Editor container with min-h-96
- Action buttons in top-right: Edit, Save, Preview App
- File tree sidebar (collapsible) showing generated structure
- Split-pane layout option for comparing backend/frontend

**Generation Output Cards:**
- Backend Ready card with:
  - Checkmark icon (large, prominent)
  - "Backend Ready" heading
  - API endpoints list (collapsible)
  - "View Backend Code" button
- Frontend Ready card with similar structure
- Authentication Setup card showing configured methods
- Routing Panel showing route list with edit capabilities

**Authentication Form:**
- Centered modal or side panel
- Form fields for email/password with clear labels
- "Test Login" button
- Validation messages appear inline below fields
- Social auth buttons if Firebase used (Google, GitHub icons)

**Deployment Section:**
- Large "Deploy App" primary button
- Progress bar below when deploying
- Success state: card with deployment URL and "Visit App" link
- Configuration summary (Vercel free tier, build status)

### UI Patterns

**Buttons:**
- Primary: Prominent, rounded-lg, px-6 py-3, font-semibold
- Secondary: Outline style, same sizing
- Icon buttons: Square p-2, rounded-md
- All buttons implement clear hover/active states

**Cards:**
- Rounded-xl corners
- Subtle shadow or border
- Padding p-6 to p-8
- Consistent spacing between card elements (space-y-4)

**Form Inputs:**
- Rounded-md borders
- Clear focus states with ring
- Labels above inputs (text-sm font-medium)
- Helper text below (text-sm)
- Error states with icon and message

**Loading States:**
- Skeleton loaders for code generation phases
- Spinner with "Generating..." text for active processes
- Progress bars for deployment (0-100% with percentage display)
- Pulse animation for active step in progress panel

**Modals:**
- Centered overlay with backdrop blur
- max-w-2xl for content modals
- Close button in top-right
- Actions (Cancel/Confirm) in footer

## Images Section

**Hero Image:**
- Large hero image required showing abstract developer workspace, code visualization, or futuristic AI-generated interface concept
- Placement: Full-width background behind hero text with overlay for text readability
- Style: Modern, tech-forward aesthetic matching VS Code/Linear visual language

**Feature Section Images:**
- Thumbnail screenshots showing Monaco Editor, generated code output, deployment success screen
- Placement: Within feature cards as visual examples
- Size: 16:9 aspect ratio, rounded corners matching card style

**Empty States:**
- Illustration for "No projects yet" state in dashboard
- Style: Minimal line art matching overall aesthetic

## Responsive Behavior

**Breakpoints:**
- Mobile (base): Single column, stacked layout
- Tablet (md): 2-column grids where applicable
- Desktop (lg): Full 3-column grids, sidebar navigation appears

**Mobile Considerations:**
- Sidebar becomes bottom navigation bar or hamburger menu
- Code editor full-width with tabs above
- Progress panel becomes horizontal stepper or collapsible
- Forms remain single column with full-width inputs

## Accessibility

- All interactive elements keyboard navigable
- Clear focus indicators (ring-2)
- ARIA labels on icon-only buttons
- Status messages announced for screen readers
- High contrast maintained throughout (no low-contrast text)
- Form validation messages programmatically associated with inputs

## Animation Guidelines

**Minimal Animation Philosophy:**
- Progress step transitions: Smooth checkmark appearance (0.3s ease)
- Loading spinners for active generation
- Page transitions: Simple fade (0.2s)
- No parallax, no scroll-triggered animations
- Button hover: Subtle scale or opacity change only

## Key Design Principles

1. **Information Clarity:** Every element serves a clear purpose in the generation workflow
2. **Developer-First Aesthetic:** Professional tool appearance, not consumer app
3. **Progressive Disclosure:** Show relevant information at each step, hide complexity
4. **Consistent Patterns:** Reuse card layouts, button styles, and spacing throughout
5. **Code-Centric Design:** Monaco Editor is the hero of the workspace view