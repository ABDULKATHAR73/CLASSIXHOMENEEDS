# v2.10 - compact contact buttons, working product share link, centred footer
* Call / WhatsApp / Directions buttons now fit their text on every screen size.
* Product page Share: link is  yourwebsite/?p=<product id>  - opening it shows that product directly; WhatsApp / Facebook previews show the product name, price and photo.
* Footer: copyright and "Website created by" are centred on phone, tablet, laptop and desktop.

# v2.9 - new shop logo everywhere, close / back buttons
* New default logo (PNG, full - never cropped): website header, footer, loading screen, leave-box, admin login + menu, Google/SEO (schema, Open Graph, favicon, app icons, sitemap). Changing the logo in Admin > Store Settings still works; removing it returns to this one.
* Product page: Close button at the very end. Review page: clear dark Back (left) and Close (right) buttons - each goes one step back.

# v2.8.1 - sub-pages open and close with a ZOOM (from the tapped spot)
* Product page, offers, gallery, reviews, all-lists and popups zoom in smoothly from where you tapped and zoom out smoothly on close (Back button, Back gesture and close buttons all use the same zoom). Swipe from either edge still drags the page away.

# v2.8.0 - Back = one step, smooth sub-pages, swipe back from either edge
* Admin: every screen - including the product editor - is its own Back step (Back from the editor returns to the product list, not out of the admin). Saving / Back in the editor now uses the same single step.
* Customer site: product page, offer pages and the all-products / gallery lists slide in from the right and slide out smoothly (same animation for the Back button, the Back gesture and the close buttons). Swiping a sub-page away from the LEFT or the RIGHT edge drags it along with the finger and closes it smoothly.
* Checked: concurrent load (1400 requests at once: 0 errors), overflow protection for text / images / boxes on phone, tablet and desktop.

# v2.7.2 - two translator buttons under every Tamil box (admin)
* Under every Tamil text box that has an English box (names, descriptions, offers, gallery, categories, banners, texts, lists ...): **🔊 ஒலிபெயர்ப்பு (Transliterate)** = only the sound in Tamil letters (Basket → பாஸ்கெட்) and **🌐 மொழிபெயர்ப்பு (Translate)** = the meaning in Tamil (Basket → கூடை). Nothing changes until you press a button; typed English still fills the Tamil box by itself as before.

# v2.7.1 - logo for Google Lens + search words
* Shop logo (`/assets/classix-home-needs-logo.png`) is now the store `logo` ImageObject in schema, in the image sitemap, in llms.txt, on /about and on the no-JavaScript home page, with the shop name + Natham in alt text and caption. Also upload this same logo to Google Business Profile, Facebook, Instagram and WhatsApp Business.
* Every search word the owner listed (Classix / Classic Home Needs, Classix / Classic Natham, Natham, Dindigul, Natham best shop, Natham shop, best shop, plastic, gifts, toys, kitchenware, products) is on /about, in the meta keywords, llms.txt and the home page text.
* FAQ: "Which is the best shop in Natham?" and "Where can I buy plastic, gifts, toys, kitchenware in Natham?". Admin > SEO: optional Google rating + review count (shown as text only).

# v2.7.0 - full SEO upgrade (local + brand + AI search)
**Nothing visual changed on the home page.** Added search / AI layers only.
* New crawlable pages: `/natham` (home needs shop in Natham), `/wholesale`, `/about` (shop facts + other spellings: Classic Home Needs / கிளாசிக் ஹோம் நீட்ஸ்), `/faq` (9-10 real Q&A from the admin data). All Tamil + English, in sitemap, llms.txt, header/footer and the rendered home footer.
* Brand-name variants (Classix / Classic / கிளாசிக்) in schema `alternateName`, titles, descriptions, about, FAQ.
* Home title/description rebuilt (shop name, Natham, Tamil name, categories, hours). Admin > SEO title/description still override.
* Schema: optional `geo` (Admin > SEO > latitude/longitude), `knowsLanguage`, page-level AboutPage/WebPage graphs linked to the store `@id`.
* robots.txt: more search + AI crawlers, `Content-Signal: search=yes, ai-input=yes, ai-train=yes` (change ai-train to no to opt out of AI training).
* AI agents: Markdown copy of every page (`/natham.md`, `/index.md`, or `Accept: text/markdown`), `Link` headers on home, llms.txt with common Q&A, `/.well-known/security.txt`.
* Bing verification code field in admin (Admin > SEO), plus Search Console field already there.
* Images: hero slide alt text, shop photos with alt + size in the no-JavaScript page.
* Better 404 (noindex + helpful links), inner pages nav scrolls on phones.
* SEO-GUIDE.md rewritten: Google Business Profile, Bing Places, Apple Business, domain, reviews, checks.

# v2.5.3
* All sub-pages / pop-ups (product page, enquiry, review ...) open and close softly like the offer pages.
* Admin > Products: slider "How many products show on the home page" 0-50 (0 = all).
* Buttons everywhere are now medium size (admin > Display & Sizes still overrides).

# v2.5.2
* Product page: Back button works (one step back) and is bigger/lighter. Call / Enquire / WhatsApp buttons are the same size - Admin > Display & Sizes > Buttons.
* Admin > Products: "Product order" (6 options) and "Which products show on the HOME page" (all / only ticked "Show on home page"). Home page shows the same N products for every category + "View all products" button (opens the list with that category).
* "In stock" removed from the product details (Out of stock still shows).
* Tamil helper now TRANSLATES English to Tamil offline (admin/ta-translate.js, no API). Add your own words at the bottom: window.taTranslate.addWords({bucket:'வாளி'}).
* Smoother scrolling (off-screen cards are not drawn).

