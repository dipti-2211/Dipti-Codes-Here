# Portfolio maintenance guide

Use this file to turn a request about something visible on the website into a small edit. Start with the row that matches the request. The section below it gives the data, component, CSS selector, animation controls, and checks that matter. Paths are relative to the repository root. The map follows the application mounted by `src/main.jsx`.

## Deployment

Use a static host with the repository root as the build directory and `dist/` as its publish directory. The site uses absolute asset paths and expects to be served at the domain root. The verified build used Node 20.19.3.

```sh
npm ci
npm run typecheck
npm run build
```

For a local release preview, run `npm run preview` after the build. Publish the **contents of `dist/`** with their directories intact. The homepage uses hash navigation. Serve the two case-study HTML files directly. The deployed site needs no Node process or private environment variables. The contact form posts to its configured Formspree endpoint.

### Release audit · 11 December 2026

| Measure | Before cleanup | Audited build |
| --- | ---: | ---: |
| Production output, uncompressed | 25.47 MB | 14.49 MB |
| Files in the publish directory | 107 | 65 |
| Packages in the lockfile, including optional platform packages | 242 | 161 |

These are disk sizes in decimal MB. Browsers load the homepage, fonts, gallery media and lazy 3D modules at different times. The interactive Spline keyboard accounts for the largest generated chunks.

A clean lockfile install, type check, and production build passed. The clean build matched the workspace build byte for byte. Chrome checks at desktop and phone widths covered the hero, featured deck, timeline audio, all eight gallery videos, the 3D and fallback skills keyboards, both case studies, workflow JSON and résumé PDF. The contact form retained the message on a simulated service error and reset it on a simulated success. Live delivery to the recipient and external project availability were outside those checks.

At audit time, `npm audit --omit=dev` reported zero known production dependency vulnerabilities. The full audit reported 11 development-tool findings (7 high, 3 moderate, 1 low), including Vite and its build dependencies. Toolchain remediation remains open. Run both audits again when updating the lockfile.

For a Git-based deployment, include the new source, media, public files and lockfile in the deployment commit. The host builds from the committed tree. For a direct static upload, use the built files in `dist/`.

## Find the change

