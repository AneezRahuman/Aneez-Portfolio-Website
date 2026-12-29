# Aneez Rahuman M. — Creative Portfolio Website

A cinematic, responsive portfolio website for **Aneez Rahuman M.** — **Video Editor • Motion Designer • Graphic Designer**, engineered to attract freelance and international clients.

Built with a restrained noir palette: Matte Near-Black (`#080808`), White (`#FFFFFF`), Muted Grey (`#D4D4D8`), and Burgundy/Crimson (`#7A0C1B` / `#9B1124`). Strictly zero gold or yellow accents, and completely free of novelty particle clutter or comic decorations.

---

## 🚀 How to Preview the Website on Your Mac

You can preview the website immediately using either of these methods:

### Method 1: Direct Open
1. Open **Finder** on your Mac.
2. Navigate to your project folder: `Documents` → `Aneez-Portfolio-Website`.
3. Double-click the file named **`index.html`**.
4. The website will immediately open in your default browser (Safari, Chrome, or Arc).

*Alternatively, from the Terminal:*
```bash
open index.html
```

---

### Method 2: Local Web Server (Recommended for Smooth Video Streaming)
Running a local web server allows all videos, scroll scrubbing, and modal playback to stream with optimal performance:

1. Open the **Terminal** app on your Mac.
2. Run this command:
```bash
python3 -m http.server 8000
```
*(or `ruby -run -ehttpd . -p8000`)*
3. Open your browser and navigate to:
**`http://localhost:8000`**
4. To stop the server when you are done, press `Ctrl + C` in the Terminal.

---

## 📁 Project Architecture

```
Aneez-Portfolio-Website/
├── index.html               # Main semantic HTML5 markup
├── README.md                # Documentation & preview guide
├── css/
│   └── style.css            # Cinematic Noir-Burgundy styles & responsive layout
├── js/
│   ├── web-animation.js     # Scroll-controlled hero video scrubbing & typography reveal
│   ├── video-gallery.js     # Category filtering, lazy loading & modal lightbox player
│   └── main.js              # Navigation, mobile drawer & back-to-top interaction
├── assets/
│   ├── images/
│   │   ├── about-portrait.jpg   # Authentic studio portrait of Aneez in black hoodie
│   │   ├── hero-portrait.jpg    # Editorial portrait in burgundy velvet suit
│   │   ├── 1.jpeg               # Natural light creative framing asset
│   │   └── SKW08354.JPG         # High-resolution original portrait
│   ├── videos/
│   │   ├── hero-stable.mp4      # Stabilized Google Flow portrait reveal video (10s)
│   │   ├── hero-intro.mp4       # Symlink to hero-stable.mp4
│   │   ├── car edit.mp4         # 4K Automotive Night Velocity & Drift
│   │   ├── website.mp4          # Future of UCEK Learning Platform Showcase
│   │   ├── luvcutlet.mp4        # Commercial Food Reel
│   │   ├── IEDC_SUMMIT_05.mp4   # IEDC Summit Event Aftermovie
│   │   ├── MediaCon_2.mp4       # Conference Highlight Reel
│   │   ├── permute.mp4          # Kinetic Typography & Motion Graphics
│   │   ├── Tech Unleashed.mp4   # Promo Motion Graphics
│   │   ├── Mulearn pre_evnt_video.mp4 # Tech Teaser Reel
│   │   ├── eye_vfx.mp4          # Visual Iris VFX & Tracking Sequence
│   │   ├── ww_01.mp4            # Wordplay Series 01 Kinetic Narrative
│   │   └── ww_02.mp4            # Wordplay Series 02 Storytelling Edit
│   └── logos/                  # Reserved directory for official partner/client logos
└── From Shadowed Screen to Face.png # 9-Panel sequence storyboard & look dev sheet
```

---

## 🎨 Sections & Key Features