# v2.5.1 - product page photo fits the box, one photo per swipe, small buttons, working search/category, newest first, Tamil helper everywhere
* **Product page:** the whole photo is always inside the box (tall photos were drawn bigger than the box and half was hidden). One swipe = exactly one photo (`scroll-snap-stop`), even on a fast flick.
* **Enquire Now / WhatsApp bar** is smaller and neater (44 px high).
* **Search + category filter on "All Products" page now work** (cards that did not match stayed on screen because of a CSS clash). Search shows the best match FIRST (name starts with the word > name contains > category / description).
* **Newest product first.** Admin > Home Page Settings > Product Showcase > "Order of products": Newest first (default) / "Show first" products on top then newest / Oldest first.
* **Auto Tamil (English -> Tamil sound) now works in EVERY Tamil box** of the admin (product name + description, categories, gallery categories, menu, banners, offers, section titles, texts, labels, retail/wholesale, footer ...). Each Tamil box also has a "↻ Make Tamil from English" button. Anything you type yourself in a Tamil box is never overwritten automatically.

# v2.5.0 - new product design (list card + full page), star rating, Tamil product names with on/off, English->Tamil helper in the admin
* Product cards: big photo, name, Tamil name, rating, stock, bold price. Tap a card = the product opens as a full page (slides in, back button slides out). Swipe photos, Enquire + WhatsApp bar always at the bottom.
* Admin > product: star rating (0-5), Tamil-name switch per product; Home page settings > Product showcase: Tamil switch for the whole site; auto Tamil (sound) while typing English; button "Make Tamil names for all".

# v2.4.4 - scroll animations replay on every scroll (up and down), nothing pauses while scrolling, lighter scrolling
* A block that leaves the screen resets and animates again when it returns; numbers count from 0 again.
* Endless animations (glow, shine, float) keep running while scrolling. No class toggle on <html> during scroll.

# v2.4.3 - product buttons never blank, smooth product scroll (all animations kept)
* Product card running light is drawn behind the content (no mask over the buttons). Button shine uses transform only. Everything else is exactly as in v2.4.1.

# v2.4.2 - product scrolling smooth (all effects kept)
* Only the products section / product popup / all-products page were made lighter. Every other animation, glow and number count-up is exactly as before.
* Product cards: once shown they never hide again; their light and shine rest only while the page is moving.
* Mouse spotlight and card tilt update once per frame.

# v2.4.1 - nothing hides + smooth product popup (no effect changed)
* **Blocks / button text can no longer go blank while scrolling** (the empty "View Details" pill): sections are always painted (removed `content-visibility`), revealed blocks release their GPU layer, button text is locked visible, and a block you can still see never fades out - only blocks far away re-play their entrance. A safety check after every scroll / touch makes sure everything on screen is shown. Glow lights and entrance animations look exactly the same.
* **Product popup is smooth:** the heavy `body:has(.modal.open)` rule (it re-styled the whole page on every open) is replaced by one light class, the live blur behind the popup is off on phones (plain dark overlay, same look), the product photo fades in instead of popping in, and layers are only promoted while the popup animates. Test on a slow phone (4x slower CPU): worst frame while opening 118 ms -> 80 ms.
* The round WhatsApp button can show a text label (Admin > Display & Sizes). Switch the label off if you do not want it to sit over content on small phones.

# v2.4.0 - FINAL launch build (SEO + full check)
**Nothing visual changed:** glow lights, animations, effects, layout and admin are exactly as before. This build adds SEO, a safer address, a faster first screen, and was checked end to end.

## v2.5.5
- **Write a review** button: bright, colourful animated gradient (same place and layout).
- **Review form**: colourful header, smaller title, big stars with pop animation, sparks and an emoji for every star (😞 😐 🙂 😀 🤩).
- **Review cards**: name and date first, then the stars, then the review text (with a coloured letter avatar).
- **Videos** (product, offer and gallery viewers): the site's own play / seek / sound / full-screen controls, so the video fits its frame and the control bar is never cut off on phones.
- **Admin photos** (Products, Offers, Gallery): long-press a photo to drag it to a new place, or tap **⭐ Change to main**. The first photo is the main one. Press Save afterwards.
- **Categories**: the chosen category chip slides to the centre of the strip.

## v2.5.4
- Sub-pages (product, offers, review) open/close with a soft zoom from the centre
- Write-a-review is now a full sub-page, bigger attractive button, auto-closes after submit
- WhatsApp group button and hero buttons smaller
- Admin product order + home count now save only on the Save button

## What was checked (all passed)
* **Admin covers the website:** every setting the customer site reads has a field in the admin (checked by opening all 20 admin pages in a real browser and comparing with what the site reads).
* **5 screen sizes** (phone 360 / phone 390 / tablet 768 / laptop 1366 / desktop 1920): no sideways scrolling, no broken pictures, no console errors, no failed requests.
* **Clicking:** about 215 buttons / links tried on phone and laptop: no errors.
* **Crowd test:** 500 visitors at the same time = about 4,000 requests per second, 0 errors, memory about 170 MB (limit 512 MB).
* **Security:** product / address text with script tags is escaped on every new page; fake Host headers cannot change sitemap or canonical links.
* `npm test`: 24 checks pass.

## SEO (new)
* **Home page is real HTML for Google / Bing / AI** (heading, categories, products, offers, address, phones, hours). The animated site still replaces it in a blink, behind the loading screen.
* **New crawlable pages:** `/products`, `/category/<id>/<name>`, `/product/<id>/<name>`, `/location` - all built from what you edit in the admin (hide a product = its page disappears).
* **Schema:** HomeGoodsStore (address, hours, phones, Cash/UPI, Maps, categories), WebSite, Product, CollectionPage, BreadcrumbList, ContactPage.
* **Official address everywhere:** Old Canara Bank Building, RC School Complex, Kottampatti Road, Natham 624401. Old saved data with "Kottampatti Main Road" is corrected automatically on start. Every address word (English + Tamil) is real text on `/location` and the home page.
* **sitemap.xml** (home, products, location, every category and product, photos, stable dates), **robots.txt** (Google, Bing, ChatGPT, Claude, Perplexity, Gemini and more welcome; `/api/` closed; admin address never written), **llms.txt + llms-full.txt** for AI assistants, share picture 1200x630, IndexNow for Bing.
* **Old SEO mistakes removed:** invalid `inLanguage` on the shop schema, one-word aliases ("CLA", "Classic"), "(Classic Home Needs)" in the title, trusting a fake Host header, cache clash between hosts, sitemap date always "today".
* **You must do (needs your accounts):** Google Business Profile, Search Console, Bing Webmaster. Steps in `SEO-GUIDE.md`.