| I want to change… | Start here | Detail |
| --- | --- | --- |
| A project's name, summary, description, cover, category, repository, demo, or case-study destination | [src/constants/index.js](src/constants/index.js), `projects` | [Project records and recipes](#project-records-and-recipes) |
| Which projects appear, their order, card size, spacing, or the clips they play | [Works.jsx](src/components/Works.jsx), `chapters` and `WorkPanel` | [Projects gallery](#projects-gallery) |
| The space above Vision, between project chapters, or between two phone cards | [work-gallery.css](src/components/work-gallery.css), chapter sibling selectors and the mobile flex gap | [Gallery spacing](#gallery-spacing) |
| The row of project thumbnails under the hero, its default selection, tilt, or hover text | [FeaturedBuild.jsx](src/components/hero/FeaturedBuild.jsx), `builds` | [Featured build](#featured-build) |
| The signature, name, top-right tagline, first paragraph, or page title | [Navbar.jsx](src/components/Navbar.jsx), [PortraitHero.jsx](src/components/PortraitHero.jsx), [index.html](index.html) | [Page structure](#page-structure) |
| The opening animation or the time before the photo appears | [landingEntrance.js](src/components/hero/landingEntrance.js), `playLandingEntrance` | [Landing entrance](#landing-entrance) |
| The portrait zoom, framing, scroll distance, name split, or About reveal | [threshold.css](src/components/threshold.css), [usePhotographicStory.js](src/components/hero/usePhotographicStory.js), `paint` | [Portrait zoom and About](#portrait-zoom-and-about) |
| The colored brush under the pointer, its size, or its fade | [portraitInk.js](src/components/hero/portraitInk.js), `attachPortraitInk` | [Portrait ink](#portrait-ink) |
| The biography or résumé | [About.jsx](src/components/About.jsx), [src/constants/index.js](src/constants/index.js), `resumeUrl` | [Portrait zoom and About](#portrait-zoom-and-about) |
| An award, the scrolling timeline, rolling year, glow, dial, or rotary tick | [Achievement.jsx](src/components/Achievement.jsx), [achievement.css](src/components/achievement.css) | [Achievements](#achievements) |
| A skill, physical shortcut, falling keycap, 3D model, or flat fallback | [skills.js](src/constants/skills.js), [SkillKeyboard.jsx](src/components/SkillKeyboard.jsx), [SkillKeypad.jsx](src/components/SkillKeypad.jsx) | [Skills keyboard](#skills-keyboard) |
| The contact stamp, social profiles, form fields, recipient, feedback, or reveal | [Contact.jsx](src/components/Contact.jsx), [contact.css](src/components/contact.css) | [Contact letter](#contact-letter) |
| Fonts, colors, mobile layout, reduced motion, assets, or sounds | [index.css](src/index.css), [portrait.css](src/portrait.css), [editorial.css](src/editorial.css), then the section stylesheet | [Styles and assets](#styles-and-assets) |
| Page order, a new section, an anchor, or removal of a whole feature | [main.jsx](src/main.jsx), `App` | [Add or remove a section](#add-or-remove-a-section) |
| Hosting, build commands, release checks, or the media capture tools | [Deployment](#deployment) and [Development tools](#development-tools) | [Verification](#verification) |

## Page structure

[index.html](index.html) supplies the title, description, viewport, theme color, favicon, planet license link, font and portrait preloads, and the React root. Its module script loads [src/main.jsx](src/main.jsx). Vite builds this entry. React renders a single scrolling document. The two HTML case studies are separate documents with their own heads and styles.

| Document order | Mount or fragment | Behavior to preserve |
| --- | --- | --- |
| App shell | `AudioProvider` → wrapper | Skip-to-content button focuses `main#main-content[tabindex="-1"]`. The wrapper has an inline dark background. GSAP, CSS, Web Animations, video, and Spline each handle motion preferences separately. |
| Masthead | `Navbar` → `.folio-masthead .signature` | Fixed signature opens `#hero` in a new tab. The header ignores pointer input except on its link. Difference blending keeps it visible across backgrounds. The hero drives its opacity and lift. |
| Opening and About | `PortraitHero#hero` contains the separate `#about` anchor, sticky stage, portrait, opening copy, featured deck, and `About` | About is the destination of the portrait scroll. Its heading is `#overview-heading`. Both live within one continuous stage. |
| Timeline | `Achievement` → `#achievements` | Scroll highlights each milestone and plays the rotary tick at 40% by default. |
| Project gallery | `Works` → `#projects` | Independent selection and layout of panels. Its mount effect scrolls to the section whenever the initial hash is `#projects`. |
| Skills | `SkillKeyboard` → `#skills` | The anchor and accessible skills list mount immediately. Opening `/#skills` scrolls to the keyboard after React mounts, which also starts loading the scene. |
| Contact | Wrapper `div#contact` in `App` → lazy `Contact` | The ID exists while Suspense reserves a 100vh placeholder. The module is requested when rendered. Fresh navigation to `#contact`, `#skills` or `#about` is corrected on the next animation frame by `App`. |

To rename Dipti across the site, check the visible signature and its accessible name, hero heading and section/image labels, About text, contact stamp and feedback, the main HTML head, and both case-study heads. Edit the two-line top-right tagline in the hero’s `.opening-role` element. To change the city, update the contact stamp and any description mentioning the location. To replace the résumé destination, edit the single `resumeUrl` export used by About and Contact. It currently opens Google Drive. To serve the checked-in PDF, point that export at `/Dipti_Resumes.pdf` and replace [the public copy](public/Dipti_Resumes.pdf).

## Project records and recipes

The six records in [src/constants/index.js](src/constants/index.js) supply content to two views. The hero deck maps the whole array, moving Auron to the front. The gallery looks up each explicit panel's `project` by exact `slug`. One record can have several panels. A missing lookup fails during render. Keep slugs unique and keep at least one project while the current deck is mounted.

| Record field | What reads it |
| --- | --- |
| `slug` | Stable identity for lookup, featured keys and order, gallery `data-project` styling and selected caption animations. A slug rename needs a reference sweep. |
| `name`, `category` | Name on hero buttons, selected heading, gallery captions, and accessible labels. Category is the small gallery caption. |
| `featuredSummary`, `description` | Short sentence in the hero's live region. The longer description appears below gallery panels whose primary action is exactly `"Case study"`. |
| `image` | Public URL of the hero thumbnail. Also the poster when a panel uses `poster: true`, and the image for a still-only panel. |
| `case_study_link`, `source_code_link` | The featured heading and gallery Case study link use `case_study_link || source_code_link`. Supply a reachable destination. |
| `live_demo_link` | Gallery actions other than the exact string `"Case study"` use this field, including `"Watch demo"` and `"Website"`. Add such an action only when the URL exists. |
| `images`, `features`, `tags` | Optional project notes and alternate artwork. The current gallery and featured deck read the display fields above. |

### Add a project

The following example adds one still-image project to both views. Replace the sample name, paths, copy, and destination with the project's own. A static panel is enough to publish the project before a film is available.

1. Put the cover in `public/assets/projects/`. For the example, supply `atlas.jpg`. Add a case-study document at the example destination or substitute a real repository URL in `source_code_link`.
2. Append this object to `projects`. This alone creates a selectable thumbnail in Featured build.

   ```js
   {
     slug: "atlas",
     name: "Atlas",
     category: "Mapping application",
     featuredSummary: "Compare walking routes on one map.",
     description: "Atlas compares walking routes by distance and elevation.",
     image: "/assets/projects/atlas.jpg",
     case_study_link: "/case-studies/atlas.html",
     tags: [],
   }
   ```

3. Append a chapter to `chapters` in [Works.jsx](src/components/Works.jsx). Each chapter's `name` produces a CSS class. Each panel's `project` resolves a data record. Within a chapter, `project + action` must uniquely identify each panel with the current React key.

   ```js
   {
     name: "atlas",
     panels: [{ project: "atlas", action: "Case study" }],
   }
   ```

4. Give the chapter a desktop grid span in [work-gallery.css](src/components/work-gallery.css). The grid has 24 tracks. A new class without placement gets a narrow auto-placed cell. This example aligns a single wide panel to the right. The existing mobile flex layout stacks it.

   ```css
   @media (min-width: 701px) {
     .chapter-atlas > .work-slot { grid-column: 11 / 25; }
   }
   ```

5. For a preview, add `public/assets/work-films/atlas-demo.webm` and set `film: "atlas-demo"` on the panel. Supply `atlas-demo.jpg` in that same folder, or add `poster: true` to reuse the record's cover. For a second outbound link, set `extra: "Website"` and fill in `live_demo_link`. The Preview button controls playback inside the page. The image and action links open the chosen destination.
6. Check the first-screen deck at phone width after the count increases. Open the new project from both views, scroll past and back, and check the desktop grid and mobile stack. For a film, test Preview, autoplay with normal motion, and manual playback with reduced motion.

### Remove, hide, reorder, or replace a project

- **Gallery only.** Remove its panel objects from `chapters`. Delete an empty chapter and its dedicated spacing rules. A one-panel chapter can match both `:first-child` and `:last-child`. Give the survivor an explicit span. Example: removing Command Centre leaves Echo as the first and last child of `.chapter-echo`, whose last-child rule currently places the small right panel.
- **Hero only.** Filter the desired subset when constructing `builds` in [FeaturedBuild.jsx](src/components/hero/FeaturedBuild.jsx). The dots, buttons, keyboard wrapping, and grid count derive from that array. Keep a valid selected item or add an empty-state branch to both the deck and its hero consumers.
- **Everywhere.** Remove panels referencing the slug, then the record. Check the Auron-first filter, `data-project` selectors, targeted caption animation, chapter adjacency rules, and case-study cross-links. Search both slug and media basename before deleting a shared film or cover. A static case-study page may still have incoming links or use that same media.
- **Order.** Reorder `chapters` or their nested `panels` for the gallery. Reorder `projects` for the deck's non-Auron order. Edit the `builds` filter to choose another default. For a slug rename, search the old slug in `src` and `public/case-studies`. File basenames can stay as they are while their URLs still resolve.
- **Copy, images, and destinations.** A title, summary, or link edit usually needs only the data record. A cover edit changes the deck and cover-based posters. To replace the screenshot on a film with its own poster, replace the matching JPG or set `poster: true`. Case-study HTML has independent copy, media URLs, and outbound links.

### Case studies

[Command Centre](public/case-studies/command-centre.html) has an inline stylesheet, explanatory text, route film with native controls, poster, return link, and live-site link. Its record explicitly sets the local case-study URL. [Automations](public/case-studies/automations.html) has its own layout, workflow screenshot, chat recording, caption, and links to the demo JSON and upstream workflow. Its current record supplies a GitHub source link and omits `case_study_link`. Consequently both Case study entry points for Automations open GitHub. To point them at the existing local page, add `case_study_link: "/case-studies/automations.html"` to that record.

The [demo workflow JSON](public/case-studies/job-role-calculator.json) is a downloadable n8n workflow. The chat trigger feeds an agent connected to an Ollama chat model, buffer memory, and Calculator, then a chat reply node. The video records this local Llama configuration. The upstream workflow linked by the page uses Groq and Gmail. The portfolio serves the JSON and video as static media. If the demonstration changes, update the screenshot, film, HTML caption/instructions, JSON, and portfolio summary as applicable.

For a new local case study, copy the structure of the closer of those two HTML files into `public/case-studies/`. Edit its head, heading, return link, body, poster, source and accessible video label, and outbound links. Use site-root URLs such as `/assets/projects/…` and `/#projects`. Set the project's `case_study_link`. Vite copies the page as an independent static file and its inline CSS determines its appearance.

## Projects gallery

[Works.jsx](src/components/Works.jsx) owns `chapters`, `linkFor`, `WorkPanel`, and the scroll effects. [work-gallery.css](src/components/work-gallery.css) owns grid geometry, switches, media, curtain and interactions. [editorial.css](src/editorial.css) sets gallery background and horizontal padding, heading and caption typography, and abstract text.

| Chapter | Panels in DOM order (project / film / primary action) | Desktop placement |
| --- | --- | --- |
| `waymate` | WayMate / `waymate-study` / Case study · WayMate / `waymate-demo` / Watch demo | Small left (1–8), large right (11–25) |
| `auron` | Auron / `auron` / Case study · Auron / `auron-robot` / Website | Large left (1–15), small right (18–25) |
| `echo` | Echo / `echo` / Case study + Website · Command Centre / `command-route` / Case study + Website | Large left (1–16), small right (18–25) |
| `vision` | Vision / `vision` / Case study + Website | One large panel right (11–25) |
| `automations` | Automations / `job-role-chat` / Case study, `poster: true` | One large panel left (1–15) |

The numbers are CSS grid lines. `panel.size: "small"` sets the motion amplitude and phone width. The chapter's structural selectors set the actual desktop span. Most media is square with `object-fit: cover`. Echo uses 1100:730, Command has a still-image height override, and Automations uses 1280:820 with `contain` so the workflow stays readable. To change just one crop, scope the selector to its chapter or `.work-slot[data-project=…]`. At ≤700px the grid becomes a flex column with a 52px gap and small panels at 82% width. Auron and Echo align their small panels right. The spacing controls below apply to the gallery's chapter wrappers.

The large Auron case-study preview uses a 16:10 recording of the landing page. It starts on “What is Auron?”, scrolls through “How Auron Works” and “What Auron Can Do”, and holds on “Meet Auron.” with both buttons in view. Replace `public/assets/work-films/auron.webm` and its matching opening frame `auron.jpg` together. The large card fits the full viewport on desktop and mobile. The small Website card uses its own `auron-robot` film.

### Gallery spacing

The smaller gap above Vision belongs to `.chapter-echo + .chapter-vision`. Command Centre is the second panel inside Echo, so this selector also controls the transition from Command Centre to Vision on a phone. The gap below Vision has its own rule. [Gallery stylesheet](src/components/work-gallery.css)

| Adjacent chapters in page order | CSS selector | Top margin above 700px | Top margin at 700px and below |
| --- | --- | --- | --- |
| WayMate → Auron, or any pair without an override | `.work-chapter + .work-chapter` | `clamp(110px, 19vw, 340px)` | `96px` |
| Auron → Echo | `.chapter-auron + .chapter-echo` | `clamp(54px, 8vw, 136px)` | `52px` |
| Echo → Vision | `.chapter-echo + .chapter-vision` | `clamp(24px, 2.5vw, 48px)` | `24px` |
| Vision → Automations | `.chapter-vision + .chapter-automations` | `clamp(36px, 4vw, 72px)` | `34px` |

To adjust a single transition, edit its desktop declaration or its override inside `@media (max-width: 700px)`. The `+` selector matches immediate siblings, so inserting a chapter between Echo and Vision makes the generic margin apply unless the new pair has a rule. For space **within** a phone chapter, such as Echo and Command Centre, edit the mobile `.work-chapter` flex `gap` (52px). To check the result, inspect the later chapter wrapper's computed `margin-top` on either side of 700px. The animated panels can drift inside their slots as you scroll.

### Gallery effects

| Effect or state | Control and current behavior |
| --- | --- |
| Heading rise | The label above Projects reads **FROM CONCEPT TO CODE** in [Works.jsx](src/components/Works.jsx). Individual masked letters from `Array.from("Projects")`. GSAP starts at `top 97%`, moves from `yPercent: 110` over .92s, staggers .035s, once. Change the accessible label too if renaming it. |
| Panel drift | `travel()` in `Works`. A stationary slot triggers its inner panel from +travel to −travel between `top bottom` and `bottom top`, scrub .65. Desktop small uses min(26% of viewport width, 46% of height), large uses min(6.24%, 11%). At ≤700px both use min(75px, 8% of height). Measuring the stationary slot keeps the animation from moving its own trigger. |
| Black curtain | `.work-curtain` scales from .2 to 0 from its bottom edge. Trigger runs from `top 98%` to `center 68%`, scrub .45. |
| Caption arrival | Only slots with slug `vision` or `automations` reveal caption, abstract, and links from 22px and .65 opacity over .55s, stagger .09s. Update the selector to extend this effect. |
| Hover zoom, action pill, switch | Hover-capable pointers scale media to 1.018 over .55s. Hover/focus reveals the action pill from 5px below. The switch knob follows `aria-pressed` with an 11px translation. Its state comes from actual video playing/pause events. |
| Loading and playback | A section observer with 350px root margin attaches the video URL once near. A second observer on `.work-picture` trims 18% from the viewport bottom and waits 420ms before enabling autoplay. `running` requires enabled, visible, and a visible browser tab. Exiting pauses and disables. Films are muted, inline, looping, initially `preload="none"`. |
| Manual playback and failure | `toggleFilm` calls play inside the click and can set the URL immediately for gesture-gated browsers. Autoplay denial clears enabled. A media error replaces the video with the poster and hides Preview. An image-only panel omits the preview button. |
| Reduced motion | Skips GSAP heading, drift, curtain, and caption choreography and the timed autoplay. Preview stays operable. CSS removes transition durations, including those on hover treatments. |

## Featured build

[FeaturedBuild.jsx](src/components/hero/FeaturedBuild.jsx) and [featured-build.css](src/components/hero/featured-build.css) implement the deck. `selected` is an index into `builds`. Non-touch pointer entry, focus, or click selects a project. Arrow Left/Right wrap, Home/End focus the ends, and the focus handler updates selection. The card is a button. The large title next to it is the outbound link. The progress marks and screen-reader announcement follow the selected project.

- **Size and position.** `--deck-height` on `.story-stage` reserves the bottom of the opening viewport and constrains the copy above it. Desktop uses `clamp(118px, 16svh, 166px)`, ≤700px uses 125px with info over thumbnails, short wide screens use 94px. `--project-count` sets equal grid columns. Adjust labels, card inset, or mobile layout if a longer name wraps.
- **Tilt and pop.** The buttons stay in place. Only `.feature-art` moves inside a 600px perspective. Default artwork sits at Z −15px, Y +3px with −17° Y and −4° Z rotation. `[aria-pressed="true"]` raises it to Z +18px, Y −3px, straightens it, scales to 1.035, and changes border, brightness and shadow. Images remain grayscale. Edit the two transform rules and their transitions for a different effect.
- **Copy and handoff.** The heading and description use masked `.feature-reveal` elements. On selection GSAP moves them from 72% below and .25 opacity over .32s with .025s stagger. Reduced motion skips this tween and the artwork transitions. The parent story fades the whole deck with `--opening-opacity` and makes it inert at 20% scroll progress. If removing the deck, update the hero entrance and story selectors that expect it.

## Landing entrance

[PortraitHero.jsx](src/components/PortraitHero.jsx) supplies the elements. [landingEntrance.js](src/components/hero/landingEntrance.js) uses the Web Animations API. All animations share a document timeline start and overlap. The delays below are measured from that start, in milliseconds.

| Element | Delay / duration | Motion |
| --- | --- | --- |
| Inner name lines | 0 and 85 / 750 | Rise from 104% below with 2° rotation. During entry, `.is-entering .name-line` clips the letters with extra room for descenders. The outer spans also carry the independent scroll transforms. |
| Photographic print | 260 / 870 | Fades in and settles from scale 1.055 and a 2% downward offset. The studio light stays fixed. This is the small opening zoom. The much larger scroll zoom is controlled separately below. |
| Intro lines | 580 + 48 per line / 510 | Rise 10px and fade in. |
| Signature and role | 620 and 650 / 430 | Rise 5px. The role resolves to the current scroll-driven opening opacity. |
| Featured deck and its thumbnails | 710 / 520 for the deck, 740 + 35 per thumbnail / 500 for the art | Deck rises 10px. Each artwork fades and settles from (−12%, +12%) and −3° rotation. Its selection tilt belongs to the deck stylesheet. |

Change the calls to `animate` or `rise` for timing and displacement, and `ease` for the shared curve. Reduced motion, restored scroll past 2px, and initial fragments other than `#hero` skip entry. Scrolling past 2px or pressing the pointer during entry speeds up the remaining animations to 2.5×. Keyboard focus or a motion-preference change finishes immediately. Cleanup removes `is-entering` and cancels the animation effects. The returned promise gates the enhanced Three.js renderer.

## Portrait zoom and About

The starting print, final crop, and About copy share one coordinate system. Most framing changes need only [threshold.css](src/components/threshold.css). Edit [usePhotographicStory.js](src/components/hero/usePhotographicStory.js) for scroll timing or interpolation, and [photographicScene.js](src/components/hero/photographicScene.js) for WebGL rendering.

| Requested change | What to edit |
| --- | --- |
| Move or resize the opening photo | `.print-slot` defines starting left, top, width, and height. The hook measures it against `.story-stage`. `.studio-subject, .portrait-ink` start centered at 2.5% top and `calc(179% + 3px)` height. If changing that crop, match `sourcePhotoH`, initial `top`, and the 3px allowance in `paint`. |
| Zoom closer or farther, move the face at the end | Adjust unitless `--subject-height` (final height in viewport heights), `--subject-x` (horizontal center fraction), `--subject-y` (top fraction). Desktop defaults are 2.09 / .20 / .07, portrait aspect 1.51 / .24 / .12, ≤640px 1.48 / .25 / .11. For a phone-only change, edit that last rule. These variables also place the static About background. |
| Change the scroll distance | `.is-spatial` is 256svh high, with a sticky 100svh stage, giving about 156svh of travel. ScrollTrigger scrubs a 0–1 playhead from `top top` over `root.offsetHeight - stage.clientHeight`. Increasing the root height spreads the same phases over more scrolling. |
| Change speed within the zoom | In `paint`, `enter = phase(p, .025, .91)`. `phase` clamps and smooths the interval. `endScale` targets the final subject height with a floor of 1.15. Plane scale approaches 1.045 and camera zoom grows exponentially. The sheet extends for viewport coverage (1.065 overscan). Adjust phase endpoints for earlier/later arrival. |
| Change the pointer parallax or depth | Fine hover pointers feed normalized coordinates into a .2 smoothing mix. Offsets .0025/.0018 decay with entry and tracking stops at .91. The Three.js front plane lifts by `.022 * sin(π * enter)` relative to the aperture, then settles. |
| Move or resize the name, intro, or biography | `.opening-copy`, `--copy-top`, `.name-line`, and `.opening-role` set opening layout. Short and narrow media rules adjust these independently. `.story-layout`, `.overview-copy`, and `.overview-body` set final grid, text width, and mobile bottom alignment. |
| Change biography text or reveal order | [About.jsx](src/components/About.jsx) supplies the label, two masked heading spans, body paragraphs and résumé anchor. Keep at least one nonempty plain-text body paragraph with the existing measurement code. `maskParagraph` measures text using DOM Range and rebuilds each actual line as a mask. Inline markup inside those paragraphs would be flattened. |
| Change lighting or the bottom dissolve | `.photograph` uses `studio-light.webp`. Its pseudo-element fades the opening radial glow. `.story-layout::before` dims the reading area using `--reading-light` (linear gradient on phones). The CSS mask's `--solid-to` and shader uniform `solidTo` advance from 78% to 99%. Keep both renderers aligned. |

**The scroll timeline.** All numbers below are fractions of the story's scroll distance. Overlapping intervals are intentional.

| Progress | Visible effect and implementation |
| --- | --- |
| .025–.91 | The sheet centers in the stage as the subject approaches its own final center/top and magnifies. Both renderers consume the same measured frame. |
| .05–.43 | The outer name lines travel in opposite horizontal directions by up to 28% of viewport width. They fade over .12–.39. |
| .085–.21 | Intro, role, opening light, and deck fade. At .20 the deck becomes inert and CSS hides it. |
| During entry and .62–.92 | `navAway` lifts the masthead up to 6px and lowers opacity, then returns it. Focus within the masthead restores visibility. |
| .46–.78 | Reading-area shade grows behind About. After .62 the overview becomes visible. It becomes interactive at .84. |
| .65–.96 | Label fades through .755. Heading and measured body lines rise from 115%, with start times distributed from .65 to .81 and a .15 interval per line. Résumé fades over .84–.95. |
| ≥.98 | If the navigation anchor has focus, focus passes to the About heading without moving the viewport. |

**How rendering switches.** The DOM print is usable first. After entry and decode, `createPhotographicScene` tries WebGL2 then WebGL. A stencil aperture clips a textured foreground plane. The camera starts at distance 1.6 and advances according to zoom. A shader applies normalized crop, ink texture and bottom fade. `.has-webgl` switches visibility after the first enhanced frame. Missing WebGL, failed import/decode, or context loss uses the DOM sheet transformed from the same frame. Restoration redraws the scene. A ResizeObserver measures stage/slot, font readiness refreshes line breaks, and drawing is scheduled on demand. Cleanup kills the trigger, disposes textures/materials/geometry/renderer, removes handlers, and restores text and inline styles.

**Static layout.** Reduced motion, heights ≤579px, or width ≤700px combined with height ≤619px use the in-flow version. The opening takes one viewport, followed by About with its own CSS portrait background. The `#about` anchor sits at 100svh in flow and at the end of the sticky travel in spatial mode. If changing this threshold, review both the hook's media query and the compact CSS rules. Desktop portrait aspect, ≤700px, ≤640px, and short-height rules control framing independently.

**Replace the portrait.** Supply the silver cutout at `public/assets/hero/dipti-silver.webp` and a matching color cutout at `public/assets/hero/portrait-480.webp`. Match crop, alpha silhouette, and the current 1122:1402 aspect. If changing aspect, update the JS ratio, subject/ink CSS aspect, static background centering factor (.40014 = half the width/height ratio), and ink canvas proportions. If renaming files, update the preload in `index.html`, hero image, static About background, brush source and contact stamp. Test opening, halfway and final crop, and the static and WebGL-disabled versions.

## Portrait ink

[portraitInk.js](src/components/hero/portraitInk.js) draws on the 480×600 `.portrait-ink` canvas from [PortraitHero.jsx](src/components/PortraitHero.jsx). Moving or pressing the primary pointer reveals the colored photo inside the silver silhouette. `pick` uses local image bounds in the CSS version or a ray intersection with the aperture and front plane in the WebGL version. This keeps the brush attached to the portrait during zoom.

| Tuning point | Implementation |
| --- | --- |
| Brightness, edge softness, transparent areas | A 128px radial stamp uses gradient stops 0, .32, .72, 1. The color source is drawn at brightness 1.16. The alpha test rejects source pixels below 96 before a dab is placed. `source-in` composites the illuminated photo through the marks. |
| Brush size | `reveal` converts screen pixels to texture pixels with `height / hit.screenHeight`. Radius targets roughly 78 screen pixels and caps at 18% of canvas height. Tune the radius here for both renderers. |
| Trail duration and density | `lifetime = 420` ms. Interpolated marks are spaced at radius × .32, with the interpolated trail trimmed to 160 samples. The radius shrinks and opacity falls quadratically. The stationary tip stays lit. Reduced motion keeps the tip and skips the moving trail. |
| Interaction boundaries | Skips links, buttons, deck, About copy, and secondary pointers. Mouse leave lifts the tip. Touch can leave the tap visible until another action. Scroll, blur, pointer cancel, outside press, and preference changes clear it. `updateInk` requests the matching WebGL texture redraw. |

## Achievements

Edit `achievements` in [src/constants/index.js](src/constants/index.js). The ordered array currently runs from PARADOX (2026) through CUR Brains (2024). [Achievement.jsx](src/components/Achievement.jsx) generates the list, digit reels, active caption, rail, and reading position. [achievement.css](src/components/achievement.css) supplies layout and transitions. [achievementDial.js](src/components/achievementDial.js) draws the clock. [useMilestoneChime.js](src/components/useMilestoneChime.js) makes the sound.

**Add, remove, or move an entry.** Insert, delete, or reorder one record. The displayed order is the array order. Use a unique `title`, a four-character year **string** in `date`, a `distinction`, and `points` as an array (empty is supported). Add `link` and `linkLabel` together when linking recognition. For example, this entry has one point and omits the optional link.

```js
{
  title: "Research showcase",
  distinction: "Finalist · University showcase",
  date: "2026",
  points: ["Presented a document search prototype."],
}
```

Years are collected in first-occurrence order. `RollingYear` builds a reel for each digit column, creates a new stop only when that digit changes, and translates by `--step * -1em`. A new year needs only a well-formed record. The current module initializes `columns` from `years[0]`, and the component reads `achievements[active]`. To intentionally empty the section, guard both module initialization and rendering or remove its import and mount. A single entry has a minimum rail span of 1px.

| Effect | Where and how to change it |
| --- | --- |
| Sticky reader | Desktop has a full-height sticky clock next to a list with 48svh top/bottom margins. ≤767px uses a compact sticky header over the list, hides the clock canvas, and adds space below the last entry. A short-phone rule at ≤520px height further reduces header/year size. |
| Active entry and rail | `measure` finds the midpoint of the first child of each article (the date). `focalLine` is half the viewport height on desktop, or max(half height, header height + 56px) on small screens. ScrollTrigger maps the first-to-last date span to progress. The last passed mark sets `active`, `aria-current="step"`, the caption and year. `--read` fills the rail and `--travel` moves its dot. Keep the date first when altering markup. A ResizeObserver refreshes after list/header size changes. |
| Clock depth and spin | `createClockDial` prebuilds paths for 60 ticks, every fifth major. `draw(progress)` projects 13 layers of circles, ticks and hands with depth-dependent radius/alpha and rotation. Edit depth/radius and rotation multipliers here, placement/mask/opacity in `.achievement-clock canvas`. DPR is capped at 1.5 and drawing follows scroll/refresh. |
| Light and active text | `data-tone={active % 4}` crossfades four sticky radial-gradient layers over 1.15s on a dot field. A section-edge gradient fades the atmosphere. `--glow`, `--shade`, and nth-child rules own the palette. Changing the number of tones means updating layer markup, modulo, and selectors together. The active, hovered, or focused entry brightens, and the active date marker uses `--accent`. |
| Year roll, caption rise, arrow | `.year-window` clips a 1em digit. `.year-reel` transitions .58s. The keyed caption replays `chapter-arrive` from 90% below over .42s. Recognition link arrows move (+2px, −2px) on hover/focus. Reduced motion keeps year/rail tracking, draws a static desktop dial, and suppresses these transitions. |
| Rotary tick | Each visible milestone change plays the same short tick in either direction, including within one year. Gain defaults to 40% of the original recording and is capped there. Lower shared volume settings and mute still apply. [Rotary tick recording](src/assets/sounds/rotary-tick.wav) |
| Browser audio | Both sounds preload once per page and share an audio context across React component refreshes. A browser that restricts autoplay may require an ordinary page interaction before scroll cues are audible. A Skills key activation can play audio on the first interaction. Hiding the tab pauses playback. |
| Recognition click | `trackEvent("achievement_link_click", { achievement: item.title })` dispatches a window event named `portfolio:achievement_link_click` from [analytics.js](src/utils/analytics.js). The link itself opens the record's URL. |

## Skills keyboard

[SkillKeyboard.jsx](src/components/SkillKeyboard.jsx) renders **AREAS OF EXPERTISE** above the Skills heading and mounts the scene and the always-available **Browse skills** disclosure. The 3D asset is [skills-keyboard.spline](public/assets/skills-keyboard.spline). [skills.js](src/constants/skills.js) maps **scene object names** to the labels and descriptions people see. For example, `vue` displays Python, `tailwind` displays FastAPI, and `vim` displays n8n.

| Physical shortcuts in row order | Scene object IDs in matching order | Labels in matching order |
| --- | --- | --- |
| 1 2 3 4 5 6 | js, ts, html, css, react, vue | JavaScript, TypeScript, HTML, CSS, React, Python |
| Q W E R T Y | nextjs, tailwind, nodejs, express, postgres, mongodb | Next.js, FastAPI, Node.js, REST APIs, PostgreSQL, Supabase |
| A S D F G H | git, github, prettier, npm, firebase, wordpress | Git, GitHub, Kotlin, npm, Gemini, ChromaDB |
| Z X C V B N | linux, docker, nginx, aws, vim, vercel | C++, Docker, Pinecone, Google Cloud, n8n, Vercel |

**Three ways to access a skill.**

1. **3D scene.** `KeyboardScene` loads the existing Spline board and uses its camera to pick visible keycaps under the pointer. The cap sinks about 5 CSS pixels along the board’s vertical axis, bringing its skirt and shadow closer to the deck, then returns with a damped GSAP spring on release. Focus the 3D group and use the arrow keys to choose a skill, then Enter or Space to press it.
2. **Flat keypad.** The fallback overlays 24 real buttons on `/assets/personal/skill-keys.jpg`. The `skillKeys` tuples store the shortcut, scene ID, and face center in the 900×540 artwork. The button stays in place while its cropped cap travels 5 pixels, shrinks slightly, and loses bottom shadow. The selected skill remains in a polite output. [Keypad](src/components/SkillKeypad.jsx) · [Layout data](src/components/skillKeyLayout.js) · [Keypad styles](src/components/skill-keypad.css)
3. **Text list.** A native `details` / `summary` and definition list iterate over all `SKILLS` values. [portrait.css](src/portrait.css) makes it a bottom overlay with a scrollable list on desktop and an in-flow disclosure on mobile. [editorial.css](src/editorial.css) controls section padding and heading type.

**Loading and animation.** [LazyMount.jsx](src/components/ui/LazyMount.jsx) mounts 600px before the viewport on desktop and 150px on mobile (≤768px). Mobile unmounts again when far away. [SceneBoundary.jsx](src/components/ui/SceneBoundary.jsx) selects the flat keypad when the cached [WebGL probe](src/utils/webGL.js) fails or a child throws. Suspense also displays the keypad while loading. The loaded Spline app plays only in view in a visible tab, stops otherwise, and reveals the keyboard on first entry. Desktop position is (20, 0, 40), scale .33. Mobile centers at (0, 0, 0) and uses min(.24, containerWidth/3250), recalculated by ResizeObserver. The board scales up from .01 over 1.5s with elastic easing. Keycaps start at .9s + index × .07s, bouncing from Y 100 to 25 over .5s. Reduced motion sets final positions immediately. Mobile remounting can replay the entrance.

Both keyboards use the same held-key logic. Hovering plays the press once and holds the cap down until the pointer leaves, when the release sound plays. Clicking a hovered key shares the same press. Touch, physical shortcuts, and Enter or Space also use the press and release sounds. The touch press sound waits briefly for a stationary contact, so a swipe can cancel it. Reduced motion removes key travel, and the sound control uses the site’s shared mute setting. [Input and spring logic](src/components/bindSkillKeys.js)

**Common edits.**

- To change what an existing key says, edit only its `label` and `shortDescription` in `SKILLS`. Keep its object ID and `name` stable. This updates scene text, flat keypad output, and Browse skills. Changing a legend or icon baked into the visual also requires matching scene artwork and flat image.
- To add a text-list skill, add a unique `{ name, label, shortDescription }` entry. For a new **physical key**, author a matching named group with a `keycap` child in the Spline scene, export it to the public asset, and add its shortcut and center to `skillKeys`. Update the fallback artwork and coordinates together. Preserve the runtime object and variable names above when exporting.
- To remove a physical key, remove its fallback tuple, update scene bindings/artwork and flat artwork, then delete its data entry. A stale fallback tuple dereferences `SKILLS[name].label` and can break the whole fallback. To rebind a shortcut, update the tuple and the Spline event binding, then test both renderers.
- To resize the keyboard, change the scene scale/position in `KeyboardScene`, the viewport/container heights in `SkillKeyboard` and `portrait.css`, or the flat tray size in `skill-keypad.css`, according to which rendering needs the change.

## Contact letter

[Contact.jsx](src/components/Contact.jsx) owns the heading, postage, form, social links, validation and feedback. [contact.css](src/components/contact.css) owns the letter layout and animation. The wrapper anchor lives in [main.jsx](src/main.jsx).

| Request | Implementation and edit |
| --- | --- |
| Change the heading or postage | The heading has two overflow-hidden lines. The second uses italic `em`. The stamp reuses the silver hero cutout, with name and location as HTML. `.contact-stamp` uses an 8° rotation and CSS masks for perforations. The face crops the image at 160% height. The postmark is a rotated double-ring pseudo-element and three curved rules. Edit the markup or these selectors independently. |
| Add, remove or reorder social icons | Edit local `contacts` entries `{ label, href, Icon }` and import the icon from the matching react-icons family. The array order is the navigation order. Labels supply titles and accessible names. Email uses `mailto:`. Résumé reads shared `resumeUrl`. Each link has a 44px target. |
| Change form delivery | The form's `action` is the hosted Formspree endpoint. `handleSubmit` posts `FormData` to `element.action` with `Accept: application/json`. To change delivery, use the intended form's endpoint and configure its recipient with the form service. The social email address controls the mail icon. There is no local mail handler in the active page. |
| Change fields or limits | Controlled fields use `emptyForm`, `form`, and `handleChange` keyed by the input's `name`. Current required fields are name (100), email (type=email, 254) and message (5000). Submission trims entries and rejects blank trimmed name/message, focusing the first affected field. Add/remove the field in JSX, initial/reset state, validation, and receiving service as appropriate. Adjust grid columns and nth-child reveal delays if the field count changes. |
| Change send behavior or feedback | The button sits outside the form and associates via `form="contact-form"`. Preserve the paired ID when renaming. A ref prevents duplicate in-flight submits, fields become read-only, and the button disables. Success clears the form, updates the polite live region and plays a notification. Service errors use the returned messages when available. Network failure retains the draft and suggests email. `finally` releases both locks. |
| Change letter entrance | IntersectionObserver marks the intro and form `data-revealed` once at threshold .12. Without an observer, content starts visible. Under normal motion the title lines rise from 110% over .78s (italic delayed .12s). `contact-stamp-in` moves from (10px, −18px) and −9° over .95s. `contact-field-in` rises 14px over .62s with delays .08/.25/.42s. Form focus bypasses hidden/animated fields. Reduced motion uses visible static content. |
| Change hover, palette or layout | `--butter`, `--paper`, `--ink` live on `.contact-letter`. Links highlight on hover/focus, normal-motion hover lifts icons 2px and nudges the send arrow. Inputs use an underline focus treatment. Wide form has three columns, 601–900px has two with message across both, ≤600px has one with a 3-column icon grid and wrapping actions. |

To check form changes without sending a real message, intercept the form POST in a local browser test and return a successful response, a non-2xx JSON error, and a network failure. Verify success reset, error retention, repeat-submit protection, keyboard focus and the announced message. A mocked success checks the frontend behavior only.

## Styles and assets

There are several contributors to the CSS cascade. For a layout edit, inspect the element's computed style at the failing viewport, then edit the rule that supplies that property. In particular the Projects and Skills typography has global editorial overrides.

| File | Responsibility |
| --- | --- |
| [src/index.css](src/index.css) | Tailwind layers, self-hosted Poppins weights 400–900, universal box sizing, dark color scheme, smooth scrolling, and the black background. |
| [src/portrait.css](src/portrait.css) | Instrument Serif regular/italic declarations under the family name `Instrument`, Browse skills layout, short and mobile skills sizing, skills hash offset. |
| [src/editorial.css](src/editorial.css) | Instrument project titles and Skills heading, work abstract typography and gallery inset, achievement section-label adjustments, reduced-motion scroll behavior. |
| [threshold.css](src/components/threshold.css) | Dipti Display, fixed signature, shared `.folio-index`, opening typography and light, hero/About layout, breakpoints, sticky and static stages. |
| [featured-build.css](src/components/hero/featured-build.css), [work-gallery.css](src/components/work-gallery.css) | Hero thumbnail deck, then the independent gallery chapters, media fit, drift elements, hover/focus styling and switch. |
| [achievement.css](src/components/achievement.css) | Variable Onest font declaration (also used by other sections), timeline light, dial placement, rail, caption, year reels, responsive header. If removing achievements, move the shared Onest declaration to a loaded global stylesheet. |
| [skill-keypad.css](src/components/skill-keypad.css), [contact.css](src/components/contact.css) | Flat keyboard hit shapes/feedback and contact-specific paper, stamp, controls, reveal animations. Contact's CSS is imported with its lazy component. |
| [tailwind.config.cjs](tailwind.config.cjs), [postcss.config.cjs](postcss.config.cjs) | Tailwind scans `src` JS/JSX/TS/TSX. PostCSS runs Tailwind and Autoprefixer. Standalone case studies carry inline CSS. |

**Color and typography edits.** The yellow accent is section-scoped. To recolor the hero edit `--hero-accent` (the deck consumes it as `--accent`). The timeline uses its own `--accent` and the letter uses `--butter`. Some shadows and glows use literal RGBA/hex values alongside these variables. For a site-wide font change, check explicit `font` shorthands on name lines, headings, labels, and fields in addition to the universal family. A font URL rename may also require a preload change in the HTML head.

| Public location | Contents and consumers |
| --- | --- |
| `public/assets/hero/` | Silver portrait and studio light for the opening, plus the matching color cutout for ink. The contact stamp shares the silver portrait. |
| `public/assets/projects/`, `public/assets/personal/` | Project covers, stills, previews, and flat keyboard artwork. Choose active covers via the record's `image`. |
| `public/assets/work-films/` | Gallery previews and posters matched by basename. Video uses WebM. Any static case-study references must also remain valid. |
| `public/assets/skills-keyboard.spline` | Interactive skills scene, requested as the section approaches the viewport. The gallery uses a recorded robot WebM. |
| `public/fonts/` | Dipti Display, Onest, Instrument Serif, Poppins, and the accompanying font notices. |
| `public/assets/sounds/` | Shared click and contact notification MP3s. |
| `public/case-studies/`, `public/favicon.svg`, `public/Dipti_Resumes.pdf` | Standalone HTML and workflow JSON, shared favicon, and local résumé option. |
| `public/planet/`, `public/reference-license.txt` and asset license files | Attribution notices. The HTML head links the existing planet credit. |

Vite serves `public/` at the site root. For example, `public/assets/work-films/vision.webm` is referenced as `/assets/work-films/vision.webm`. The current HTML and media URLs assume hosting at the domain root. For a subdirectory deployment, review the absolute URLs in HTML, JSX, JS, CSS, project records and case-study links as well as Vite's base.

**Audio.** Skills uses six recorded Rainy 75 press and release pairs. Wider caps and Enter or Space activations favor the deeper takes at a slightly lower pitch. The default level is 36%. Presses and releases overlap through a compressor and soft limiter, while the timeline uses its own 40% cap. A browser that restricts autoplay may wait for an ordinary page interaction before hover is audible. A fresh touch can start its sound pair on lift. [Audio provider](src/reactbits/context/ReactBitsAudioProvider.jsx) · [Rainy 75 source and license](src/assets/sounds/rainy-75/README.md)

Vite includes the WAV files from `src/assets/sounds/` in each build. The player preloads and decodes the recordings, with a native media element available for each clip. Volume limits live beside the sample imports. [Audio player](src/utils/keySounds.js)

## Add or remove a section

1. Give the new React section a unique fragment ID and a visible heading with a matching `aria-labelledby`. Create its component and scoped stylesheet under `src/components/`. For simple text, model its structure on a normal section such as Works. Its gallery-specific scroll code is optional.
2. Import and mount it at the desired position inside `main` in [main.jsx](src/main.jsx). A normal section participates in document flow immediately. For a heavy scene, reuse the nearby-mount pattern from Skills and reserve dimensions. For a lazy-loaded deep-link destination, keep the anchor on an eagerly mounted wrapper as Contact does.
3. For a new scroll effect, choose the owner from the examples above. A one-time reveal can copy the contact observer/data attributes. Continuous scroll-scrubbed transforms can copy Works' scoped GSAP context and stationary trigger. Keep content readable with reduced motion, disconnect observers, and revert animations when unmounting. Include keyboard focus wherever a hover reveals an action.
4. To reorder independent sections, move their mounts in `App`. About and Featured build are children of the hero with required selector lookups in `usePhotographicStory` and `playLandingEntrance`. If extracting or removing either, revise those lookups, focus handoff, deck-height reservation, and cleanup alongside the JSX.
5. To remove a standalone section, remove the mount and import, check inbound hash links and mount-time navigation handling, and check shared exports, styles, font declarations, media and imports before deletion. For example, dropping Works can strand the case-study links back to `/#projects`. Dropping the masthead requires adapting both hero scripts that reference it.
6. Record the new owner, data fields, assets, controls, responsive/reduced-motion behavior, and a check in **this guide** as part of the feature change. Update the quick lookup when a feature moves or is retired.

## Development tools

The Vite development server serves [auron-motion-check.html](auron-motion-check.html) for inspecting the Auron robot pose or recording the scene with the `?film` query. Its [source scene](tools/media/auron-robot.spline) lives outside `public/`. [folio-media-review.html](folio-media-review.html) displays frames from the robot and route films side by side. Vite builds only the main HTML entry and copies the contents of `public/`.

The root portrait originals are source artwork. The portfolio requests optimized WebP files from `public/assets/hero/`. [components.json](components.json) and [src/lib/utils.ts](src/lib/utils.ts) support the component generator.

## Verification

From the project root, install from the lockfile with `npm ci` when dependencies are missing. The checked-in `.npmrc` enables legacy peer dependency resolution. [package.json](package.json) defines the following commands.

| Command | What it checks or serves |
| --- | --- |
| `npm run dev` | Vite development server on 127.0.0.1, port 4173 by configuration. Use the URL printed in the terminal. |
| `npm run typecheck` | TypeScript with no emit. [tsconfig.json](tsconfig.json) includes JS with `checkJs: false`, so this cannot catch a bad gallery slug, missing public asset, or animation selector. |
| `npm run build` | Produces the static deployment in `dist/`, copies public assets, and bundles JS/CSS including lazy chunks. [vite.config.js](vite.config.js) supplies the React plugin and `@` alias to `src`. |
| `npm run preview` or `npm start` | Serves the built output locally. Build first. Test case studies by their full `/case-studies/…html` paths. |

There is no package test script. Choose the checks that exercise the change:

| After changing… | Verify in the rendered page |
| --- | --- |
| Hero or About | Fresh load at the top, start scrolling during entry, reverse the zoom midway, hover/tap the cutout, then open `/#about` directly. Check desktop, a tall phone, short landscape and reduced motion. Compare the final crop and legibility with WebGL disabled. |
| Project data or layout | Count/select the deck items, try arrows/Home/End, then open `/#projects`. Inspect the edited chapter and its neighbors at desktop and ≤700px. Confirm cover, title, summary/abstract, category, both action URLs, poster loading, and video play/pause when leaving the viewport or hiding the tab. |
| Timeline | Open `/#achievements` and scroll across a milestone boundary in each direction. Listen for one short rotary tick at each change. Entering the section, scrolling within an entry, and resizing should stay quiet. |
| Skills | Hover across several keys, pause over one, then click it and move away. Try a hold, a burst of rapid presses, and two simultaneous keys. Check touch cancellation, keyboard focus, mute, and reduced motion. Repeat with WebGL disabled and after a Vite refresh. |
| Contact | Open `/#contact` as a fresh navigation, tab through fields, links and send, test form responses with a mock, and check no clipping at phone width. |
| A public asset or case study | Open its exact URL on the preview server. Check the network response type and actual content (an SPA fallback can return HTML for a mistyped asset). Check the case-study return link, native media controls and destination on the built site. |

For a focused reference sweep, use commands like these from the repository root:

```sh
rg -n 'command-route|chapter-echo|slug === "command"' src public/case-studies
rg -n -- '--subject-height|sourcePhotoH|endScale' src/components
rg -n 'resumeUrl|Dipti_Resumes' src index.html public/case-studies
```

When a feature changes, update its row and recipe here with the current symbol, CSS selector, data dependency and verification step. That keeps the next edit local even as section names, files and effects evolve.