1. **Cinematic Hero (Scroll-Controlled Google Flow Video):**
   * **Stabilized Video (`hero-stable.mp4`):** Seamless scroll-scrubbed video layer with bidirectional frame-accurate progression.
   * **Separated Typography:** Screen-wide condensed uppercase `ANEEZ RAHUMAN.` revealed smoothly without duplicate overlays.
   * **Settled End State:** Settles cleanly on `ANEEZ RAHUMAN M. / VIDEO EDITOR • MOTION DESIGNER • GRAPHIC DESIGNER` with working CTAs (`Explore My Work`, `Let's Talk`).
   * **Reduced-Motion Support:** Gracefully serves settled end state when reduced motion is preferred.

2. **Clean Minimal Navigation:**
   * Prominent `AR` monogram and clear section links: `About`, `Services`, `Skills`, `Experience`, `Work`, `Let's Talk`.
   * Responsive glassmorphic mobile navigation drawer with touch-friendly links.

3. **About Section (Editorial Layout):**
   * Balanced magazine-grade composition pairing an authentic framed portrait of Aneez (`about-portrait.jpg`) with an editorial narrative.
   * Concise presentation of three core capabilities: **Video Editing**, **Motion Design**, and **Graphic Design**.
   * Location & availability badge: *Trivandrum, India • Available Worldwide*.

4. **Commercial Services (Three Clear Pillars):**
   * **01 — Video Editing:** Short-form vertical reels (Instagram, TikTok, YouTube Shorts), commercial edits, dynamic captions, and cinematic color grading.
   * **02 — Motion Design:** Kinetic typography, title sequences, logo stings, and promotional graphic animation.
   * **03 — Graphic Design:** High-CTR YouTube thumbnails, social campaign creatives, event key visuals, and visual branding assets.

5. **Skills & Software Suite (Defensible & Transparent):**
   * **Creative Capabilities:** Narrative Editing & Pacing, Cinematic Color Grading, Kinetic Typography, Sound Design, VFX & Compositing, Visual Hierarchy & Composition.
   * **Software Suite:** DaVinci Resolve, Adobe Premiere Pro, Adobe After Effects, Adobe Photoshop, Adobe Illustrator, Blender 3D, Figma, CapCut, and Canva.
   * **No Arbitrary Percentage Bars:** Replaced misleading progress bars with clear, professional capability descriptions.

6. **Experience & Education (Structured Editorial Timeline):**
   * **Professional Leadership:** Chairperson @ IEEE RAS SBC UCEK, Creative Co-Lead @ µLearn UCEK, Creative Officer @ Legacy IEDC UCEK, Video Editor Intern @ Fresh Mind Ideas, Creative Lead @ IEEE SBC UCEK, Video Editor Intern @ Revyne Studio.
   * **Academic Foundation:** B.Tech in Computer Science & Engineering @ UCEK, Loyola School Sreekaryam, Christ Nagar Central School Kowdiar.
   * **Partner Ecosystem:** Clean affiliation chips for recognized creative communities and agencies.

7. **Client Conversion Callout:**
   * Sleek conversion banner bridge between experience and portfolio: *"Ready to Elevate Your Visual Content?"* with direct project exploration CTA.

8. **Work (Highest Priority — Featured Spotlight & Filterable Gallery):**
   * **Featured Projects Spotlight:** Large, prominent showcases for top works:
     1. *Night Velocity & Drift — 4K Automotive Cinematic Grade* (Video Editing)
     2. *Future of UCEK Learning — Web Experience Showcase* (Video Editing)
     3. *Permute — Kinetic Typography & Motion* (Motion Design)
   * **Instant Category Filters:** `All Works`, `Video Editing`, `Motion Design`, `Graphic Design`.
   * **Responsive Aspect Ratios:** 16:9 Landscape for cinematic videos, 9:16 Vertical for mobile reels, and 4:5 / 1:1 for graphic design key visuals.
   * **Interactive Lightbox Modal:** Plays videos with standard HTML5 controls and displays high-res graphic design artwork without memory leaks.

9. **Contact Section (Welcoming & Direct):**
   * Requested headline:
     ```
     HAVE A PROJECT IN MIND?
     LET'S CREATE SOMETHING WORTH WATCHING.
     ```
   * One-click **WhatsApp Direct** (`+91 7994414770`) with pre-filled greeting.
   * One-click **Email Inquiry** (`aneezrahumanar710@gmail.com`).
   * Availability indicator: *Open for freelance projects & remote international collaborations*.