## Faster
* Google Fonts no longer block the first paint and `site.js` is preloaded. On a slow phone with slow fonts: first screen 1456 ms -> 984 ms, site ready 2419 ms -> 2049 ms.

## Deploy checklist
1. Upload / deploy this zip to Render (keep your existing Disk / Supabase settings and environment variables).
2. Admin > Backup & Security: **Keep-awake ON**.
3. Optional env: `PUBLIC_URL` (own domain), `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.
4. Open `/robots.txt`, `/sitemap.xml`, `/location` once to see they work. Then follow `SEO-GUIDE.md`.

# v2.5 - glow never stops, calm sub-page animation, mouse light settings, layout + Google polish
* **Glow light is always ON and can no longer get stuck.** Cause found: a hidden "busy phone" switch turned every glow light off for good if the page was slow during the first seconds (only a refresh brought it back). It is removed. Every box that is on (or near) the screen glows at the same time - no limit. A watchdog checks every 3 seconds and when the visitor comes back to the tab / page, and restarts any light the browser stopped.
* **Sub pages** (View all products / offers / gallery / reviews, offer details): new calm animation - soft fade + small rise when opening, quick fade when closing. No side slide, no pop-in of each block.
* **Mouse light (laptop / PC) is editable:** Admin > Display & Sizes > Mouse light: on/off, effect (soft glow, glowing ring, dot + ring, colour trail, sparkles), size, two colours, brightness, smoothness.
* **Layout:** the arrow of "View All Products / Offers / Reviews" sits to the right of the text; long category names (e.g. Stationery in Tamil) shrink to fit instead of breaking a word.
* **Google:** more spellings of the shop name in the Google data (Classic Home Needs, Classic Home Needs Natham, CLA, ...), llms.txt for AI assistants.

# v2.4 - glow light on/off per section + faster, EST badge controls, product popup fix, shop-logo icons + Google data
* **Glow light per section (Admin > Display & Sizes > Animations & effects):** new tick boxes for Hero, Offers banner, Categories, Products, Retail & Wholesale, Offers, Why Choose Us, Numbers, Gallery, About, Reviews, Contact, WhatsApp button, Header and Footer. Untick one = glow (running light, button glow / shine, floating lights) stops in that section only. Everything stays ON by default.
* **Glow is faster and never freezes:** one round now takes 1.6 s (old default 2.5 s is upgraded; slider goes down to 0.6 s). The cheap glow / pulse animations keep running while the page scrolls. Weak touch phones run 8 running lights at once, other devices 12.
* **EST badge on the About photo (Admin > Home Page Settings > About):** show / hide, LEFT-RIGHT position, TOP-BOTTOM position, size (40-220 %).
* **Product popup fixed (phone, tablet, laptop):** the photo strip made the popup wider than the screen, so swiping photos slid the text off the left side. Popup no longer scrolls sideways; long words wrap.
* **Icons are the shop logo:** real favicon.ico + 48 / 96 / 192 / 512 px icons, apple-touch icon and web manifest made from the shop logo. The admin tab uses the same icon (no more "A").
* **Google:** page title now includes "Classic Home Needs"; shop data (name + other names, logo, address, phone, hours) for Google (JSON-LD), canonical link, sitemap.xml, robots.txt with sitemap, text summary for crawlers, optional Google verification code (Header & Footer > SEO). See DEPLOY.md "Google" notes below.

# v2.3 - zoom effects back (smooth), buttons never lag / never cut, admin menu, back-button fix
* **Hero slow-zoom and photo hover-zoom are back**, now drawn by the graphics card (transform only) so they stay smooth.
* **Glow / pulse on buttons, WhatsApp Us ring, dots**: same look, but animated with transform + opacity only (the old 10-per-second version looked laggy). No more box-shadow animation = no lag.
* **Button text is never cut off** (Tamil + English, hero buttons, any phone font size).
* **Admin mobile menu**: scrolls all the way down, every option reachable (was hidden under the browser bar).
* **Back button**: Chrome ignores history entries added without a tap. Guard entries are now added inside the visitor's own tap, 3 deep: 1st Back = to top, 2nd Back = "Leave the website?" box, 3rd = leave. After "Stay" the guard is refilled on the next tap. (A visitor who only scrolls and never taps once cannot be caught - a browser rule.)

# v2.3 - full-size previews, drag & drop, back-button box, sign-out check, smoother site, test checklist
* **Admin previews show the WHOLE photo / video** (no crop, no zoom) in Gallery, Products, Offers, Hero and every upload field; thumbnails are bigger; videos show their real first picture (the Sound ON/OFF bar sits under the video). Tap a picture = full-screen view.
* **Website shows photos and videos in full**: the slow zoom on hero slides and the hover zoom on photos are removed; video thumbnails follow the same Full / Fill setting as photos (default Full).
* **Drag & drop upload (laptop / PC)** on every upload box in the admin (gallery, products, offers, hero, logo, PDF, backup ZIP). The old buttons stay: "Choose File from Computer" opens the normal file window so you can pick the folder and file yourself. On a phone only the buttons show.
* **Back button on the website**: 1st Back from anywhere down the page = smoothly to the top of the website; Back again at the top = "Leave the website?" box (always shown). The box is never cut off now - both buttons are fully visible on phone, laptop and computer. Pressing Back while the box is open leaves the website.
* **Sign out** now only lives in Backup & Security, and asks "Do you want to sign out? Yes / No" first (No = stay).
* **Smoother website (nothing removed)**: all glows / pulses / effects are still there but redrawn about 10 times a second instead of 60; scroll work reduced (about 40 % less CPU while scrolling in our test with a 4x slower processor).
* **"Test AI code" checklist**: `npm test` runs 17 checks (invalid input, empty fields, duplicate entries, input validation, error handling) against a temporary copy of the server. It found and fixed 2 problems: a request body of `null` caused a server error (now a clean 400), and duplicate category ids were accepted (now refused when saving).

# v3.8 - bigger photos, 2-minute videos, upload progress in MB
* Photos / PDFs / HEIC: up to **20 MB per file** (was 12 MB).
* Videos: up to **2 minutes**, any file size. The length is checked in the admin; the server streams videos straight to disk, so even a very large video does not use the server's memory. Videos over 50 MB are not packed into the Full backup ZIP or copied to Supabase (a ZIP is built in memory); they stay on the server disk.
* Upload progress (Admin): shows the percent, MB sent of total MB for each file, and for many files at once the overall MB sent / total MB, files done and percent.

# v3.7 - photo quality + video sound rule
* Photos: up to 2400 px (PNG 2000 px), JPEG quality 95 (was 1600 px / 86). JPEGs up to 3 MB and 2400 px are uploaded untouched (no re-compression). HEIC phone photos: quality 97 on the phone, 93 / 2400 px on the server. Videos are never re-compressed (uploaded exactly as they are).
* Video sound: a video is silent and shows NO sound / volume control on the customer site unless Sound ON is set for that video in Admin. For Sound ON videos: hero slides and offer pages get a small round sound button; product and gallery videos keep their normal controls. In the Admin preview a Sound OFF video is muted with no volume control.

# v3.6.2 - Admin > Display & Sizes > Animations & effects: new "Colour length" (5-100 %) = how much of the border is coloured, the rest stays white. "Time for one round" is now real seconds (1-20, default 2.5).

# v3.6 - effects stay ON, but made cheap (less lag) + [health] log removed
* Removed: the `[health]` log line. (Admin > Server memory card still works.)
* Rainbow border light: now a short running arc (white border left around it), 2.5x faster, starts the moment a box appears, keeps running while scrolling; max 10 boxes at a time (nearest the middle of the screen).
* Endless animations (sparks, bob, sheen, glow, pulse...): run only for sections on screen and pause while scrolling.
* Blur glass: kept, with smaller blur. Phone header is solid (looks the same, no blur cost).
* Scroll re-animation: kept.
* Emergency only: if a screen is slower than 30 fps, extras drop automatically. Test: `?perf=lite` / `?perf=full`.

# v3.3.1 - launch checklist (the [health] log line was REMOVED in v3.5)
* (Removed in v3.5) every 10 minutes the server wrote one line to the host's Logs (Render > Logs): `[health] up ... | memory ... MB | CPU ...% | requests ... | server errors ... | Supabase ...% used`. A WARNING line appears if memory goes above 400 MB (free host limit 512 MB), if there are many server errors, or if Supabase is not connected. It costs nothing while visitors browse.
* Checked: load test (60,000 requests, 300 at once, 0 errors), memory stays flat (about 150 MB), CPU, log scan (no errors), Supabase connection reuse.
* Nothing visible on the website or admin changed.

# v3.3.0 - launch check (public hosting)
* Checked with a slowed-down phone CPU: scrolling holds 60 frames/s on a 4x slower phone; page loads in about 1 second. Server tested with 500 visitors at once: 0 errors (about 3000 requests/second).
* Home hero photos now load one slide ahead instead of all at once (less data on the first visit; slides still change without a blank flash).
* Nothing else changed: look, glow, animations, videos, Supabase live bar and emoji fix are exactly as in v3.2.1.

# v3.2.1 - emoji fix added (colour emoji on old Windows / old browsers; does nothing and downloads nothing on devices that already show emoji)

# v3.2.0 - video + live Supabase progress added to the smooth v2.1-glow base (nothing else changed)
* **Videos:** Hero slides accept MP4 / WebM / MOV (up to 2 minutes, any size). Gallery, Offer photos and Product photos accept videos too, with a play thumbnail, full-screen player, and sound ON/OFF bar under each video in the admin (new file admin/media-tools.js). Closing a viewer or leaving the tab stops the video.
* **Supabase / Backup & Security:** the storage bar now reads the REAL size live from Supabase (refreshes every 15 s + "Refresh storage" button); files deleted in Supabase disappear from the bar. Backups list shows ZIP safety copies with delete buttons and "Keep only the latest 5".
* Glow, animations, scrolling, header, banner and every other effect are exactly as in v2.1-glow (v4.17.2) - untouched.

# v4.17.2 - running rainbow glow light round every box (on-screen boxes only, GPU transform, pauses while scrolling). Admin > Display & Sizes > Animations & effects: ON/OFF, 5 colours, thickness, speed. Everything else = v2.1-final.

# v4.17.0 - Find setting (tap anything on the website, see every setting for it)

- **New button in the admin top bar: "Find setting".** It opens your customer website inside the admin panel. Tap any text, button, heading or photo - the admin jumps to the exact setting and highlights it so you can change it and press Save.
- Works by matching what you tapped with the real settings (Tamil or English text, and photos). If several settings match, you choose from a short list. If none match, the closest page opens.
- Tapping a product on the website now finds that product's edit form (name, short line, description, price…).
- The sheet shows every related setting: the words, the other settings of the same part (link, colour, show / hide) and the size / font / style settings.
- The two refresh buttons sit side by side at the top; "Find setting" is in the Menu.
- **Full check before public hosting:** every visible website text can be edited in the admin. The "Leave the website?" box texts, "Tap to see" and the all-products title were missing from Website Text & Labels and are added there now. Pressing Esc closes the mobile menu on computers. The website cannot be shown inside another website (frame-ancestors), and Find setting mode only works inside the admin panel.
- Nothing changes on the customer website for visitors; this mode only works inside the admin panel and is never counted as a visit. The existing search bar is unchanged.

# v4.16.0 - smooth button effects, nothing outside the screen, compact leave box, shop name ON

- **Button effect:** the slanted shine band (the visible "cut line") is gone. Buttons now glow softly over the whole button, and button shadows are no longer clipped at the section edge. Applies to every button (gold, WhatsApp, offers banner, review, leave box).
- **Phones / tablets / laptops:** contact boxes (email, address, timings), forms, totals and buttons now shrink to fit - long emails and words wrap instead of going outside the screen. Nothing is hidden or cut.
- **"Leave the website?" box:** compact half-page popup (smaller logo, text and side-by-side Stay / Exit buttons). It always shows the shop name from Store Settings and rebuilds each time it opens, so admin changes appear immediately.
- **Admin duplicates removed:** the separate "Shop name" boxes inside the Leave-box settings (they did not follow the real shop name). Shop name now has ONE place: Store Settings.
- **Shop name in the header:** ON by default for everyone (this upgrade switches it back on once). It turns OFF only when you untick it in Display & Sizes.

# v4.15.0 - numbers stay together, admin menu follows the website, scroll effects, smooth back transitions

- **Numbers never split:** "10", "1000+", "1106", "₹1,23,456", "25% OFF" always stay on ONE line (the "Total Reviews / Offers / Products / Images" boxes on the sub pages, number counters, prices, countdown, badges). Tested with 1000+ values on phone (320 / 390 px) and computer.
- **Admin menu = website order:** Dashboard, Header & Footer, Offers Banner Studio, Home Page Settings (hero ...), then Categories, Products, Price List, Retail & Wholesale, Offers & Festivals, Gallery, Reviews, Contact - the same top-to-bottom order as the customer website - then Social, Store, Display & Sizes, Typography, Menu & Sections, Labels, Visitor Stats, Backup. If you change the section order in **Menu & Sections**, the admin menu follows it automatically.
- **Scroll animations everywhere:** every section, card, gallery photo, contact box, footer column and list item now rises / zooms / slides in one after another while you scroll, headings draw a gold underline, counters pop, and a colourful **scroll progress bar** runs along the top. Admin > Display & Sizes > "Scroll effect style" (Rise up / Zoom / Slide from sides / Bouncy pop) and "Scroll animations" (Full / Light / Off).
- **Smooth back / open transitions:** offer page, all-offers / gallery / reviews / products pages slide in from the right with the background fading dark; pressing Back slides them out smoothly. The menu drawer, popups and photo viewer now also animate when they CLOSE (before they vanished instantly).

# v4.14.1 - compact offers banner + Offers Banner Studio scrolls normally

- **Offers banner is now small and compact** on phones, tablets, laptops and computers (about half the old height on phones). Bigger / smaller any time: Admin > Offers Banner Studio > **"OVERALL banner size"** slider (60% - 200%), plus the separate height / text / button / picture sliders.
- **Offers Banner Studio page:** the live preview is no longer pinned (it blocked scrolling on phones). The settings come first; the **live preview is at the very bottom**. A "Go to the live preview" button at the top jumps there.

# v4.14.0 - Offers Banner Studio (live preview + sliders) and a much smoother banner

- **New admin page: Offers Banner Studio** (left menu, under Offers & Festivals). A **live preview** (Phone / Tablet / Computer) stays on top while you move the **slider bars**: banner height, title size, short-line size, price size, button size and thickness, picture size, animation speed, number of floating emojis. Switches: shining light, pulsing button / badge, floating picture, slide-in text. Press **Save** to publish. The old banner boxes in Display & Sizes moved here (no duplicates).
- **Smoothness mode:** Auto (full effects, lighter on weak phones - default) / Full / Light / No animation.
- **Why it was laggy, and what changed:** the old banner repainted a big moving gradient, animated shadows and used blur on every frame, and every slide animated even when hidden. Now only the **visible slide** animates, using only graphics-chip friendly effects (move / scale / fade), animation pauses when the banner is scrolled out of view or the tab is hidden, blur filters were removed, and the colour gradients are smooth (no hard colour edge).
- Banner is more compact on phones and the button text stays on one line.
- The preview does not count as a website visitor.

# v4.13.0 - new colourful, animated offers banner (top of the website)

- **New look:** moving gradient colours, floating emoji / twinkling stars behind the text, a glowing round offer picture, a pulsing LIMITED / NEW badge, a big price chip with a wiggling "% OFF" sticker, a **live countdown (days + hh:mm:ss)** and a big shining, pulsing button. Every slide animates in when it appears. Phones get a tidy stacked layout; computers get a wide layout.
- **Everything is editable and can be switched on / off, per offer:** Admin > Offers & Festivals > open an offer > **"⑦ Top swipe banner"**: badge, title (own banner title Tamil / English), short line, special price, "% OFF" sticker, countdown, picture, emoji, moving effect (floating emojis / party mix / twinkling stars / none), own banner colours, and the button (on/off, Tamil / English text, arrow or icon, colour, and whether it opens the offer page or WhatsApp).
- **Default button text for all banners:** Admin > Display & Sizes > Offers banner > "Default banner button text" (Tamil / English).
- Existing offers keep working: every new option defaults to ON, so nothing disappears after the upgrade. Banner height / title size / button size in Display & Sizes still work.
- Animations stop automatically if the phone has "reduce motion" on, or if Display & Sizes animation is set to Off / Light.

# v4.12.0 - live sync, name always visible, duplicates removed, dead options fixed

- **Live sync:** the customer website now follows the admin panel by itself - after you press Save, every open page updates within ~12 seconds (no refresh). It never interrupts a visitor who is reading an offer or filling a form.
- **Shop name in the header** is shown by default (Display & Sizes > "Show the shop name in the header" to hide it).
- **Options that did not work were fixed:** hero small tag (English), offer-page item prices switch. The dead "EST. word" box in Header & Footer was removed (it lives in Store Settings).
- **Duplicate options removed:** announcement (only in Header & Footer), footer / copyright / credit (only in Header & Footer), section titles (each one only on its own page), products-on-home count (only in Home Page Settings > Product Showcase).
- Every text option in admin (about 160) was tested automatically: it appears on the customer website.

# v4.11.1 - fixes: banner fits phones, logo-left/name-centre header, editable leave box, admin menu in website order

# v4.11.0 - offers swipe banner, products page, safer backup/restore, back button

- **Swipe offers banner (top of the website):** every live offer is a themed slide (Diwali, Pongal, Christmas, Eid, Sale...). Customers swipe left/right (arrows + dots on computers); it also slides by itself. Tap = opens the offer. Admin > Display & Sizes > "Offers banner": on/off, auto-slide seconds, button on/off, height and text sizes. Each offer has "Also show in the swipe banner" (Offers & Festivals).
- **Products on the home page:** Admin > Display & Sizes (or Home Page Settings > Product Showcase) > "How many products to show" (0 = all). "View All Products" opens a full products page (search + category filter); Back returns to the normal page.
- **Backup & Restore:** progress bar with % and a Cancel button for download and restore. Restore now takes every valid file in the ZIP, skips wrong/damaged files automatically (it never stops), picks the correct content file by itself and lists what was skipped.
- **Keep-awake:** "Reset counter to 0" button; the "${ka.minutes || 8}" text bug is fixed.
- **Shop name:** spelled **"Classix Home Needs"** everywhere (customer site, admin, saved data).
- **Admin loading screen** shows the shop logo.
- **Back button (website + admin):** closes the popup / photo / offer page / menu first, goes to the previous admin page with a slide effect, and never throws the visitor out - a "Leave?" box (Stay / Exit) appears instead.
- **More controls (Display & Sizes):** shop name size (English/Tamil), name wrap, language button, menu button, quick-menu pills, announcement text, all button sizes, product name/description/price, section headings, footer text.

# v4.10.1 - Visitor Stats upgrade (no location, Graph view)

- **Admin > Visitor Stats rebuilt.** Choose Today, Yesterday, 7 / 14 / 30 / 90 days, This month, All time, or **Pick dates** (any From-To, or tap a bar / use "See one day" to look at a single date). A "compare with the period before" switch shows ▲ / ▼ percentages.
- **Boxes (11 options):** summary numbers, day-by-day chart, New vs returning, Phone / computer, Browser, Where visitors came from (Google, Facebook, Instagram, WhatsApp / direct, or your own `?src=poster` links / QR codes), Website sections viewed, Top products, Top offers, Top gallery photos.
- **Graph view / List view:** one button switches every box between charts (line graph for days, round charts for the rest) and simple lists.
- **Customize this page:** tick / untick any box you do not want to see (saved in your browser).
- **Delete visitor data:** delete one day, everything before a date, the dates currently shown, or **ALL and start fresh from zero**. Products, offers and settings are never touched.
- **No location, no IP:** this version does not look up or store where a visitor is. Only counts are saved (no name, phone, IP).
- New counters start from the day you install this version (older days keep only their visitor and page-view counts).

# v4.9.3

- **Header on desktop / laptop / tablet**: shop logo + name are centred and fully visible; the Tamil|English button and the menu button sit in the right corner. Quick menu pills are centred below.

# v4.9.2

- **Photo viewer fixed**: tapping a photo in Shop Gallery, Offers or Products now always shows the WHOLE photo (tall phone screenshots, portrait and wide photos were cut off at the bottom before). Zoom, swipe and caption still work.

# v4.9.1

- **Admin search results** are now clear cards: bold title, a dashed line, then the page and section where the setting is (no more overlapping text).

# v4.9.0 additions

- **Supabase storage usage** (Admin > Backup & Security): used / free space in MB or GB with a progress bar, split into photos & PDFs, automatic backups, and settings/reviews. A coloured warning shows on the Dashboard and on that page at **70%, 85% and 95%** full. The limit defaults to 1 GB (Supabase free); on a paid plan set `SUPABASE_LIMIT_MB` in Render (e.g. 8192 for 8 GB). Free space with "Delete unused photos".
- **Header never overlaps**: if the full menu does not fit on a screen (laptop, desktop, big Tamil fonts), the site automatically switches to the compact menu (burger + quick pills). Works for Tamil and English on every screen size.
- **Full photos everywhere**: new defaults show the WHOLE photo (nothing cropped) for hero slider, products, gallery, offers and about. Admin > Display & Sizes > "Photo display - choose for each area": choose "Show the FULL photo" or "Fill the box (edges may be cropped)" separately for each area. Press Save, then Refresh Customer Website.

# v4.7.1 additions

- **Retail / Wholesale tags**: hidden on the website by default. Admin > Retail & Wholesale Settings > switch "Show Retail / Wholesale available" ON to show them. When OFF, the retail/wholesale fields also disappear from the product form.
- **Admin sliders** no longer change while scrolling: tap a slider once to unlock it ("unlocked - drag now"), then drag. It locks again after 8 seconds.
- **Website Text & Labels** now also covers the new offer texts and the remaining labels (every word on buttons, headings, forms, offers, reviews).
- Load test: 400 simultaneous visitors served with no failures.

# What's new in v4.7

- **PDF uploads now become real pictures.** When you upload a PDF (product, gallery, offer photos), every page is turned into a normal full picture in your browser (Mozilla pdf.js, bundled in `admin/pdfjs/`, Apache-2.0). No more PDF tile or blank preview. Up to 20 pages per PDF. PDFs uploaded earlier stay as they were - upload them again to convert.
- **Offers completely rebuilt** (customer website and admin). Old offers are converted automatically on first start (a backup is saved first).
  - Customer site: colourful themed offer cards (festival colours, discount seal, item thumbnails, special price + regular price, days left) and a new offer page with price ticket, live countdown, items list with quantity, photo gallery, details, terms and WhatsApp / Call buttons.
  - Admin > Offers: every part is editable - theme, badge, title, tagline (Tamil/English), special price, regular price, items (photo, name, qty, price, note), start/end dates, countdown on/off, banner + unlimited photos, details, terms, WhatsApp button, extra button. Newest offer on top, with move up/down/top.
  - Product-linked offer prices were removed (product cards now show only the normal price).

# Classix Home Needs – Website (customer site + separate admin)

Two separate parts that share one live data store:

| Part | Address | Notes |
|---|---|---|
| **Customer website** | `https://your-domain/` | Read-only. No admin links, buttons or code. |
| **Admin panel** | `https://your-domain/admin` | Login protected, not linked from the customer site. |

Every **Save** in the admin is written to the server immediately. The customer page is built fresh on every visit (never
cached), so **Refresh Customer Website** (or a normal browser refresh) shows the change.

## v2.3
- Exit in the "Leave the website?" box now leaves for real: back to the page before ours (Chrome home / new tab); if there is none, the tab is closed or replaced by a blank page. No "thank you" / stay screen of ours is shown any more.

## v2.3
- Hero: photo is clipped inside its box (no blank / half-covered strip); no parallax on touch screens.
- Running glow: up to 12 boxes at once and it keeps running while scrolling.
- Leave-website box: if there is no earlier page to go back to, a clear "Thank you! You have left" screen is shown (with "Open again" button) instead of staying on the shop.
- Laptop/PC mouse experience: soft light following the mouse, magnetic buttons, click ripple, shine sweep on product photos, icon wiggle, footer/menu hover moves. GPU-only; none of it runs on phones.

## v2.3
- Smoother: live blur-behind removed on touch screens / solid buttons, running-light glow holds still only while the page is being scrolled (resumes at once), fewer glows drawn at the same time, breathing buttons moved to the GPU. Every effect, animation and glow option is still there.
- Deploy: Dockerfile, .dockerignore, .gitignore and a pre-deploy checklist added (DEPLOY.md section 3).
- Verified: all 20 admin tabs open without errors; a change saved in Admin appears on the customer site live.

## v2.3
- Back button: from any section goes only to the top (#home); 2nd Back = leave popup. No more jumping through old sections.
- Products: English-only bold names/details, smoother product section.
- Button colours re-matched to the shop palette (brown/gold/cream); new Admin > Display & Sizes > "Button colours" to change them.

## v2.3
- 7 main categories (Utensils, Plastic, Kitchenware, Gift, Toys, Stationery, Fancy) with ~70 starter products (edit prices/names in Admin).
- Every button now has a colour (hero "Contact Us", outline, nav, option buttons) + hover/press animations (GPU-smooth).
- URL follows scroll/clicks (#home, #gallery, #about...). Back #1 -> top (#home), Back #2 -> leave popup.

## 1. Run on a computer

Needs **Node.js 18 or newer**. Nothing to install.

```
cd classix-home-needs
npm start
```

Open `http://localhost:3000/` (customer) and `http://localhost:3000/admin` (admin).

## 2. Admin login

Sign in with the **username** and **one password**. There are **two passwords and either one works** (Password 1 *or*
Password 2). The first start creates the login with the default username and the two default passwords you were given.

Change them any time: **Admin → Backup & Security → Change admin login**. Enter one current password, then the new
username and/or new Password 1 / Password 2 (leave a box empty to keep it). Each password needs 8+ characters with letters
and numbers, and the two must be different.

* Passwords are stored only as **scrypt hashes** in `data/admin.json`; no password is written in the website or admin code.
* The session cookie is `HttpOnly`, `SameSite=Strict`, limited to the admin path, `Secure` on HTTPS, and ends when the browser closes.
* Opening or reloading the admin page asks for the login again (`ADMIN_REAUTH_ON_LOAD`). **Refresh Admin Panel** reloads data without logging out.
* The admin locks itself after 20 idle minutes (`ADMIN_IDLE_MINUTES`).
* Login is rate limited (5 wrong tries per address → 15 minute pause). Every write needs the session cookie and a same-origin header. The admin page has a strict Content-Security-Policy.

The login can only be changed after signing in. Keep your passwords safe. If they are ever lost, the person who controls
the server can stop it, delete the file `admin.json` in the data folder and start it again: the default username and
passwords are created again (products, photos and reviews are not touched).

## 3. Customer reviews

* The website shows an average star rating, the reviews and a **Write a review** button. Customers give a name, 1–5 stars and a message (10–800 characters, no links).
* New reviews are **not public** until you approve them: Admin → **Customer Reviews** (a number badge shows waiting ones). You can **edit** name, stars, text and date, write a **reply** shown under the review, **publish**, **hide**, **feature** (show first), **delete**, or add a review yourself.
* Settings on that page: turn the review form off, or publish new reviews immediately (not recommended).
* Spam protection: hidden trap field, minimum fill-in time, max 3 reviews per hour per visitor, HTML removed.
* Stored in `data/reviews.json`, included in the full ZIP backup/restore. All wording is editable in Website Text & Labels → Customer reviews.

## 4. Settings (environment variables, all optional)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Port to listen on |
| `ADMIN_PATH` | `/admin` | Address of the admin panel, e.g. `/owner-panel` |
| `DATA_DIR` | `./data` | Content, photos, backups, stats, reviews and the password hashes |
| `NODE_ENV` | – | `production` on a live host |
| `TRUST_PROXY` | – | `1` behind a proxy that serves HTTPS (Render, Nginx, Cloudflare) |
| `FORCE_HTTPS` | – | `1` redirects http→https and sends HSTS (use with `TRUST_PROXY=1`) |
| `PUBLIC_URL` | – | Public address, e.g. `https://www.myshop.com` (used by *Refresh Customer Website* when admin and site are on different domains) |
| `ADMIN_IDLE_MINUTES` | `20` | Auto-lock after this many idle minutes |
| `ADMIN_REAUTH_ON_LOAD` | on | `0` keeps the login when the admin page is reloaded |
| `STATS_TZ_OFFSET_MIN` | `330` | Time zone for visitor days (330 = India) |

Health check address for hosts: `/healthz`.

## 5. Hosting on Render (step by step)

Saving needs a server **and a disk that survives restarts**. Render **free** plans erase files on every restart, which
would delete products, photos and reviews – use a **paid web service with a Disk**.

1. Put the project files in a GitHub repository (files at the repository root).
2. Render → **New → Web Service** → pick the repository. Runtime **Node**, Build Command `echo ok`, Start Command `node server.js`. (Or **New → Blueprint** to use the included `render.yaml`.)
3. **Disks → Add Disk**: mount path `/var/data`.
4. **Environment**: `DATA_DIR=/var/data`, `NODE_ENV=production`, `TRUST_PROXY=1`, `FORCE_HTTPS=1`, optionally `PUBLIC_URL=https://your-domain`.
5. Deploy. Open `/healthz` (shows ok), then `/admin` and sign in. Change the login in Backup & Security.
6. Custom domain: Settings → Custom Domains (HTTPS is automatic).

**Updating later:** download a full backup (Backup & Security), replace the code files in the repository (never touch the
disk), commit and push – Render redeploys, your data stays on the disk.

Other Node.js hosts (VPS, Railway, cPanel "Setup Node.js App") work the same way: run `node server.js`, keep `DATA_DIR`
on persistent storage, serve over HTTPS. Do not cache the HTML of `/` in a CDN, and run a single server instance.

## 6. What the admin controls

Everything on the customer website is editable: Products · Price List · Categories · Offers & Festivals · Customer
Reviews · Home Page Settings (hero, section titles, showcase, why-us, about, reviews, footer & chat) · Header & Footer
(call button, language switch, "Website created by", creator name/phone, copyright, GSTIN) · Display & Sizes ·
Typography Settings (fonts, sizes, spacing with live preview) · Visitor Stats · Menu & Sections · Website Text & Labels
(every button, heading and message in Tamil and English) · Gallery Management · Retail & Wholesale · Contact (phones,
email, address, map, country code) · Store (logo, name, tagline) · Social Media (incl. WhatsApp group link) · Backup &
Security (login, full ZIP backup/restore, JSON export/import, automatic backups).

All phone numbers are tap-to-call (`tel:`), emails are `mailto:`, and WhatsApp buttons open your chat or group link.

## 7. What is where

```
server.js        the server (no dependencies)
lib/             typography rules + built-in default login (hashes only)
public/          customer site (index.html, assets/site.js, site.css)
admin/           admin panel (served only on the admin address)
seed/            starter content + photos, used once on first start
render.yaml      optional Render blueprint
.env.example     list of settings
data/            created automatically: content.json, reviews.json, uploads/, backups/, stats.json, admin.json
```

Visitor counting is anonymous (a random id kept in the visitor's browser, stored only as a hash); bots are ignored.


## v4.2 notes
* Photo upload accepts **HEIC, JPEG, PNG** (converted to JPEG/PNG on the device). Apple devices read HEIC natively. For Android browsers that cannot read HEIC, put the file `heic2any.min.js` (from the open-source heic2any project) into the `admin/` folder; the admin loads it automatically. Otherwise use the Camera button or set the camera to "Most Compatible".
* Admin: password show/hide eye, category item count on/off, per-item on/off switches, WhatsApp button side/size/height/auto-hide controls.
* Save errors: double taps and stale versions no longer show the red "changed somewhere else" popup; popups are now full-width and readable.

## v4.4 notes
* Offer details page now follows the blueprint (banner, products-included pill, numbered names, total products, special price, Close). Unlimited offer/product photos.
* Admin: sliders, number boxes and drop-downs change only after a double tap/click; dashboard opens with Visitor statistics first.
* Uploads read the file itself (JPEG, PNG, WebP, GIF, HEIC where the browser supports it, PDF); errors stay visible.

## v4.5 notes
* Offer page editor: add / edit / delete products (name Tamil + English, photo), total count, special price, banner, descriptions.
* WhatsApp button shows on the home page only. Loading-screen logo is shown complete (no cropping) and the screen always disappears.
* Uploads: JPG/PNG/HEIC/PDF, 5 MB per file, progress bar, Retry/Skip. See DEPLOY.md for going live.

## What is new in v4.6
* Admin drop-downs, sliders and number boxes work with one tap (the old double-tap lock is gone).
* HEIC photos are converted on the server (`lib/heic.js`, libheif WebAssembly in `vendor/`, LGPL-3.0; jpeg-js encoder). No npm install needed. PDFs show a PDF tile in the admin and open in a new tab on the website.
* Photos/photos-in-bulk upload 3 at a time and are shrunk on the phone first.
* New default logo (transparent PNG): `seed/uploads/classix-logo.png`. Remove the logo in Store Settings to return to it.
* Newest first: new offers, gallery photos, comments and customer reviews appear first. Use ⤒ ↑ ↓ in the admin to change the order. On first start the existing offers and gallery are reversed once (a backup `content-before-upgrade-*.json` is saved).
* Customer reviews: 1–500 letters with a live counter, new attractive form.
* Offer page shows product names, total count and the exact special price you type. Each offer has a 👁 Preview button.
* Speed: files cached for a year, Brotli/gzip cached, fewer fonts, lighter animations on phones.
