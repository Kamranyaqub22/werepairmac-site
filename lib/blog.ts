import { NINTENDO_SWITCH_IMAGE, XBOX_CONSOLE_IMAGE } from '@/lib/consoleImages';
import { hashSlug } from '@/lib/hash';
import { getService } from '@/lib/services';
import { MAX_PREMIUM_SCREEN_PRICE } from '@/lib/screenPrices';
import { LABOUR_RATE } from '@/lib/quotes';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  /**
   * Short form of `title` used for the <title> tag only, for the posts whose
   * headline runs past the ~60 chars a SERP shows. The blog route sets the
   * title as `absolute`, so there is no " | We Repair Mac" suffix to budget
   * for and the whole 60 belongs to the hook. Omit it when `title` already
   * fits; it falls back to `title`.
   */
  metaTitle?: string;
  excerpt: string;
  category: string;
  serviceSlug: string;
  /** Service the "Need help?" box links to, when a closer match exists. Tagging and related posts still use serviceSlug. */
  ctaServiceSlug?: string;
  image: string;
  readingTime: number;
  publishedAt: string;
  /** ISO date of the last substantive edit; falls back to publishedAt. */
  updatedAt?: string;
  sections: BlogSection[];
}

interface BlogBlueprint {
  slug: string;
  title: string;
  /** See BlogPost.metaTitle — short SERP title, <= 60 chars, no brand suffix. */
  metaTitle?: string;
  /**
   * Explicit publication date, ISO. Set this on every new post.
   *
   * Without it the date is derived from the post's index in the array below —
   * BLOG_START_DATE + index × BLOG_CADENCE_DAYS — which was fine while the
   * array was written in one sitting but backdates anything appended later. The
   * four posts added in August 2026 were stamped 15 July to 5 August and all
   * went live the moment they were committed, and index 22 onwards would land
   * further into the past with every post added. The first 22 entries keep the
   * derived dates because those URLs are indexed and their dates are public;
   * re-dating them now would be a change Google can see and nothing gains by it.
   *
   * Two things to know before setting a date in the FUTURE:
   *
   * 1. A future post does not publish itself. `/blog` and `/blog/[slug]` carry
   *    revalidate = 86400 and will pick it up within a day, but the sitemap, the
   *    homepage and every service, town and combo page are fully static — they
   *    only gain the post on the next deploy. Since the point of a post is
   *    usually the link from its service page, a scheduled post that nobody
   *    deploys for is close to unpublished. Schedule only if you will deploy on
   *    the date; otherwise date it today and push.
   * 2. Growing the live pool re-rolls getRotatedBlogPosts on all 202 town and
   *    combo pages, which moves their uniqueness scores. Publishing a batch in
   *    one deploy costs one re-roll; dripping six posts costs six.
   *
   * Appended posts only. Inserting a blueprint above the 22 dateless ones
   * shifts their indices and silently re-dates already-indexed URLs.
   */
  publishedAt?: string;
  /** ISO date of the last substantive edit; falls back to publishedAt. */
  updatedAt?: string;
  excerpt: string;
  category: string;
  serviceSlug: string;
  /** Service the "Need help?" box links to, when a closer match exists. Tagging and related posts still use serviceSlug. */
  ctaServiceSlug?: string;
  image: string;
  readingTime: number;
  firstResponse: string;
  whySpeedMatters: string;
  quickChecks: string[];
  engineerChecks: string[];
  preventionTips: string[];
  /**
   * Fault-specific H2s for the three body sections. Every post previously shared
   * the same three generic headings, which made 20 hand-written posts read as one
   * template to a crawler. Falls back to the generic set when absent.
   */
  sectionHeadings?: [string, string, string];
  /** Lead paragraph for the diagnosis section. Generic fallback if absent. */
  diagnosisIntro?: string;
  /** Lead paragraph for the prevention section. Generic fallback if absent. */
  preventionIntro?: string;
}

const FALLBACK_SECTION_HEADINGS: [string, string, string] = [
  'What to do first',
  'What we usually check on-site',
  'How to reduce the chance of a repeat fault',
];

const FALLBACK_DIAGNOSIS_INTRO =
  'A good repair visit should narrow the fault down quickly, explain what has failed, and tell you whether the problem is economical to repair before unnecessary work starts.';

const FALLBACK_PREVENTION_INTRO =
  'Even when the immediate problem is fixed, a few simple habits can help keep the same issue from returning.';

const BLOG_START_DATE = new Date('2026-03-11T09:00:00.000Z');
const BLOG_CADENCE_DAYS = 7;
const BLOG_CADENCE_MS = BLOG_CADENCE_DAYS * 24 * 60 * 60 * 1000;

const BLOG_BLUEPRINTS: BlogBlueprint[] = [
  {
    slug: 'macbook-wont-turn-on-london-guide',
    title: 'MacBook Won’t Turn On? What To Check Before You Panic',
    updatedAt: '2026-08-31',
    excerpt: 'A dead MacBook does not always mean a dead logic board. These are the first checks worth making before you assume the worst.',
    category: 'MacBook Repair',
    serviceSlug: 'macbook-repair-london',
    image: '/images/albert-vinas-F3t-AzyTbyU-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'When a MacBook appears completely dead, the most helpful first step is to slow down and rule out the common faults. We regularly see machines that only need a charging reset, a cleaned USB-C port, or a battery diagnosis rather than a major repair.',
    whySpeedMatters: 'Repeatedly forcing a dead MacBook to power on can hide the real fault and, in liquid-damage cases, can make corrosion spread further across the board.',
    quickChecks: [
      'Try a known-good charger and cable, ideally one that works with another MacBook.',
      'Inspect the USB-C or MagSafe port for lint, bent pins, or signs of burning.',
      'Leave it on charge for at least 20 minutes before testing again.',
      'Disconnect docks, external drives, and accessories before another startup attempt.',
    ],
    engineerChecks: [
      'Battery health and charging negotiation on the board.',
      'Current draw readings to see whether the machine is waking correctly.',
      'Signs of liquid ingress near the keyboard, ports, or logic board.',
      'Screen and backlight behaviour in case the Mac is on but not displaying.',
    ],
    preventionTips: [
      'Do not keep swapping random third-party chargers in and out.',
      'Back up important files regularly so a no-power fault stays inconvenient rather than catastrophic.',
      'If the device recently got wet, stop testing it and get it inspected properly.',
    ],
    sectionHeadings: [
      'Before you assume the logic board has gone',
      'How we tell a power fault from a display fault',
      'Keeping a Mac powering on reliably',
    ],
    diagnosisIntro:
      'A no-power MacBook needs the fault narrowed to one of three places — the charging path, the battery, or the board itself — before any part is ordered. That is what the first twenty minutes of a visit are for.',
    preventionIntro:
      'Most of the dead MacBooks we collect had been giving smaller warnings for weeks. These habits keep those warnings from becoming a machine that will not start.',
  },
  {
    slug: 'macbook-battery-draining-fast-london',
    title: 'MacBook Battery Draining Fast? The Signs It Is Time For Replacement',
    metaTitle: 'MacBook Battery Draining Fast? Signs It Needs Replacing',
    updatedAt: '2026-08-31',
    excerpt: 'Fast battery drain, random shutdowns, and service warnings usually follow a pattern. Here is what to watch for.',
    category: 'Battery Replacement',
    serviceSlug: 'macbook-battery-replacement-london',
    image: '/images/zoshua-colah-HEIeRujWthM-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'MacBook batteries usually fail gradually before they fail dramatically. If your battery percentage drops in chunks, the machine dies at 20 to 30 percent, or it only behaves properly on charge, the battery is often the real bottleneck.',
    whySpeedMatters: 'A worn battery can swell, distort the trackpad, and put pressure on the case. Catching it early is cheaper and safer than waiting for the machine to become unstable.',
    quickChecks: [
      'Check for a “Service Recommended” warning in macOS battery settings.',
      'Notice whether the Mac runs significantly slower when unplugged.',
      'Look for uneven gaps around the trackpad or bottom case.',
      'Track whether battery life has fallen suddenly rather than gradually.',
    ],
    engineerChecks: [
      'Cycle count and full-charge capacity compared with the original design.',
      'Battery temperature and charging behaviour under load.',
      'Any board-level charging issues that may be imitating a bad battery.',
      'Physical signs of swelling or pressure inside the chassis.',
    ],
    preventionTips: [
      'Avoid leaving the MacBook at 100 percent on charge for weeks at a time.',
      'Use reputable chargers that negotiate power correctly.',
      'Do not ignore swelling, heat, or a lifting trackpad.',
    ],
    sectionHeadings: [
      'Reading the warning signs early',
      'How we confirm the battery is the bottleneck',
      'Getting more life out of the next battery',
    ],
    diagnosisIntro:
      'Fast drain can come from a worn cell, a charging circuit that is no longer negotiating properly, or software holding the machine awake. Cycle count alone does not settle it, so we measure rather than guess.',
    preventionIntro:
      'A replacement battery lasts considerably longer when it is not held at full charge and high temperature for months at a time.',
  },
  {
    slug: 'macbook-screen-lines-flicker-repair-advice',
    title: 'Lines, Flicker, or Black Screen on a MacBook: What It Usually Means',
    metaTitle: 'MacBook Screen Lines or Flicker? What It Usually Means',
    updatedAt: '2026-08-31',
    excerpt: 'Display faults are not all the same. Some point to panel damage, some to flex cables, and some to board issues.',
    category: 'Screen Repair',
    serviceSlug: 'macbook-screen-repair-london',
    image: '/images/revendo-DnLhg2eiozc-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'A MacBook screen fault can look dramatic while still being straightforward to diagnose. Vertical lines, dim backlights, intermittent flicker, and a fully black panel each point toward a different part of the display system.',
    whySpeedMatters: 'Continued use with a failing screen cable or cracked panel can make the damage spread and makes data access harder if the display fails completely.',
    quickChecks: [
      'Test whether the Mac works correctly on an external monitor.',
      'Notice if the picture changes when the lid angle moves.',
      'Check for impact marks, pressure spots, or hairline cracks near the bezel.',
      'Listen for startup chime, keyboard backlight, or fan activity even when the screen stays black.',
    ],
    engineerChecks: [
      'Panel integrity, backlight function, and cable continuity.',
      'Whether the graphics system is outputting normally to external displays.',
      'Signs of hinge stress or liquid contamination around the display connector.',
      'Whether the issue is isolated to the screen assembly or the logic board.',
    ],
    preventionTips: [
      'Do not close anything between the keyboard and display.',
      'Avoid lifting the laptop by one corner of the screen.',
      'Use a padded sleeve when travelling with the machine.',
    ],
    sectionHeadings: [
      'Working out which part of the display failed',
      'How we isolate panel, cable or board',
      'Protecting the display and its hinge cable',
    ],
    diagnosisIntro:
      'Lines, flicker and a fully black panel each implicate a different component. An external monitor answers the biggest question in about a minute, and the rest follows from there.',
    preventionIntro:
      'Display flex cables fail from repeated bending and pressure far more often than from a single accident.',
  },
  {
    slug: 'water-damaged-laptop-first-steps',
    title: 'Spilled Water On a Laptop? The First 30 Minutes Matter Most',
    metaTitle: 'Water-Damaged Laptop? The First 30 Minutes Matter Most',
    updatedAt: '2026-08-31',
    excerpt: 'The best decision after a spill is usually what you stop doing. Here is the safest response after liquid gets into a laptop.',
    category: 'Water Damage',
    serviceSlug: 'water-damage-repair-london',
    image: '/images/revendo-7x0dGJqbfgk-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Liquid-damage jobs become much harder when the laptop is left switched on, recharged immediately, or “tested one more time”. Fast action matters because liquid keeps travelling long after the original spill.',
    whySpeedMatters: 'Corrosion starts quickly and can turn a recoverable keyboard or charging issue into a multi-part board repair or data-recovery job.',
    quickChecks: [
      'Power the device off immediately if it is still on.',
      'Disconnect the charger and every accessory right away.',
      'Turn the machine so excess liquid can drain away from the board.',
      'Do not use rice, a hairdryer, or repeated power-on tests.',
    ],
    engineerChecks: [
      'The exact path the liquid took through the board and connectors.',
      'Corrosion under shields, ports, battery connections, and keyboard layers.',
      'Whether the storage is safe and whether data backup should come first.',
      'Which parts need cleaning, rework, or replacement before power-up.',
    ],
    preventionTips: [
      'Keep drinks behind the laptop rather than beside it.',
      'Back up business-critical data before there is ever an accident.',
      'Treat sugary drinks, coffee, and alcohol spills as especially urgent.',
    ],
    sectionHeadings: [
      'The first thirty minutes after a spill',
      'What a liquid-damage inspection involves',
      'Limiting the damage if it happens again',
    ],
    diagnosisIntro:
      'Liquid damage is a cleaning and corrosion job before it is a parts job. The inspection decides how far the liquid travelled and what can still be saved.',
    preventionIntro:
      'Spills happen. What changes the outcome is how quickly the machine is powered down and how it is positioned afterwards.',
  },
  {
    slug: 'slow-laptop-home-office-checklist',
    title: 'Slow Laptop At Home Or Work? Start With This Practical Checklist',
    metaTitle: 'Slow Laptop? Start With This Practical Checklist',
    updatedAt: '2026-08-31',
    excerpt: 'A sluggish laptop is usually a combination of storage, heat, startup apps, and age rather than one single problem.',
    category: 'Laptop Repair',
    serviceSlug: 'laptop-repair-london',
    image: '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'When a laptop feels “old”, the cause is often measurable. Startup bloat, overheating, a failing SSD, low memory, and Windows corruption can all make the machine crawl long before it is truly beyond repair.',
    whySpeedMatters: 'Performance faults often arrive before bigger failures. A slow drive today can become a no-boot laptop next week, especially if it is already throwing read errors.',
    quickChecks: [
      'Restart the machine and compare performance before and after startup apps load.',
      'Check free storage space, especially if the drive is almost full.',
      'Listen for fan noise or feel for unusual heat around the base.',
      'Note whether slowness is constant or only happens in certain apps.',
    ],
    engineerChecks: [
      'SSD health, SMART warnings, and file-system errors.',
      'Thermal performance, dust buildup, and fan condition.',
      'Memory pressure, background processes, and startup load.',
      'Whether a clean OS repair, SSD swap, or RAM upgrade will give the biggest improvement.',
    ],
    preventionTips: [
      'Keep at least 15 to 20 percent of storage free where possible.',
      'Install updates deliberately rather than ignoring them for months.',
      'Do not let laptops run blocked on soft bedding or carpets.',
    ],
    sectionHeadings: [
      'Quick wins worth trying this afternoon',
      'What we look at when a laptop is genuinely slow',
      'Keeping a working laptop quick',
    ],
    diagnosisIntro:
      'A slow laptop is usually several small problems stacked together — a full drive, thermal throttling, and too much launching at startup. We measure each one rather than reinstalling and hoping.',
    preventionIntro:
      'Most of the speed a laptop loses over two or three years is recoverable with maintenance rather than replacement.',
  },
  {
    slug: 'data-recovery-from-dead-drive-expectations',
    title: 'Data Recovery From a Dead Drive: What To Expect',
    updatedAt: '2026-08-31',
    excerpt: 'If your drive has failed, the right first move is not always to keep plugging it in. Here is what usually helps most.',
    category: 'Data Recovery',
    serviceSlug: 'data-recovery-london',
    image: '/images/samsung-memory-QTW80j6ZK4c-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Data recovery is as much about avoiding extra damage as it is about extracting files. Clicking hard drives, disappearing SSDs, and formatted external drives all need different handling from the start.',
    whySpeedMatters: 'Repeated reconnects, scan attempts, and DIY utilities can worsen physical failure or overwrite recoverable data.',
    quickChecks: [
      'Stop using the drive as soon as missing files or strange noises appear.',
      'Write down whether the issue followed a drop, deletion, formatting, or sudden power loss.',
      'Avoid installing recovery software onto the same drive you are trying to recover.',
      'If the drive clicks or disappears intermittently, do not keep power-cycling it.',
    ],
    engineerChecks: [
      'Whether the failure is logical, electrical, firmware-related, or physical.',
      'How safely the drive can be imaged before file recovery starts.',
      'Whether donor parts or specialist board work are needed.',
      'Which files are the highest priority if time or drive health is limited.',
    ],
    preventionTips: [
      'Keep two copies of critical files and one off-site or cloud copy.',
      'Replace backup drives that are ageing or intermittently disconnecting.',
      'Do not wait for clicking or mounting failures before reviewing backups.',
    ],
    sectionHeadings: [
      'What to do the moment a drive fails',
      'How a recovery attempt actually proceeds',
      'Making the next failure a non-event',
    ],
    diagnosisIntro:
      'Recovery odds are set largely by what happens in the first hour. Powering a failing drive on repeatedly is the most common way a recoverable disk becomes an unrecoverable one.',
    preventionIntro:
      'Recovery is always more expensive and less certain than a backup that already ran last night.',
  },
  {
    slug: 'gaming-pc-keeps-crashing-during-games',
    title: 'Gaming PC Crashing During Games? The Fault Is Usually Small',
    updatedAt: '2026-08-31',
    excerpt: 'Game crashes can come from heat, RAM instability, GPU faults, power issues, or corrupt drivers. The trick is isolating them properly.',
    category: 'Gaming PC Repair',
    serviceSlug: 'gaming-pc-repair-london',
    image: '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Gaming PC failures often look random, but the pattern matters. Crashing only in certain titles, black-screening under GPU load, or rebooting after 20 minutes of play all point in different directions.',
    whySpeedMatters: 'Ignoring intermittent crashes can eventually damage Windows installs, corrupt game files, and hide failing hardware behind driver noise.',
    quickChecks: [
      'Note whether the PC crashes to desktop, blue-screens, or powers off entirely.',
      'Check temperatures during gaming rather than at idle.',
      'Return any recent overclocks to stock settings before more testing.',
      'Pay attention to whether the issue started after a driver, BIOS, or hardware change.',
    ],
    engineerChecks: [
      'GPU stability under load and signs of overheating or VRAM issues.',
      'RAM errors, XMP instability, and motherboard compatibility quirks.',
      'Power-supply behaviour when the system spikes under gaming load.',
      'Whether airflow, paste, or cooling hardware needs attention.',
    ],
    preventionTips: [
      'Keep dust out of front filters, radiators, and GPU fans.',
      'Make one hardware change at a time so faults stay traceable.',
      'Do not chase unstable benchmark scores with unsafe voltage tweaks.',
    ],
    sectionHeadings: [
      'Narrowing down a mid-game crash',
      'How we isolate heat, memory and power',
      'Keeping a stable machine stable',
    ],
    diagnosisIntro:
      'Crashes that only happen under load point at heat, power delivery or memory instability. Working out which one means stressing each subsystem separately rather than all at once.',
    preventionIntro:
      'Most gaming PCs that start crashing after two years are telling you about dust and dried thermal paste, not a failing component.',
  },
  {
    slug: 'virus-or-popups-on-your-computer-what-now',
    title: 'Virus Warnings, Redirects, Or Pop-Ups? What To Do Next',
    updatedAt: '2026-08-31',
    excerpt: 'Not every scary pop-up is real, but every compromised machine deserves a careful cleanup and password review.',
    category: 'Virus Removal',
    serviceSlug: 'virus-removal-london',
    image: '/images/zoshua-colah-HEIeRujWthM-unsplash-2.jpg',
    readingTime: 4,
    firstResponse: 'A browser hijack or malware infection usually reveals itself through intrusive pop-ups, fake support warnings, slow performance, or unauthorised logins. The safest response is controlled cleanup, not random clicking.',
    whySpeedMatters: 'The longer a compromised machine stays online, the more chance there is of stolen passwords, browser session theft, and wider account compromise.',
    quickChecks: [
      'Disconnect from the internet if you suspect active malware or ransomware.',
      'Do not call phone numbers shown in fake security pop-ups.',
      'Take note of which accounts were used on the device recently.',
      'If files are encrypted or inaccessible, stop experimenting before recovery options are narrowed.',
    ],
    engineerChecks: [
      'Malicious startup items, browser extensions, and persistence mechanisms.',
      'Credential theft risk across browsers, email, and saved logins.',
      'Whether the infection is isolated or part of a deeper operating-system compromise.',
      'Post-cleanup security hardening so the same issue does not return.',
    ],
    preventionTips: [
      'Use a password manager and unique passwords everywhere.',
      'Keep browsers and operating systems up to date.',
      'Treat urgent warning banners and “call Microsoft/Apple now” prompts as suspicious.',
    ],
    sectionHeadings: [
      'What to do before clicking anything else',
      'How we clean a compromised machine',
      'Staying out of trouble afterwards',
    ],
    diagnosisIntro:
      'A cleanup is only half the work. The other half is establishing what the malware had access to, so you know which passwords and accounts genuinely need attention.',
    preventionIntro:
      'Nearly every infection we clean arrived through a browser prompt, a fake update, or a password reused from somewhere else.',
  },
  {
    slug: 'ps5-hdmi-port-no-signal-repair-guide',
    title: 'PS5 No Signal? Broken HDMI Port Symptoms To Look For',
    updatedAt: '2026-08-31',
    excerpt: 'If a PS5 powers on but shows no picture, the HDMI port is one of the first things worth checking.',
    category: 'PlayStation Repair',
    serviceSlug: 'playstation-repair-london',
    image: XBOX_CONSOLE_IMAGE,
    readingTime: 4,
    firstResponse: 'A PS5 that lights up normally but gives no image on the TV often has a damaged HDMI port, especially if the console has been moved while a cable was still plugged in.',
    whySpeedMatters: 'A damaged port can lift pads from the board if it keeps getting used, turning a clean repair into a more involved board rebuild.',
    quickChecks: [
      'Try another HDMI cable and another TV input first.',
      'Inspect the port carefully for bent pins or a loose inner tongue.',
      'Notice whether the console still responds to controller sync or startup sounds.',
      'Avoid forcing the cable if it no longer inserts smoothly.',
    ],
    engineerChecks: [
      'Condition of the HDMI port, pads, filters, and retimer area.',
      'Whether the fault is only the port or includes board-level video issues.',
      'Signs of impact damage near the rear I/O panel.',
      'Overall console thermals and dust levels while the unit is open.',
    ],
    preventionTips: [
      'Do not lift or slide the console by the HDMI cable.',
      'Give the rear ports enough clearance from walls and furniture.',
      'Use a stable shelf so the console is not tugging against the cable.',
    ],
    sectionHeadings: [
      'Ruling out the cable and the TV first',
      'How we confirm the port is the fault',
      'Keeping the new port intact',
    ],
    diagnosisIntro:
      'A no-signal PS5 is usually a bent pin or a lifted pad on the HDMI port. Confirming that before any board work starts avoids a micro-soldering job on a console that only needed a different cable.',
    preventionIntro:
      'HDMI ports fail from sideways force on a plugged-in cable far more often than from ordinary wear.',
  },
  {
    slug: 'gaming-console-overheating-what-causes-it',
    title: 'Gaming Console Overheating: What Usually Causes It',
    updatedAt: '2026-08-31',
    excerpt: 'Unexpected shutdowns, loud fans, and heat warnings are often a maintenance problem before they become a hardware failure.',
    category: 'Console Repair',
    serviceSlug: 'gaming-console-repair-london',
    image: XBOX_CONSOLE_IMAGE,
    readingTime: 4,
    firstResponse: 'Consoles overheat for the same reasons many computers do: blocked airflow, internal dust, failing fans, tired thermal material, or placement that traps hot air around the case.',
    whySpeedMatters: 'Persistent overheating shortens component life and can cause shutdown loops, storage errors, and long-term board stress.',
    quickChecks: [
      'Move the console into open space with clear vents on every side.',
      'Listen for unusual grinding, rattling, or fan surging.',
      'Check whether shutdowns happen only in demanding games.',
      'Feel whether hot air is actually exhausting or just building inside the unit.',
    ],
    engineerChecks: [
      'Fan condition, dust buildup, and vent obstruction.',
      'Thermal paste or liquid metal condition where relevant.',
      'Power-supply temperatures and airflow path integrity.',
      'Whether the fault is thermal alone or combined with board instability.',
    ],
    preventionTips: [
      'Do not keep consoles inside tightly closed TV cabinets.',
      'Clean external vents regularly and keep pets away from intake areas.',
      'If the fan suddenly becomes much louder, treat it as an early warning.',
    ],
    sectionHeadings: [
      'What overheating actually looks like',
      'What we find inside an overheating console',
      'Keeping a console running cool',
    ],
    diagnosisIntro:
      'Overheating is a maintenance problem before it becomes a hardware one. The question is whether the thermal system is blocked, dried out, or genuinely failing.',
    preventionIntro:
      'A console in a closed cabinet will overheat regardless of how clean it is inside.',
  },
  {
    slug: 'nintendo-switch-not-charging-usb-c-port-signs',
    title: 'Nintendo Switch Not Charging? The Port Is Not Always The Whole Story',
    metaTitle: 'Nintendo Switch Not Charging? It’s Not Always The Port',
    updatedAt: '2026-08-31',
    excerpt: 'Charging issues on a Switch can come from the USB-C port, the battery, the dock, or the charging circuit itself.',
    category: 'Console Repair',
    serviceSlug: 'gaming-console-repair-london',
    image: NINTENDO_SWITCH_IMAGE,
    readingTime: 5,
    firstResponse: 'A Nintendo Switch that charges intermittently or not at all needs careful diagnosis because the symptom can come from several different places, not just a visibly worn port.',
    whySpeedMatters: 'Charging faults tend to worsen with continued cable movement, and repeated forcing can damage the port or surrounding board pads.',
    quickChecks: [
      'Test with an official or known-good charger before assuming the console is at fault.',
      'Inspect the USB-C port for bent pins, looseness, or compacted debris.',
      'See whether the issue changes when using the dock versus direct charging.',
      'Avoid wiggling the cable aggressively to “find a position” that works.',
    ],
    engineerChecks: [
      'USB-C port integrity and board-level charging behaviour.',
      'Battery health and whether it is accepting charge correctly.',
      'Dock behaviour and accessory-related charging conflicts.',
      'Any liquid, impact, or prior repair damage around the charging circuit.',
    ],
    preventionTips: [
      'Dock and undock the Switch carefully rather than at an angle.',
      'Keep the port clear of lint from bags and fabric cases.',
      'Replace damaged charging cables early instead of compensating with pressure.',
    ],
    sectionHeadings: [
      'Telling a port fault from a battery fault',
      'How we test a Switch charging path',
      'Protecting the USB-C port',
    ],
    diagnosisIntro:
      'A Switch that will not charge has four candidates — the cable, the port, the battery, or the charging circuit on the board. The symptoms usually separate them before anything is opened.',
    preventionIntro:
      'USB-C ports on handhelds fail mechanically, from the cable being knocked while the console is docked or played.',
  },
  {
    slug: 'xbox-series-x-no-display-repair-advice',
    title: 'Xbox Series X No Display? The Most Common Causes',
    updatedAt: '2026-08-31',
    excerpt: 'A black screen on an Xbox can be a cable issue, HDMI damage, resolution confusion, or a deeper board fault.',
    category: 'Console Repair',
    serviceSlug: 'gaming-console-repair-london',
    image: XBOX_CONSOLE_IMAGE,
    readingTime: 4,
    firstResponse: 'If an Xbox powers up but gives no picture, it helps to separate simple video-path faults from hardware failures. HDMI ports, cables, TV handshakes, and board-level video problems can all look similar at first glance.',
    whySpeedMatters: 'Repeated plugging, unplugging, and forceful cable use can damage the port further if that is where the fault started.',
    quickChecks: [
      'Try a different HDMI cable and input before deeper troubleshooting.',
      'Inspect the port for looseness, bent pins, or signs of strain.',
      'Listen for normal startup sounds and controller connection behaviour.',
      'If the console was recently moved, treat physical port damage as a strong possibility.',
    ],
    engineerChecks: [
      'Port condition, solder joints, and video-path components.',
      'Whether the issue is display negotiation or true video failure.',
      'Any impact or overheating history that could affect the board.',
      'General thermal condition while the console is open for inspection.',
    ],
    preventionTips: [
      'Leave enough slack on HDMI cables so the port is not under tension.',
      'Avoid stacking hot devices directly on top of the console.',
      'Use stable shelving when consoles are connected to wall-mounted TVs.',
    ],
    sectionHeadings: [
      'Checking the simple causes first',
      'How we trace a no-display fault',
      'Avoiding a repeat',
    ],
    diagnosisIntro:
      'A black screen on an Xbox can be a resolution handshake, a cable, the HDMI port, or the board. Each is ruled out in order, cheapest first.',
    preventionIntro:
      'Most no-display faults we see trace back to the HDMI connection rather than the console itself.',
  },
  {
    slug: 'external-drive-not-showing-data-recovery-advice',
    title: 'External Drive Not Showing Up? How To Avoid Making Recovery Harder',
    metaTitle: 'External Drive Not Showing Up? Don’t Make It Worse',
    updatedAt: '2026-08-31',
    excerpt: 'A drive that suddenly disappears is not a good place for random trial-and-error. These first steps protect the best recovery options.',
    category: 'Data Recovery',
    serviceSlug: 'data-recovery-london',
    image: '/images/samsung-memory-QTW80j6ZK4c-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'External drives often fail in stages. They may disconnect intermittently, ask to be formatted, mount read-only, or vanish altogether. The safest response is to stop treating the drive like normal storage until the cause is understood.',
    whySpeedMatters: 'If the fault is developing physically or electrically, repeated reconnects and scan attempts can reduce the chances of a clean image and full file recovery.',
    quickChecks: [
      'Try a different cable before assuming the drive itself has failed.',
      'Listen for clicking, spinning down, or repeated reconnect sounds.',
      'Do not agree to format or repair the drive until important files are secure.',
      'If the drive has been dropped, handle it as a priority recovery case.',
    ],
    engineerChecks: [
      'Cable, enclosure, and port faults versus actual drive failure.',
      'Whether the file system is damaged or the hardware is unstable.',
      'How safely the drive can be cloned before file extraction begins.',
      'Which files should be prioritised if the drive health is poor.',
    ],
    preventionTips: [
      'Keep important drives backed up instead of relying on a single copy.',
      'Replace loose or unreliable USB cables before they cause bigger issues.',
      'Do not move external drives while they are actively in use.',
    ],
    sectionHeadings: [
      'Stop before you reformat anything',
      'How we approach a drive that will not mount',
      'Making your data harder to lose',
    ],
    diagnosisIntro:
      'A drive that has stopped mounting still usually holds everything on it. The work is reading it safely once, rather than repeatedly asking a failing device to try again.',
    preventionIntro:
      'One copy on one external drive is not a backup — it is a single point of failure with a handle on it.',
  },
  {
    slug: 'cracked-laptop-screen-repair-or-replace',
    title: 'Cracked Laptop Screen: Repair It Or Replace The Whole Laptop?',
    metaTitle: 'Cracked Laptop Screen: Repair Or Replace?',
    updatedAt: '2026-08-31',
    excerpt: 'A cracked display looks expensive, but the screen is often the only part that needs attention. The key is confirming the rest of the laptop is healthy.',
    category: 'Laptop Repair',
    serviceSlug: 'laptop-repair-london',
    image: '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'A damaged laptop screen does not automatically mean the entire laptop is finished. Many machines with cracked panels, ink spots, or broken hinges are otherwise in very good health and worth repairing.',
    whySpeedMatters: 'Continuing to open and close a laptop with hinge damage or exposed glass can worsen casing, cable, and webcam-area damage.',
    quickChecks: [
      'Test on an external monitor if possible to confirm the machine still boots normally.',
      'Look for frame separation or hinge resistance when opening the lid.',
      'Notice whether the image is only cracked or if the laptop also has no backlight.',
      'Avoid pressing on the panel, even lightly, once the glass is damaged.',
    ],
    engineerChecks: [
      'Panel type, resolution, and exact replacement compatibility.',
      'Condition of the hinge mounts and rear lid structure.',
      'Whether there is hidden damage to the display cable or webcam assembly.',
      'If repair cost still makes sense against the age and value of the machine.',
    ],
    preventionTips: [
      'Use a padded sleeve when carrying the laptop in a crowded bag.',
      'Do not pick the device up by the screen corner.',
      'Keep chargers, pens, and earbuds away from the keyboard before closing the lid.',
    ],
    sectionHeadings: [
      'Deciding whether the laptop is worth the screen',
      'What we check before quoting a screen',
      'Keeping the replacement intact',
    ],
    diagnosisIntro:
      'A screen quote only makes sense once the rest of the machine has been checked. Replacing a panel in a laptop with a failing battery and a full drive is rarely money well spent.',
    preventionIntro:
      'Most cracked panels we replace were cracked by pressure in a bag rather than by a drop.',
  },
  {
    slug: 'macbook-not-charging-port-or-battery',
    title: 'MacBook Not Charging? How To Tell Battery Faults From Port Faults',
    metaTitle: 'MacBook Not Charging? Battery Fault Or Port Fault?',
    updatedAt: '2026-08-31',
    excerpt: 'Charging problems can come from the battery, charger, USB-C ports, MagSafe, or the board itself. The symptoms usually leave clues.',
    category: 'MacBook Repair',
    serviceSlug: 'macbook-repair-london',
    image: '/images/zoshua-colah-HEIeRujWthM-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'A MacBook that charges only at certain angles, refuses to charge from one side, or keeps connecting and disconnecting does not always need the same repair. Ports, chargers, batteries, and board-level charging circuits all fail in different ways.',
    whySpeedMatters: 'Charging faults often worsen with continued stress on damaged ports, and ignoring them can leave you with a fully flat MacBook that is harder to diagnose under pressure.',
    quickChecks: [
      'Test every charging port individually if your model has more than one.',
      'Inspect the connector area for debris, scorching, or looseness.',
      'Try a known-good charger before assuming the laptop is at fault.',
      'Notice whether the battery percentage is dropping even while plugged in.',
    ],
    engineerChecks: [
      'Whether power negotiation is happening correctly through the port.',
      'Battery health, charging current, and behaviour under load.',
      'Port wear, liquid contamination, or board damage near the charging path.',
      'If the issue is isolated to a port assembly or needs board repair.',
    ],
    preventionTips: [
      'Avoid yanking chargers sideways when disconnecting.',
      'Keep charging ports clear of lint and dust from bags or sleeves.',
      'Replace damaged charging cables before they stress the connector further.',
    ],
    sectionHeadings: [
      'Separating a charger fault from a board fault',
      'How we test a MacBook charging path',
      'Charging habits that extend battery life',
    ],
    diagnosisIntro:
      'The symptom pattern usually says which part failed: intermittent charging points at the port or cable, while no charging at all points at the battery or the board.',
    preventionIntro:
      'Charging ports collect pocket lint and take strain from the angle of the cable — both are avoidable.',
  },
  {
    slug: 'ps4-disc-drive-not-reading-discs',
    title: 'PS4 Disc Drive Not Reading Discs? What Usually Fails',
    updatedAt: '2026-08-31',
    excerpt: 'Disc-read errors can come from the drive mechanism, rollers, laser issues, or software trouble. The symptom pattern helps narrow it down.',
    category: 'PlayStation Repair',
    serviceSlug: 'playstation-repair-london',
    image: '/images/revendo-DnLhg2eiozc-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'A PS4 disc drive can fail gradually. Some consoles stop accepting discs cleanly, others spin up and fail to read, and some eject unexpectedly after trying to load a game.',
    whySpeedMatters: 'Forcing discs into a struggling drive or repeatedly retrying can damage the mechanism further and turn a clean repair into a parts-heavy one.',
    quickChecks: [
      'Try more than one disc to rule out a damaged game disc first.',
      'Listen for whether the drive pulls the disc in smoothly or struggles.',
      'Notice if the console makes clicking, grinding, or repeated spin-up sounds.',
      'Do not force a disc in if the intake rollers are not taking it properly.',
    ],
    engineerChecks: [
      'Laser condition, drive alignment, and intake roller behaviour.',
      'Whether the fault is mechanical, optical, or related to system firmware.',
      'Any signs of dust buildup or previous opening damage inside the console.',
      'Overall thermal condition while the console is apart.',
    ],
    preventionTips: [
      'Keep consoles in dust-managed spaces with some airflow.',
      'Do not leave discs partly inserted or force them against resistance.',
      'Address odd drive noises early rather than waiting for complete failure.',
    ],
    sectionHeadings: [
      'What the noises tell you',
      'How we test a disc drive',
      'Keeping the drive reading reliably',
    ],
    diagnosisIntro:
      'Disc-read faults split cleanly between mechanical problems you can hear and laser problems you cannot. Which one it is decides whether the drive is worth repairing.',
    preventionIntro:
      'A level console with a clear path to the disc slot has noticeably fewer read problems.',
  },
  {
    slug: 'macbook-keyboard-keys-sticking-cleaning-guide',
    title: 'MacBook Keys Sticking? Why Air Dusters Usually Are Not Enough',
    metaTitle: 'MacBook Keys Sticking? Why Air Dusters Aren’t Enough',
    updatedAt: '2026-12-26',
    excerpt: 'A sticky MacBook keyboard often points to trapped crumbs or dried liquid underneath the butterfly or scissor mechanisms.',
    category: 'MacBook Repair',
    serviceSlug: 'macbook-repair-london',
    ctaServiceSlug: 'macbook-keyboard-replacement-london',
    image: '/images/albert-vinas-F3t-AzyTbyU-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'If your MacBook keys feel crunchy, repeat characters randomly, or refuse to press down cleanly, compressed air might just push the debris further back. It is important to know if you have a butterfly keyboard (2015-2019) or a newer scissor switch, as they require very different care.',
    whySpeedMatters: 'If the stickiness is from a liquid spill like coffee or juice, the longer it sits, the more likely the internal traces under the keycap will corrode, turning a quick clean into a full topcase swap.',
    quickChecks: [
      'Confirm whether multiple keys are failing or just an isolated key.',
      'Try holding the MacBook at an angle and using gentle compressed air.',
      'Avoid prying keys off unless you know the specific mechanism style.',
      'Test the keys in different applications to ensure it is not a software lag.'
    ],
    engineerChecks: [
      'Identify switch mechanism type and test keycap integrity.',
      'Look for signs of dried liquid ingress underneath the membrane.',
      'Clean contacts or replace broken hinge mechanisms safely without topcase replacement if possible.',
      'Check trackpad and battery swelling, which can mimic keyboard issues.'
    ],
    preventionTips: [
      'Use a keyboard cover only when the lid is open; remove it before closing.',
      'Avoid eating directly over the laptop.',
      'Wash hands before typing to prevent natural oil buildup.'
    ],
    sectionHeadings: [
      'Why compressed air often is not enough',
      'How we free a stuck key properly',
      'Keeping crumbs out of the keyboard',
    ],
    diagnosisIntro:
      'A sticking key is either debris under the mechanism or a failed butterfly or scissor clip. Blowing air at it tends to move the debris rather than remove it. If the mechanism has failed, see our <a href="/macbook-keyboard-replacement-london" class="text-brand font-semibold hover:underline">MacBook keyboard replacement</a> page for prices and what the repair involves.',
    preventionIntro:
      'Butterfly-era keyboards in particular are intolerant of anything falling between the keys.',
  },
  {
    slug: 'pc-making-loud-grinding-noise',
    title: 'PC Making a Loud Grinding Noise? Here Are The Prime Suspects',
    // Shown for "computer making grinding noise" / "pc fan grinding noise"
    // (Search Console, Jul–Oct 2026): 4.7k impressions at position ~7, 0.3% CTR.
    metaTitle: 'Computer Making a Grinding Noise? Fan or Hard Drive?',
    updatedAt: '2026-08-31',
    excerpt: 'A grinding noise from a computer almost always means a failing fan or a dying hard drive. How to tell which, and why to back up your files first.',
    category: 'Gaming PC Repair',
    serviceSlug: 'gaming-pc-repair-london',
    image: '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'Loud rattling or grinding noises from a PC tower indicate a moving part is hitting something or a bearing has failed. While it is alarming, shutting down the computer quickly can prevent further damage to cables or data.',
    whySpeedMatters: 'If the noise is a mechanical hard drive failing, continuing to run the PC can permanently gouge the platters and destroy your data. If it is a cooler fan failing, the CPU could quickly overheat.',
    quickChecks: [
      'Power off the system immediately and look inside for loose cables touching fans.',
      'Listen closely to determine if the sound comes from the power supply, graphics card, or front panel.',
      'Do a quick visual check for heavy dust buildup on cooling arrays.',
      'Backup data immediately if you still use a mechanical HDD and suspect it.'
    ],
    engineerChecks: [
      'Isolate each fan (case, processor, GPU, PSU) to identify the culprit.',
      'Check SMART status of all mechanical and solid-state drives.',
      'Secure loose wire routings away from rotating fans.',
      'Ensure the AIO water cooling pump has not run dry or failed.'
    ],
    preventionTips: [
      'Use zip-ties or velcro straps to cleanly route internal cables.',
      'Clean dust filters on your PC case every 3 to 6 months.',
      'Keep the PC elevated off carpet floors to reduce dust intake.'
    ],
    sectionHeadings: [
      'Identifying where the noise comes from',
      'How we trace a grinding noise',
      'Keeping a PC quiet',
    ],
    diagnosisIntro:
      'Grinding is mechanical, so it comes from one of the few parts that actually move: a fan, a pump, or a hard drive. Telling them apart is largely a matter of listening in the right place.',
    preventionIntro:
      'Fan bearings and hard drives both give plenty of audible warning before they fail outright.',
  },
  {
    slug: 'macbook-pro-overheating-fan-noise-fix',
    title: 'MacBook Pro Getting Too Hot? Why The Fans Are Spinning So Loud',
    metaTitle: 'MacBook Pro Overheating? Why The Fans Are So Loud',
    updatedAt: '2026-08-31',
    excerpt: 'Loud fans and a hot aluminum chassis can indicate thermal throttling. Here is how to keep your MacBook Pro cool.',
    category: 'MacBook Repair',
    serviceSlug: 'macbook-repair-london',
    image: '/images/zoshua-colah-HEIeRujWthM-unsplash-2.jpg',
    readingTime: 5,
    firstResponse: 'It is normal for a MacBook Pro to get warm during heavy tasks like video rendering or gaming, but if the fans are jet-engine loud while you are just browsing, there is an underlying thermal issue. The aluminum body acts as a heatsink, so heat is by design, but restriction is not.',
    whySpeedMatters: 'Chronic overheating will degrade your battery at an accelerated rate, and thermal throttling means you are getting worse performance than what you paid for.',
    quickChecks: [
      'Check Activity Monitor for background apps consuming 100% CPU.',
      'Make sure you are not using the MacBook on a bed or soft pillow that blocks vents.',
      'Reset the SMC (System Management Controller) on Intel Macs.',
      'Listen for a clicking sound from the fan, meaning a bearing might be damaged.'
    ],
    engineerChecks: [
      'Inspect the internal vents and fan blades for severe dust accumulation.',
      'Evaluate whether thermal paste on the CPU/GPU has dried and cracked.',
      'Check for malware or crypto-miners running invisibly in the background.',
      'Monitor temperature sensors for false readings.'
    ],
    preventionTips: [
      'Use the laptop on a hard, flat surface.',
      'Close dozens of unused browser tabs to reduce memory and CPU load.',
      'Schedule a professional internal cleaning once every two years.'
    ],
    sectionHeadings: [
      'What loud fans are actually telling you',
      'How we check the cooling system',
      'Keeping a MacBook Pro cool',
    ],
    diagnosisIntro:
      'Constant fan noise means the machine cannot shed heat fast enough. That is either a blocked airflow path, dried thermal paste, or software keeping the processor busy.',
    preventionIntro:
      'A MacBook Pro used on soft surfaces will run hot no matter how clean its internals are.',
  },
  {
    slug: 'macbook-trackpad-not-clicking',
    title: 'MacBook Trackpad Not Clicking Anymore? It Might Be Your Battery',
    metaTitle: 'MacBook Trackpad Not Clicking? It Might Be The Battery',
    updatedAt: '2026-08-31',
    excerpt: 'When a MacBook trackpad stops clicking or feels stuck, the trackpad itself is rarely at fault. It is usually the battery swelling underneath it.',
    category: 'MacBook Repair',
    serviceSlug: 'macbook-repair-london',
    image: '/images/albert-vinas-F3t-AzyTbyU-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'The trackpad in older MacBooks actually clicks mechanically, while modern MacBooks (2015 and newer) use haptic feedback. Regardless of the model, the battery sits directly underneath the trackpad. When lithium-ion batteries fail, they often expand and push up against the trackpad, stopping it from clicking.',
    whySpeedMatters: 'A swollen battery is a severe safety risk and a fire hazard. If it continues to expand, it can crack the trackpad glass and warp the aluminum chassis of your MacBook permanently.',
    quickChecks: [
      'Turn off "Tap to Click" in System Preferences to see if the physical click is truly gone.',
      'Look at the laptop from the side resting on a flat table—is the trackpad raised above the casing?',
      'Check the battery health status by holding the Option key and clicking the battery icon in the top right.',
      'Does the trackpad work normally if the bottom case is taken off?'
    ],
    engineerChecks: [
      'Safely execute a bottom chassis inspection for swollen battery cells.',
      'Check if the ribbon connecting the trackpad to the logic board has been damaged by the pressure.',
      'Assess haptic motor failure (Taptic Engine) versus physical battery pressure.',
      'Ensure accurate trackpad recalibration after battery replacement.'
    ],
    preventionTips: [
      'Do not keep your MacBook plugged in at 100% permanently.',
      'Do not expose the device to extreme temperatures.',
      'If you notice even a slight lift in the casing, get it checked immediately.'
    ],
    sectionHeadings: [
      'Why the trackpad is rarely the problem',
      'How we confirm a swollen battery',
      'Catching battery swelling early',
    ],
    diagnosisIntro:
      'A trackpad that will not click is usually being pushed from underneath by a swelling battery. Confirming that matters, because a swollen cell is a safety issue as well as a repair.',
    preventionIntro:
      'Swelling develops over months and gives visible warning long before it reaches the trackpad.',
  },
  {
    slug: 'why-are-my-games-lagging-suddenly-pc',
    title: 'PC Games Suddenly Lagging? Quick Solutions for Frame Drops',
    // Shown for "games suddenly lagging on pc" and close variants (Search
    // Console, Jul–Oct 2026): 14k impressions at position ~7 but 0.4% CTR.
    metaTitle: 'Games Suddenly Lagging on PC? Causes and Quick Fixes',
    updatedAt: '2026-08-31',
    excerpt: 'Games that lag all of a sudden usually come down to a bad update, a driver conflict or a PC running too hot. Here is how to tell which one it is.',
    category: 'Gaming PC Repair',
    serviceSlug: 'gaming-pc-repair-london',
    image: '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'If your games ran perfectly last week but are a stuttering mess today, hardware failure is unlikely the prime suspect. A sudden drop in frame rate normally points to a Windows update gone wrong, a driver conflict, or sudden thermal throttling.',
    whySpeedMatters: 'Frame drops can render competitive games unplayable, and if thermals are the underlying cause, playing through the lag is straining your graphics card and processor.',
    quickChecks: [
      'Make sure your monitor is plugged into the GPU, NOT the motherboard.',
      'Use Task Manager to check if an antivirus or background app is eating up your CPU.',
      'Make sure the game is not suddenly utilizing the integrated graphics rather than your dedicated GPU.',
      'Check if your system drive (C:) is 99% full, which causes extreme system hesitation.'
    ],
    engineerChecks: [
      'Monitor CPU & GPU utilization and thermals using specialized diagnostics.',
      'Clean install the latest Nvidia/AMD display drivers using Display Driver Uninstaller (DDU).',
      'Look for voltage irregularities or XMP profile disconnections in the BIOS.',
      'Reapply thermal paste or liquid metal if hardware throttling is detected.'
    ],
    preventionTips: [
      'Delay non-critical Windows updates to avoid buggy patches right before gaming.',
      'Do not install random "PC Optimizer" or "Game Booster" software.',
      'Keep your RAM running efficiently by maintaining your XMP profile.'
    ],
    sectionHeadings: [
      'When frame rates drop out of nowhere',
      'How we find the cause of sudden lag',
      'Keeping frame rates steady',
    ],
    diagnosisIntro:
      'Lag that appeared suddenly usually has a specific cause — a driver update, a background process, or thermal throttling that has only just crossed a threshold.',
    preventionIntro:
      'Frame-rate stability is mostly about heat and background load rather than raw hardware.',
  },
  {
    slug: 'spilled-water-on-keyboard-what-not-to-do',
    title: 'Spilled Water on Your Keyboard? Stop Doing These 3 Things',
    updatedAt: '2026-08-31',
    excerpt: 'When liquid touches electronics, the first few minutes dictate whether the device survives. Stop reaching for the rice bag.',
    category: 'Water Damage',
    serviceSlug: 'water-damage-repair-london',
    image: '/images/revendo-7x0dGJqbfgk-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'We see hundreds of water-damaged laptops, and the damage done by the user’s reaction is often worse than the water itself. A spill is an emergency, but rushing to turn the laptop on to see if it "still works" acts as the killing blow by shorting the motherboard.',
    whySpeedMatters: 'Corrosion begins the second water touches the copper and solder on your motherboard. Fast, correct actions will save the data and the laptop.',
    quickChecks: [
      'Instantly force shut down the laptop by holding the power button for 10 seconds or disconnecting the power supply.',
      'DO NOT put the laptop in rice! Rice does not absorb internal moisture fast enough and leaves starch dust inside.',
      'DO NOT use a hairdryer! The heat will melt the delicate plastics of the keyboard.',
      'Immediately place it face down (tent formation if the lid opens completely) on a towel so gravity pulls the liquid out.'
    ],
    engineerChecks: [
      'Disassemble immediately to disconnect the battery and prevent further shorting.',
      'Use an ultrasonic cleaner and specialist board-cleaning solvents to clear corrosion.',
      'Check for blown capacitors, trace decay, or dead backlight fuses.',
      'Diagnose keyboard and trackpad connections which often fail first.'
    ],
    preventionTips: [
      'Use covered cups or bottles near your workstation.',
      'If an accident happens, prioritize data recovery before assuming the laptop is okay.',
      'React calmly and systematically. Force stopping power is your top priority.'
    ],
    sectionHeadings: [
      'The three things that make it worse',
      'What a keyboard-spill inspection covers',
      'Reducing the risk next time',
    ],
    diagnosisIntro:
      'Most of the damage from a keyboard spill is done after the spill, by powering the machine on to check whether it still works.',
    preventionIntro:
      'A keyboard cover and a drink kept away from the machine prevent nearly all of these jobs.',
  },
  // Posts from here carry an explicit publishedAt. The six below were written to
  // cover six service pages that had no repair-advice post pointing at them at
  // all — iMac, networking, printers, Windows support, hardware upgrades and
  // Xbox — rather than adding a fifth MacBook post to the five already here.
  {
    slug: 'imac-running-slow-hard-drive-upgrade',
    title: 'iMac Taking Minutes To Start Up? The Drive Is Usually Why',
    publishedAt: '2026-09-08T09:00:00.000Z',
    excerpt: 'An iMac that takes minutes to boot and beachballs on every click is rarely short of power. It is usually still running on its original spinning drive.',
    category: 'iMac Repair',
    serviceSlug: 'imac-repair-london',
    image: '/images/blog/imac-running-slow-hard-drive-upgrade.jpg',
    readingTime: 5,
    firstResponse: 'Intel iMacs were sold for years with a 5400rpm laptop hard drive inside them, or a Fusion Drive that pairs a small SSD with the same slow disk. That was tolerable when the machine was new. It is not tolerable now: modern macOS writes to the disk constantly, and on a spinning drive that turns into a machine which takes two or three minutes to reach the desktop and beachballs every time you open Mail. The processor in a 2015 or 2017 iMac is still perfectly capable. The drive is what is holding it up.',
    whySpeedMatters: 'A drive that is slowing down is often a drive that is failing, and the two feel identical from the outside. Bad sectors make macOS retry reads over and over, which reads as sluggishness long before anything says the word "error". If it is a Fusion Drive, the SSD half can fail on its own and leave the whole volume limping. Either way, the window where your data can be copied off cleanly is while the machine is slow — not after it stops booting.',
    quickChecks: [
      'Open Activity Monitor and watch the Disk tab while it is being slow. High disk activity with low CPU points at the drive, not the processor.',
      'Check About This Mac → Storage. Under about 10% free will slow any Mac down on its own, regardless of the drive.',
      'Notice when the beachball appears. On opening apps and switching windows means storage; only inside one heavy app means something else.',
      'Put your ear near the machine in a quiet room. Constant chattering is a hard disk working hard; rhythmic clicking means stop and back up now.',
    ],
    engineerChecks: [
      'Read the drive’s SMART data for reallocated and pending sectors — the difference between "slow" and "dying" is written there.',
      'Establish whether it is a plain hard disk or a Fusion Drive, and if so which half has gone, because that changes the repair entirely.',
      'Confirm storage really is the bottleneck before quoting an upgrade, so you are not paying for an SSD that fixes nothing.',
      'Clone the existing system onto the new SSD rather than reinstalling, so your apps, files and settings come across exactly as they were.',
    ],
    preventionTips: [
      'Keep at least 15% of the drive free. macOS needs room to work and gets slow long before it gets full.',
      'Get a Time Machine backup running now rather than once the machine is misbehaving.',
      'Treat the first unexplained beachballs as information. They are usually the earliest warning a drive gives.',
    ],
    sectionHeadings: [
      'Why a spinning drive makes a good iMac feel broken',
      'Telling a dying drive from a full one',
      'Keeping a new SSD quick',
    ],
    diagnosisIntro:
      'Slow and failing look the same to the person using the machine, so the first job is to separate them. Most of this we can do at your desk; the SSD fit itself usually means taking the iMac away, because opening the display without damaging it is bench work.',
    preventionIntro:
      'An SSD will not slow down the way the old disk did, but a few habits keep it quick and keep your data safe.',
  },
  {
    slug: 'wifi-keeps-dropping-out-home-office',
    title: 'Wi-Fi Dropping Out On Calls? It Is Rarely The Broadband',
    publishedAt: '2026-09-08T09:01:00.000Z',
    excerpt: 'Wi-Fi that fails mid-call but tests fine afterwards is usually a fault between your device and the router, not on the broadband line itself.',
    category: 'Networking Support',
    serviceSlug: 'home-office-networking-london',
    image: '/images/blog/wifi-keeps-dropping-out-home-office.jpg',
    readingTime: 5,
    firstResponse: 'The classic home-office complaint is that video calls freeze or drop while everything else seems fine, and a speed test five minutes later comes back perfect. That pattern points away from the broadband line and towards the Wi-Fi hop at the end of it. In a London flat or a terraced house you are usually sharing the airwaves with dozens of neighbouring networks, and a device that is clinging to a congested channel, or to a weak 5GHz signal it should have handed back, will stutter exactly when the connection is under load.',
    whySpeedMatters: 'Intermittent faults are the ones that go unfixed for months, because every test run after the event passes. In the meantime the calls that matter are the ones that break. It is also the fault most often misdiagnosed as a slow line, which leads to paying for a faster package that changes nothing, because the bottleneck was never the line.',
    quickChecks: [
      'Work out whether it drops on one device or on all of them at once. One device is that device or its position; all of them points at the router.',
      'Notice whether it fails under load — calls, video, large uploads — or at random moments with nothing running.',
      'Plug a laptop into the router with an ethernet cable for a day. If that connection never drops, the line is fine and the Wi-Fi is not.',
      'Look at where the router actually is. In a cupboard, behind a television, on the floor or next to a microwave are all common and all bad.',
    ],
    engineerChecks: [
      'Survey the 2.4GHz and 5GHz channels in your rooms to see what your neighbours are sitting on and where there is clear air.',
      'Check whether devices are being steered between bands properly, or holding onto a weak signal instead of switching.',
      'Test at the master socket to separate a genuine line fault from a Wi-Fi one before anything is replaced.',
      'Judge whether the layout needs a mesh node or wired backhaul rather than a plug-in repeater, which often halves throughput.',
    ],
    preventionTips: [
      'Give the router open air, roughly central to where you work, and off the floor.',
      'If devices keep picking the wrong band, give the two bands separate names so you can choose deliberately.',
      'Treat an ISP router more than about five years old as a suspect in its own right.',
    ],
    sectionHeadings: [
      'Why the line tests fine and the call still drops',
      'How we find where the connection is actually breaking',
      'Keeping a home network stable',
    ],
    diagnosisIntro:
      'The point of the visit is to catch the fault happening rather than to test the network once it has settled down, which is why we measure in the rooms you actually work in.',
    preventionIntro:
      'Most home networks are one or two placement decisions away from being reliable, and none of these cost anything.',
  },
  {
    slug: 'printer-not-connecting-to-wifi',
    title: 'Printer Will Not Connect To Wi-Fi? Start With The Network',
    publishedAt: '2026-09-08T09:02:00.000Z',
    excerpt: 'Reinstalling the driver a fourth time will not help if the printer never joined the network. Most wireless printer faults are really network faults.',
    category: 'Printer Support',
    serviceSlug: 'printer-setup-repair-london',
    image: '/images/blog/printer-not-connecting-to-wifi.jpg',
    readingTime: 4,
    firstResponse: 'Almost every home and small-office printer connects on 2.4GHz only. Plenty of modern routers broadcast both bands under a single network name, so when the printer looks for that name and gets steered to a 5GHz radio it cannot use, it simply never joins — and the error you see on the computer is a vague "printer offline". The other common version is a printer that worked for two years and stopped the week the router was replaced, because it is still holding an address from a network that no longer exists.',
    whySpeedMatters: 'This one is rarely urgent, but it is the fault people waste the most time on. The driver gets removed and reinstalled, the printer gets factory reset, and none of it touches the actual problem, which is one layer down in the network. Knowing which layer has failed turns an afternoon into ten minutes.',
    quickChecks: [
      'Print the network configuration page from the printer’s own menu. If it has no IP address, it never joined — nothing on the computer will fix that.',
      'Check whether your Wi-Fi uses one name for both bands, or is 5GHz only. Either will stop most printers connecting.',
      'Think back to whether it stopped after a new router, a new provider or a network name change. That is almost always the cause.',
      'Make sure the computer is on the same network, not a guest network or a VPN, which hide the printer completely.',
    ],
    engineerChecks: [
      'Give the printer a fixed address by DHCP reservation so it stops moving every time the router restarts.',
      'Check whether band steering is blocking the join, and connect it to the 2.4GHz radio explicitly if so.',
      'Print once over USB to separate a driver problem from a connection problem, which are fixed in completely different places.',
      'Confirm AirPrint or IPP discovery is enabled and that firewall or security software is not blocking it on the computer.',
    ],
    preventionTips: [
      'Reserve the printer’s address on the router so it keeps the same one for good.',
      'Keep the network name and password when you change routers, and most devices will simply carry on.',
      'Apply printer firmware updates while it is working, not while you are trying to fix it.',
    ],
    sectionHeadings: [
      'Why the printer cannot see a network that is clearly there',
      'Separating a driver fault from a network fault',
      'Setting it up so it stays connected',
    ],
    diagnosisIntro:
      'The quickest way through this is to prove which half is broken — the connection or the driver — before changing anything on either side.',
    preventionIntro:
      'A wireless printer that is set up properly should not need touching again for years.',
  },
  {
    slug: 'windows-laptop-blue-screen-what-it-means',
    title: 'Windows Laptop Blue Screen? Read The Stop Code First',
    publishedAt: '2026-09-08T09:03:00.000Z',
    excerpt: 'A blue screen is Windows stopping deliberately to avoid damage. The stop code it shows is the most useful clue you get, and most people scroll past it.',
    category: 'Windows Support',
    serviceSlug: 'windows-support-london',
    image: '/images/blog/windows-laptop-blue-screen-what-it-means.jpg',
    readingTime: 5,
    firstResponse: 'A blue screen is not the fault itself. It is Windows detecting that something at a low level has gone wrong — a driver, the memory, the storage — and halting rather than carrying on and corrupting things. The sad face is decoration. The line underneath it that reads something like MEMORY_MANAGEMENT, CRITICAL_PROCESS_DIED or INACCESSIBLE_BOOT_DEVICE is the part worth photographing, because those codes point at genuinely different faults with genuinely different fixes.',
    whySpeedMatters: 'Every crash is an unclean shutdown. If the underlying cause is a failing drive or bad memory, continuing to use the machine through repeated blue screens is actively damaging the file system, and turns a straightforward recovery into an expensive one. Storage-related stop codes in particular are a reason to back up first and diagnose second.',
    quickChecks: [
      'Photograph the screen. The stop code, and any file name shown with it, narrows the cause more than any description of the symptoms can.',
      'Notice the pattern — on waking from sleep, during games, at boot, or entirely at random. Each suggests a different subsystem.',
      'Think about what changed just before it started: a driver, a Windows update, new memory, a new external device.',
      'Try Safe Mode. If the machine is stable there, the fault is far more likely to be software or a driver than the hardware itself.',
    ],
    engineerChecks: [
      'Read the minidump the crash leaves behind, which usually names the exact driver or module that faulted.',
      'Run a full extended memory test rather than a single quick pass, because marginal RAM often survives a short one.',
      'Check the drive’s SMART and NVMe health — INACCESSIBLE_BOOT_DEVICE and similar codes are frequently storage, not Windows.',
      'Log temperatures and power delivery under load, which is where WHEA_UNCORRECTABLE_ERROR usually turns out to live.',
    ],
    preventionTips: [
      'Get a backup off the machine before troubleshooting anything, not after.',
      'Avoid stacked third-party "driver updater" tools; they are a common source of the crashes they claim to prevent.',
      'Act on the first blue screen. The tenth is the same fault with more collateral damage.',
    ],
    sectionHeadings: [
      'What the stop code is actually telling you',
      'Narrowing it to memory, storage or a driver',
      'Keeping a Windows machine stable',
    ],
    diagnosisIntro:
      'Blue screens are one of the few faults that leave a written record behind, so the diagnosis is mostly a matter of reading it properly rather than guessing.',
    preventionIntro:
      'Once the cause is fixed, most machines stay stable for years — provided the basics are in place.',
  },
  {
    slug: 'upgrade-ram-or-ssd-which-comes-first',
    title: 'Upgrade The RAM Or The SSD? Which One Actually Helps',
    publishedAt: '2026-09-08T09:04:00.000Z',
    excerpt: 'The two upgrades fix completely different problems, and buying the wrong one is the most common way to spend money on a slow computer and notice nothing.',
    category: 'Hardware Upgrades',
    serviceSlug: 'hardware-upgrades-london',
    image: '/images/blog/upgrade-ram-or-ssd-which-comes-first.jpg',
    readingTime: 5,
    firstResponse: 'There is a simple rule that covers most machines: if it still has a mechanical hard drive, fit an SSD, and do it before you consider anything else. Nothing else you can buy changes the feel of an older computer as much. RAM is a different fix for a different symptom — it helps when you genuinely run out of memory, which shows up as slowdown with many applications or browser tabs open, and does very little on a machine that is merely waiting on its disk.',
    whySpeedMatters: 'This is a decision about where your money goes rather than an emergency. It is worth getting right, because the wrong choice is usually not reversible in any useful sense, and because a growing number of machines have memory soldered to the board — on those, whatever was specified at purchase is what you have for good, and the SSD is the only upgrade left.',
    quickChecks: [
      'Watch Task Manager on Windows or Activity Monitor on a Mac while it is slow. Disk pinned at 100% and memory pressure in the red mean different things.',
      'Confirm what the machine actually has. Plenty of laptops sold as recently as 2019 still shipped with a mechanical drive.',
      'Count how you really work. Thirty browser tabs and a design app open at once is a memory problem; slow boots and slow app launches are not.',
      'Check whether your model’s memory is soldered, because on many thin laptops and Apple Silicon Macs the question answers itself.',
    ],
    engineerChecks: [
      'Measure the bottleneck under your actual workload rather than assuming, so the upgrade is aimed at the right component.',
      'Check the maximum supported memory and whether the slots are already occupied, which decides whether it is an addition or a replacement.',
      'Identify the drive interface — SATA against NVMe — because it changes both what fits and how much difference it makes.',
      'Clone the existing installation onto the new drive where possible, so nothing has to be reinstalled or set up again.',
    ],
    preventionTips: [
      'On a machine with soldered memory, buy the specification you will need in three years at the point of purchase.',
      'Leave around 15% of an SSD free; they slow down noticeably when packed to the last gigabyte.',
      'Do not upgrade a machine that is slow for another reason — a failing drive or a thermal fault needs fixing, not more RAM.',
    ],
    sectionHeadings: [
      'What each upgrade actually changes',
      'How we work out which one your machine needs',
      'Getting the most out of an upgraded machine',
    ],
    diagnosisIntro:
      'The honest answer depends entirely on where your particular machine is being held up, and that takes about ten minutes to establish properly.',
    preventionIntro:
      'A well-chosen upgrade buys a machine several more useful years; these habits protect that.',
  },
  {
    slug: 'xbox-controller-stick-drift-causes',
    title: 'Xbox Controller Drifting On Its Own? Why It Happens',
    publishedAt: '2026-09-08T09:05:00.000Z',
    excerpt: 'A controller that walks your character across the room while your thumbs are nowhere near it has a worn part inside the thumbstick, not a settings problem.',
    category: 'Xbox Repair',
    serviceSlug: 'xbox-repair-london',
    image: '/images/blog/xbox-controller-stick-drift-causes.jpg',
    readingTime: 4,
    firstResponse: 'Underneath each thumbstick sit two small potentiometers that report its position on each axis. They are mechanical, they are in constant contact, and they wear. As the contact surface degrades — helped along by the dust and skin oil that inevitably work their way in — the resting position stops reading as centre, and the console does exactly what it is told and moves. That is drift. It is a worn component, which is why recalibrating helps for a day and then stops helping.',
    whySpeedMatters: 'Drift only ever gets worse, and the part that fixes it is inexpensive. Left long enough, the failing module can also wear the surrounding pad, which turns a straightforward stick replacement into a more involved board repair. There is rarely a reason to replace a whole controller over one worn stick.',
    quickChecks: [
      'Test it in the Xbox Accessories app or any gamepad tester so you know which stick and which axis is drifting.',
      'Update the controller firmware first. It is quick, it is free, and it rules out the one cause that is not mechanical.',
      'Try a different battery pack or a known-good USB cable, since low or unstable power can imitate drift convincingly.',
      'Blow compressed air around the base of the stick. If the drift eases at all, contamination is part of the story.',
    ],
    engineerChecks: [
      'Confirm the fault on a live position readout at rest, rather than by feel, so we know exactly what is being replaced.',
      'Replace the thumbstick potentiometer module itself — swapping the rubber cap does nothing, as the wear is underneath it.',
      'Inspect the bumper and trigger membranes while the controller is open, since those are the next parts to go.',
      'Reseat the ribbon connections and re-test every axis before it goes back, so one fixed stick does not hide another fault.',
    ],
    preventionTips: [
      'Do not store or transport the controller with anything pressing on the sticks.',
      'Keep it out of dust, and away from food and drink — most contamination arrives on hands.',
      'Deal with drift when it starts, while it is still only the stick module that needs replacing.',
    ],
    sectionHeadings: [
      'What is actually wearing out inside the stick',
      'Confirming drift before anything is replaced',
      'Making the next controller last longer',
    ],
    diagnosisIntro:
      'Drift is easy to confirm and easy to misattribute, so it is worth proving which stick and which axis has gone before opening anything.',
    preventionIntro:
      'Thumbsticks are consumable parts, but how a controller is treated makes a real difference to how long they last.',
  },
  {
    slug: 'ps5-hdmi-port-repair-cost-worth-it',
    title: 'PS5 HDMI Port Repair: What It Costs And Why It Beats A New Console',
    metaTitle: 'PS5 HDMI Port Repair Cost: Is It Worth Fixing?',
    publishedAt: '2026-10-08T09:00:00.000Z',
    excerpt: 'A damaged HDMI port is the most common reason a PS5 stops showing a picture, and replacing the port costs a fraction of a new console.',
    category: 'PS5 HDMI Port Repair',
    serviceSlug: 'ps5-hdmi-port-repair-london',
    image: '/images/blog/ps5-hdmi-port-repair-cost-worth-it.jpg',
    readingTime: 5,
    firstResponse: 'The HDMI port on a PS5 is soldered straight onto the main board, and it carries the full weight of whatever cable is plugged into it. When the console is moved with the cable still attached, pulled off a shelf, or knocked over, the port takes the strain: the pins bend, the solder joints crack, or the port lifts away from the board. The result is no picture, a picture that flickers when the cable is touched, or a cable that no longer sits firmly. A replacement port fitted and tested typically comes to £120–£220 all-in — far less than a new console, and you keep your existing machine, games and saves.',
    whySpeedMatters: 'A loose or damaged port often still works intermittently, which tempts people to keep wiggling the cable until the picture comes back. Every attempt can short neighbouring pins, and that is how a straightforward port replacement becomes damage to the HDMI controller chip behind it — a slower and more expensive repair. If the picture only appears at a certain cable angle, stop using it and get it looked at.',
    quickChecks: [
      'Try a different HDMI cable and a different input on the TV. It takes two minutes and rules out the cheapest causes first.',
      'Shine a torch into the port. Bent, flattened or missing pins, or a port that sits crooked in the case, point to physical damage.',
      'Start the console in safe mode by holding the power button until the second beep, then choose Change Video Output. If the picture returns there, the port is likely fine.',
      'Note whether the console powers up normally, with the light behaving as usual. Power and picture faults are diagnosed differently.',
    ],
    engineerChecks: [
      'Inspect the port under magnification for bent pins, cracked solder joints and lifted pads on the board.',
      'Test the HDMI controller circuit behind the port, so a damaged chip is found before the port is replaced rather than after.',
      'Remove the old port and clean the pads, then fit and solder a new port with correct alignment.',
      'Test the console on a real display at full resolution and with a cable held at angles before it goes back.',
    ],
    preventionTips: [
      'Never move or lift the console with the HDMI cable still plugged in.',
      'Leave some slack in the cable so a tug on the TV end cannot pull on the port.',
      'Keep the console out of walkways and away from pets and children who might catch the cable.',
    ],
    sectionHeadings: [
      'Why PS5 HDMI ports fail and what a repair costs',
      'What a proper HDMI port replacement involves',
      'Stopping the new port going the same way',
    ],
    diagnosisIntro:
      'An HDMI port replacement is fine soldering work done in our workshop, so we collect the console, carry out the repair and return it, usually within a few days. This is what that work involves.',
    preventionIntro:
      'Almost every damaged HDMI port we replace was caused by the cable being pulled while plugged in. These habits prevent most of them.',
  },
  {
    slug: 'macbook-logic-board-repair-vs-replacement',
    title: 'MacBook Logic Board Failed? Why Repair Usually Beats Replacement',
    metaTitle: 'MacBook Logic Board: Repair or Replace?',
    publishedAt: '2026-10-08T09:01:00.000Z',
    excerpt: 'A logic board fault does not have to mean a new board or a new Mac. Board-level repair fixes the component that failed and keeps your data where it is.',
    category: 'MacBook Logic Board Repair',
    serviceSlug: 'macbook-logic-board-repair-london',
    image: '/images/blog/macbook-logic-board-repair-vs-replacement.jpg',
    readingTime: 6,
    firstResponse: 'When a MacBook has a logic board fault, the usual official answer is to swap the entire board, which often costs close to the value of the machine. Board-level repair takes a different approach: it traces the fault to the one component that has failed — very often a power chip, a fuse, a capacitor or a corroded connection — and replaces only that. Most faults are a single failed part on a board that is otherwise healthy, which is why repair is so often the better option.',
    whySpeedMatters: 'On recent MacBooks the storage is soldered to the logic board and encrypted to it. If the board is swapped, the data on the old board goes with it. Repairing the original board is often the only way to get your files back as well as a working Mac, and with liquid damage the corrosion keeps spreading every day the board sits wet, so the sooner it is inspected the more of it can be saved.',
    quickChecks: [
      'Rule out the charger first with a known-good charger and cable. A dead adapter is far more common than a dead board.',
      'If liquid was involved, disconnect power and do not switch it on again. Running power through a wet board is what turns a recoverable fault into a serious one.',
      'Note exactly what happens: no lights or fan at all, a fan that spins with a black screen, or a restart loop. Each points to a different part of the board.',
      'Think about anything recent — a spill, a drop, a new charger, a failed update — because it helps narrow down the cause quickly.',
    ],
    engineerChecks: [
      'Measure the power draw when the machine is switched on to see how far through start-up the board gets.',
      'Check the main power circuits in sequence to find the one that is missing or shorted.',
      'Inspect under magnification for corrosion, burnt components and damaged connectors, especially near the keyboard and ports.',
      'Confirm whether the data is still reachable before any work starts, so you know what is at stake.',
    ],
    preventionTips: [
      'Keep drinks away from the keyboard, since liquid is the single biggest cause of board failure we see.',
      'Use a reputable charger. Cheap adapters with poor regulation can damage the charging circuit.',
      'Back up regularly with Time Machine or iCloud, because on a modern Mac the board and the data are effectively one part.',
    ],
    sectionHeadings: [
      'What a logic board fault really means',
      'How board-level diagnosis finds the failed part',
      'Protecting the board and the data on it',
    ],
    diagnosisIntro:
      'Board work is done in our workshop after a free inspection, and it is quoted per fault rather than from a price list, because a blown fuse and a corroded power circuit are very different jobs. You get the price before any work starts.',
    preventionIntro:
      'Most boards we repair failed for a handful of avoidable reasons. These are the ones worth guarding against.',
  },
  {
    slug: 'is-it-worth-repairing-old-macbook-pro',
    title: 'Is It Worth Repairing An Old MacBook Pro? How To Decide',
    publishedAt: '2026-10-08T09:02:00.000Z',
    updatedAt: '2026-12-26',
    excerpt: 'A tired MacBook Pro is often one repair away from several more good years. These are the factors that decide whether that repair is money well spent.',
    category: 'MacBook Pro Repair',
    serviceSlug: 'macbook-pro-repair-london',
    image: '/images/blog/is-it-worth-repairing-old-macbook-pro.jpg',
    readingTime: 5,
    firstResponse: `Most MacBook Pros are worth repairing. The common faults — a worn battery, a cracked screen, a failing keyboard, or a machine slowed down by dust and heat — are fixable, and the repair usually costs a fraction of a replacement. A new battery typically comes to £120–£220 and a screen to £180–£${MAX_PREMIUM_SCREEN_PRICE}. The real question is not whether it can be fixed, but whether the machine will still do what you need afterwards, and that comes down to its age, its software support and what else is wearing out.`,
    whySpeedMatters: 'Software support matters more than people expect. Apple has said macOS Tahoe is the last major version for Intel Macs, and only a few 2019 and 2020 Intel models can run it. An Intel MacBook Pro that cannot run a current macOS will gradually lose app and security updates, so a large repair on one deserves more thought. Any MacBook Pro with Apple Silicon (M1 or later) has years of support left and is almost always worth fixing.',
    quickChecks: [
      'Open About This Mac and note the chip and year. Apple Silicon or Intel is the first thing that shapes the answer.',
      'Check the battery condition in System Settings. "Service Recommended" means a battery replacement could transform how it feels.',
      'List every fault, not just the main one. A machine with one fault is a good repair; one with three needs a frank conversation.',
      'Check what a replacement with the same memory and storage would cost, because that is the honest comparison.',
    ],
    engineerChecks: [
      'Confirm the main fault and look for any others, so the quote covers everything rather than just the first problem found.',
      'Check the battery cycle count and health, as an old battery often explains slowness, heat and sudden shutdowns.',
      'Look inside for dust on the fans and heatsink, which makes a Mac run hot and slow and is quick to clean while it is open.',
      'Tell you plainly if the repair is not worth it. With No Fix, No Fee, you pay nothing if the machine cannot be repaired.',
    ],
    preventionTips: [
      'Replace the battery once it reports Service Recommended, before it starts to swell.',
      'Have the fans and heatsink cleaned every couple of years if the machine runs warm or loud.',
      'Use it on a hard, flat surface so the vents are not blocked by a bed or sofa.',
    ],
    sectionHeadings: [
      'The short answer for most MacBook Pros',
      'What we look at before recommending a repair',
      'Getting the most years out of a repaired MacBook Pro',
    ],
    diagnosisIntro:
      'A repair is only good value if the rest of the machine is sound, so we check the whole Mac, not just the fault you called about, and give you the full picture before you decide.',
    preventionIntro:
      'A repaired MacBook Pro can comfortably give several more years of everyday use. These habits help it get there.',
  },
  {
    slug: 'macbook-air-screen-cracked-no-impact',
    title: 'MacBook Air Screen Cracked Without Being Dropped? Here Is Why',
    metaTitle: 'MacBook Air Screen Cracked Without a Drop? Why',
    publishedAt: '2026-10-08T09:03:00.000Z',
    updatedAt: '2026-12-26',
    excerpt: 'A MacBook Air screen that cracks with no fall or knock was almost always closed on something small. What causes it and what the repair involves.',
    category: 'MacBook Air Repair',
    serviceSlug: 'macbook-air-repair-london',
    image: '/images/jay-wennington-3xf07twcxsY-unsplash.jpg',
    readingTime: 4,
    firstResponse: 'The MacBook Air has a very thin display, and the gap between the screen and the keyboard when the lid is closed is tiny. Closing it on something small — an earbud, a pen, a hair clip, even a grain of grit — presses that object straight into the panel, and it cracks from the inside. It can also happen when the Mac is carried in a packed bag or lifted by one corner of the lid. People are often sure it was never dropped, and they are right: it did not need to be.',
    whySpeedMatters: 'A cracked panel usually gets worse, not better. The crack spreads as the lid is opened and closed, and glass splinters can work loose. Black patches or lines that grow over a few days are normal for this kind of damage. If you rely on the Mac, back up straight away while you can still see enough of the screen to do it.',
    quickChecks: [
      'Connect an external monitor or TV. If the picture is perfect there, the Mac itself is fine and only the display needs replacing.',
      'Look for the impression of a key on the screen, or something small left on the keyboard, which confirms how it happened.',
      'Back up your files now, using the external display if the built-in screen is hard to read.',
      'Avoid pressing on the cracked area or flexing the lid, as both make the damage spread.',
    ],
    engineerChecks: [
      'Confirm the fault is the panel and not the display cable, since lines and flickering can come from either.',
      'Source the correct display assembly for your exact model, as MacBook Air screens are replaced as a whole unit.',
      'Fit the new display and check brightness, True Tone, the camera and the hinge before handing it back.',
      'Check the keyboard and trackpad for anything that could cause the same damage again.',
    ],
    preventionTips: [
      'Glance at the keyboard before closing the lid, especially if you use earbuds or a stylus.',
      'Carry the Air in a padded sleeve and keep it away from loose items in your bag.',
      'Open and lift it from the middle of the front edge, never by one corner of the screen.',
    ],
    sectionHeadings: [
      'How a MacBook Air screen cracks on its own',
      'What a MacBook Air screen replacement involves',
      'Keeping the new screen in one piece',
    ],
    diagnosisIntro:
      `A cracked MacBook Air display is a straightforward repair once the right part is in hand. A typical MacBook screen replacement comes to £180–£${MAX_PREMIUM_SCREEN_PRICE}, and the Air sits towards the lower end of that range.`,
    preventionIntro:
      'This kind of crack is almost entirely avoidable once you know what causes it.',
  },
  {
    slug: 'macbook-keyboard-replacement-top-case',
    title: 'MacBook Keyboard Replacement: Why Apple Quotes For The Whole Top Case',
    metaTitle: 'MacBook Keyboard Replacement Without a New Top Case',
    publishedAt: '2026-10-08T09:04:00.000Z',
    excerpt: 'On most modern MacBooks the keyboard is riveted into the top case, so Apple replaces the whole assembly. Replacing only the keyboard costs much less.',
    category: 'MacBook Keyboard Replacement',
    serviceSlug: 'macbook-keyboard-replacement-london',
    image: '/images/blog/macbook-keyboard-replacement-top-case.jpg',
    readingTime: 5,
    firstResponse: 'On most MacBooks from the last decade the keyboard is not screwed in but riveted into the top case — the aluminium shell around the keyboard. That is why an official keyboard repair is usually quoted as a top case replacement, which commonly comes to £450–£600. Replacing only the keyboard — removing the old one, fitting a new one and securing it in place — typically comes to £150–£350, and the rest of your top case stays as it is.',
    whySpeedMatters: 'Not every keyboard fault needs a whole new keyboard. A single key that has stopped working or feels gritty can often be cleaned or have its key cap and clip replaced on its own. The longer a sticking key is forced, though, the more likely the small clip underneath breaks, and liquid under the keys keeps corroding until it is cleaned. Getting a faulty key looked at early is often the difference between a small fix and a full keyboard.',
    quickChecks: [
      'Test the problem keys in a plain text document to see whether they fail to register, repeat, or both.',
      'Hold the Mac at an angle and use short bursts of compressed air under the affected keys, as Apple itself recommends.',
      'Plug in a USB or Bluetooth keyboard. If that works normally, the Mac is fine and the fault is in the keyboard alone.',
      'If liquid was spilled, switch the Mac off and keep it switched off. A keyboard fault after a spill needs cleaning, not testing.',
    ],
    engineerChecks: [
      'Work out whether it is one key, a group of keys or the whole keyboard, because each has a different and differently priced fix.',
      'Check for liquid residue under the keys and on the board beneath, since a spill can affect more than the keyboard.',
      'Fit a new keyboard and secure it properly, then test every key and the backlight.',
      'Check the trackpad, battery and internal cables while the Mac is open, so nothing else is missed.',
    ],
    preventionTips: [
      'Keep food and drink away from the keyboard, as crumbs and spills cause most of the key faults we see.',
      'Clean around the keys with compressed air now and then, before debris works its way underneath.',
      'Skip thick silicone keyboard covers. They trap heat and can press against the screen when the lid is closed.',
    ],
    sectionHeadings: [
      'Why a keyboard repair is quoted as a top case',
      'How we fix the keyboard without replacing the top case',
      'Keeping the keyboard working for longer',
    ],
    diagnosisIntro:
      'The aim is to fix the fault you actually have at the lowest sensible cost, which means finding out exactly which keys fail and why before anything is replaced.',
    preventionIntro:
      'MacBook keyboards are sensitive to dirt and liquid, but a few habits keep most problems away.',
  },
  {
    slug: 'can-a-graphics-card-be-repaired',
    title: 'Can A Graphics Card Be Repaired? What Is Fixable And What It Costs',
    metaTitle: 'Can a Graphics Card Be Repaired? What It Costs',
    publishedAt: '2026-10-15T14:00:00.000Z',
    excerpt: 'Many graphics card faults are fans, heat or power rather than a dead chip. What can be fixed, what usually cannot, and what each typically costs.',
    category: 'Gaming PC Repair',
    serviceSlug: 'gaming-pc-repair-london',
    image: '/images/blog/can-a-graphics-card-be-repaired.jpg',
    readingTime: 5,
    firstResponse: 'Often, yes. A large share of graphics card problems come from the parts around the chip rather than the chip itself: a worn fan, dried-out thermal paste and pads, a heatsink packed with dust, or a power supply that cannot keep up once a game starts. Those are fixable, and a cleaning, re-paste and cooling job on a gaming PC typically comes to £120–£180. What usually is not worth repairing is a failed graphics chip or video memory, because that repair rarely costs less than a replacement card.',
    whySpeedMatters: 'A card that is overheating does not just run slower. It throttles, crashes and spends its life at temperatures that shorten it, and a fan that has started rattling will eventually stop altogether, at which point the card heats up within minutes of starting a game. Catching a cooling problem while it is still only a cooling problem is the difference between a clean and re-paste and a new card.',
    quickChecks: [
      'Check where the monitor is plugged in. On a desktop with a graphics card, the cable belongs in the card, not the motherboard ports above it.',
      'Watch whether the problem appears on the start-up or BIOS screen. Lines or coloured blocks there point to hardware; problems that only appear in Windows or in games may be a driver.',
      'Check the card\'s temperature with a free monitoring tool while you play. Steady readings in the high 80s °C and above, or sudden crashes as it climbs, suggest a cooling problem.',
      'Listen to the card under load. Grinding, rattling or a fan that never spins up are signs of a worn fan rather than a failed chip.',
    ],
    engineerChecks: [
      'Run the card under a real gaming load and log its temperatures, clock speeds and fan speeds, so the fault shows itself rather than being guessed at.',
      'Rule the power supply in or out, because a supply that sags under load causes the same crashes and black screens as a failing card.',
      'Inspect the power connectors on the card for scorching or melting, which needs dealing with before anything else.',
      'Where it is needed, clean the heatsink, replace the thermal paste and pads, or fit a new fan, then re-test under load to confirm temperatures have come down.',
    ],
    preventionTips: [
      'Clean dust filters and the inside of the case every few months, especially with pets or carpet.',
      'Give the PC room to breathe: not boxed into a desk cupboard, and not on carpet.',
      'Use a power supply with headroom for your card, and replace it rather than the card if it is the one struggling.',
    ],
    sectionHeadings: [
      'What usually goes wrong with a graphics card',
      'How we tell a failing card from a power or heat problem',
      'Keeping a graphics card healthy',
    ],
    diagnosisIntro:
      'The card is the most expensive part in a gaming PC and the one most often blamed unfairly, so the first job is proving whether it has actually failed. Diagnosing a PC with no display typically comes to £120–£300, and replacement cards are quoted as a part before anything is ordered.',
    preventionIntro:
      'Most graphics cards we see in trouble were killed slowly by heat and dust. These habits make a real difference to how long one lasts.',
  },  {
    slug: 'windows-10-end-of-support-upgrade-or-replace',
    title: 'Windows 10 Support Has Ended: Upgrade, Replace Or Keep Going?',
    metaTitle: 'Windows 10 Support Ended: Upgrade, Replace or Keep Going?',
    publishedAt: '2026-10-15T16:12:00.000Z',
    excerpt: 'Windows 10 left support in October 2025. How to tell if your PC can move to Windows 11, when an upgrade is worth it, and how long you can safely wait.',
    category: 'Windows Support',
    serviceSlug: 'windows-support-london',
    image: '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Windows 10 reached end of support on 14 October 2025, but your PC has not stopped working and you do not have to replace it this week. Home users can still enrol in Microsoft’s consumer Extended Security Updates, which Microsoft has extended to 12 October 2027, and that buys time to decide properly. The decision itself comes down to one question: does your processor appear on Microsoft’s supported list for Windows 11? If it does, the upgrade is free and usually worth doing now. If it does not, no amount of extra memory or a faster drive will change that, and the honest plan is to use the ESU window to choose a replacement.',
    whySpeedMatters: 'A Windows 10 PC that is not enrolled in ESU has received no security fixes since October 2025, and every month adds known, published holes that nobody is patching. That matters most on the machine you bank, shop and do email on. Enrolling takes minutes and closes that gap, but it is security fixes only: no new features and no help from Microsoft when something else goes wrong, so it is a bridge to Windows 11 or a new machine, not a place to stay.',
    quickChecks: [
      'Run Microsoft’s free PC Health Check app. It tells you whether the PC can take Windows 11 and, if not, names the reason: processor, TPM, Secure Boot, memory or storage.',
      'If the only blocker is TPM 2.0 or Secure Boot, do not write the PC off. Many machines have both built in but switched off in the firmware settings, which is a settings change rather than a hardware fault.',
      'Open Settings, then Update & Security, then Windows Update. Eligible PCs are offered the Windows 11 upgrade there, and PCs that are not are usually offered ESU enrolment on the same page.',
      'Before changing anything, check your files are backed up somewhere other than the PC itself, such as OneDrive or an external drive.',
    ],
    engineerChecks: [
      'Confirm exactly why PC Health Check says no, because a disabled TPM or a disk set up the old way (legacy BIOS rather than UEFI) can usually be fixed, while an unsupported processor cannot.',
      'Check the drive’s health and free space before any upgrade starts. A Windows 11 install on a failing hard drive is the most common way an upgrade goes wrong.',
      'On an eligible PC that is slow, look at whether a solid-state drive or more memory would make Windows 11 pleasant to use; on a Windows laptop that work typically costs £120–£300, and £120–£400 on a desktop.',
      'Where the PC is not eligible, enrol it in ESU so it is protected while you decide, and if you replace it, move your files, email and programs across to the new machine.',
    ],
    preventionTips: [
      'Put the ESU end date, 12 October 2027, in your diary now, and plan to have moved to Windows 11 or a new PC a few months before it.',
      'Ignore anything promising to force Windows 11 onto unsupported hardware. Microsoft does not guarantee updates on those machines, so you can end up back where you started.',
      'When buying a replacement, check it ships with Windows 11 and a solid-state drive, and buy enough memory for the next five years rather than the next one.',
    ],
    sectionHeadings: [
      'What the end of Windows 10 support means for your PC',
      'Can your PC run Windows 11, or is it time to replace it?',
      'Planning the move before the extended updates run out',
    ],
    diagnosisIntro:
      'Most of the confusion about Windows 11 comes from mixing up two different kinds of “no”: a setting that is switched off, and a processor that is simply too old. Working out which one you have usually fits inside the one-hour minimum, at £120 an hour, with no callout charge on top.',
    preventionIntro:
      'The extension to 2027 removes the panic, not the deadline. A little planning now means the change happens when it suits you.',
  },  {
    slug: 'fake-tech-support-call-remote-access-what-to-do',
    title: 'Let A Fake Tech Support Caller Onto Your Computer? What To Do Now',
    metaTitle: 'Let a Fake Support Caller On Your Computer? What To Do Now',
    publishedAt: '2026-11-01T08:54:00.000Z',
    excerpt: 'Gave a fake support caller remote access? Disconnect, ring your bank on 159, change passwords from another device, then get the remote software removed.',
    category: 'Virus Removal',
    serviceSlug: 'virus-removal-london',
    image: '/images/albert-vinas-F3t-AzyTbyU-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Disconnect the computer from the internet, then ring your bank’s fraud team from a different phone: dialling 159 reaches most major UK banks. After that, the job is to remove the remote-access program the caller had you install, make sure nothing was left behind to let them back in, and change your important passwords from a device they never touched. Microsoft and Apple do not ring people out of the blue about problems with their computer, so if the call came to you, it was a scam whatever was shown on the screen.',
    whySpeedMatters: 'These callers rarely stop at one session. A common move is to offer a “refund” and ask you to log into online banking while they watch, or to leave the remote program set up so it accepts connections without anyone at the desk approving them. Every hour the machine stays online with that program on it, and every hour your email password stays the same, is a chance for them to come back. A bank can sometimes stop a payment that is reported quickly; once it has cleared, that gets much harder.',
    quickChecks: [
      'Turn off Wi-Fi on the computer or unplug its network cable. Closing the window is not enough, because remote programs keep running in the background.',
      'Ring your bank on 159 or the number on the back of your card, from a different phone. Tell them you gave someone remote access and whether you logged into banking during the call.',
      'From your phone or another computer, change your email password first, then online banking and any account with a saved card, and turn on two-step verification for your email.',
      'Note down the program they had you download, the number that called and any payments made, then report it to Report Fraud on 0300 123 2040 or at reportfraud.police.uk.',
    ],
    engineerChecks: [
      'Find and remove every remote-access program installed during the call, including any set to start automatically or accept unattended connections, and check the built-in remote tools in Windows and macOS were not left switched on.',
      'Look for anything planted to get back in: new user accounts, scheduled tasks, unfamiliar browser extensions, and on a Mac, login items and configuration profiles.',
      'Check your email account for forwarding rules or filters added during the session, and sign out any devices you do not recognise. A hidden forwarding rule keeps sending copies of your mail even after every password has changed.',
      'Go through browser history and recently opened files from the time of the call, so you know which accounts and documents were actually seen, and confirm the machine is clean before it goes back online.',
    ],
    preventionTips: [
      'Treat any unexpected call, text or pop-up about your computer as a scam, however official it sounds. Hang up and ring the company on a number you looked up yourself.',
      'Never install software or read out a code because someone on the phone asked you to. Genuine remote support starts with you contacting the company, never the other way round.',
      'Keep a backup and two-step verification on your email, so that if the worst happens again the damage stops at the computer.',
    ],
    sectionHeadings: [
      'The first hour after a scam call',
      'Making sure the caller cannot get back in',
      'Recognising the next call',
    ],
    diagnosisIntro:
      'Ending the call does not end the access: the program usually stays installed, and some callers set it up to reconnect without asking. A proper clean-up removes that access, looks for anything planted alongside it and tells you what was actually exposed. If the computer still starts, it can often be done remotely the same day, typically £120–£150 on a Mac or Windows laptop and £120–£180 on a desktop. If you would rather nobody connected remotely again, an engineer can come to you instead, with no callout charge.',
    preventionIntro:
      'People who have been caught once are often contacted again, sometimes by someone claiming they can recover the money lost the first time. Knowing the pattern is the best defence.',
  },  {
    slug: 'deleted-files-by-mistake-how-to-get-them-back',
    title: 'Deleted Files By Mistake? What Gives You The Best Chance Of Getting Them Back',
    metaTitle: 'Deleted Files By Mistake? How To Get Them Back',
    publishedAt: '2026-11-15T08:54:00.000Z',
    excerpt: 'Most deleted files are still in a bin, a cloud history or a backup for weeks. Check those first, and stop using the computer if they are not there.',
    category: 'Data Recovery',
    serviceSlug: 'data-recovery-london',
    image: '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'Your best chance is almost always a copy that already exists, not recovery software: the Bin or Recycle Bin, the Recently Deleted folder in iCloud Drive or Photos, the OneDrive recycle bin, or a Time Machine or File History backup. Apple and Microsoft both keep deleted cloud files for 30 days, so check those before anything else. If the files are in none of them, stop using the computer, because on a modern SSD a deleted file can be wiped for good far sooner than people expect.',
    whySpeedMatters: 'On an old spinning hard drive, a deleted file usually sits untouched until new data happens to land on top of it, which can take weeks. Most computers sold in recent years use an SSD instead, and they work differently: Windows and macOS tell the drive which space is no longer needed, a feature called TRIM, and the drive clears that space in the background. That can happen within minutes, and once it has, no software and no lab can bring the file back. Every minute spent installing recovery tools or downloading things onto the same drive works against you.',
    quickChecks: [
      'Open the Bin on a Mac or the Recycle Bin on Windows and search it by name. Files deleted with Shift+Delete on Windows skip the Recycle Bin, so if that is how they went, move straight on.',
      'If the files were in iCloud Drive, sign in at icloud.com/recovery, which can restore files deleted in the last 30 days, or check Recently Deleted in the Files app on an iPhone or iPad. For photos, check the Recently Deleted album in Photos.',
      'If they were in OneDrive, Google Drive or Dropbox, sign in on the website and check the bin there. A file deleted on the computer is often still in the cloud bin.',
      'If you have Time Machine or File History running, open it and go back to a date before the deletion. Do not run recovery software on the same drive while you work out what to do next.',
    ],
    engineerChecks: [
      'Establish where the files lived and what kind of storage it was, because an SD card, USB stick or external hard drive behaves very differently from the SSD inside a modern laptop.',
      'Work from an image of the drive rather than the drive itself wherever possible, so the search for files can never overwrite the files it is looking for.',
      'Go through the less obvious copies people miss: email attachments, a phone that synced the folder, an old laptop, local snapshots, and shared folders in work accounts.',
      'Tell you plainly whether recovery is realistic before charging for it. Recovering data typically comes to £120–£450 on a Windows laptop or PC and £150–£500 on a Mac, priced by the drive’s condition after a free assessment.',
    ],
    preventionTips: [
      'Turn on Time Machine or File History with an external drive, and check now and then that the last backup date is recent.',
      'Keep important folders in a cloud service with version history, so a deleted or overwritten file is a few clicks away for the next month.',
      'Empty bins deliberately rather than automatically, and never use a “cleaner” app that empties them for you.',
    ],
    sectionHeadings: [
      'Where deleted files usually still are',
      'When the file is not in any bin or backup',
      'Making the next deletion easy to undo',
    ],
    diagnosisIntro:
      'If the file has gone from every bin and backup, what decides the outcome is the storage it was on. Memory cards, USB sticks and external hard drives usually still hold deleted files for a while. The SSD inside a recent laptop often does not, and an honest answer about that saves you paying for a recovery that cannot work.',
    preventionIntro:
      'Everyone deletes the wrong thing eventually. The difference is whether getting it back takes two minutes or a specialist.',
  },  {
    slug: 'xbox-series-x-s-wont-turn-on-power-supply-or-board',
    title: 'Xbox Series X Or S Won’t Turn On: Power Supply Or Board?',
    publishedAt: '2026-12-01T08:54:00.000Z',
    excerpt: 'An Xbox with no lights and no sound is usually the lead, the socket or the internal power supply. How to tell, and when it is the board instead.',
    category: 'Xbox Repair',
    serviceSlug: 'xbox-repair-london',
    image: XBOX_CONSOLE_IMAGE,
    readingTime: 5,
    firstResponse: 'When an Xbox Series X or S shows no light and makes no sound at all, the cause is most often the mains lead, the socket or the power supply built into the console, not the mainboard. Unplug it from the wall for at least 10 seconds to let the internal power supply reset, then plug it straight into a wall socket with a lead you know works. If it still does nothing, the power supply is the first suspect and is usually a straightforward replacement; a failed board is less common and is the one that needs workshop repair.',
    whySpeedMatters: 'A console that is completely dead is not getting worse while it sits unplugged, so there is no rush in the way there is with liquid damage. What does make things worse is repeatedly switching it at the wall when there is a burning smell, a crackle or a click from inside, or trying it on a different lead from an unknown device. If you notice any of those, leave it unplugged until it has been looked at.',
    quickChecks: [
      'Unplug the lead from the back of the console and from the wall, wait at least 10 seconds, then plug both ends back in firmly. After a power cut this alone often brings it back.',
      'Plug it directly into a wall socket rather than an extension lead or surge protector, and prove the socket works with a lamp or phone charger.',
      'Try another figure-of-eight mains lead if you have one; the same kind of lead is used by many TVs and other consoles.',
      'Press the power button on the console itself rather than the controller, and note exactly what happens: nothing at all, a light that flashes and goes out, or a sound with no light.',
    ],
    engineerChecks: [
      'Test the internal power supply’s output on the bench, which settles whether the supply or the console behind it is at fault.',
      'Check the front power button and its connection to the board, a small fault that can stop an otherwise healthy console from switching on.',
      'Look for signs of a power surge or liquid on the mainboard, including scorch marks or corrosion near the power input, before anything new is connected to it.',
      'Where the supply has failed, fit a replacement and run the console under a full game load to confirm it is stable; a power supply can often be replaced on-site, while board faults go to the workshop and take a few days.',
    ],
    preventionTips: [
      'Plug the console straight into a wall socket or a good-quality surge-protected strip, not a long daisy chain of extension leads.',
      'Give it space to breathe. A console boxed into a cabinet runs its power supply hotter for every hour it is on.',
      'After a power cut or thunderstorm, unplug it for 10 seconds before deciding it is broken.',
    ],
    sectionHeadings: [
      'Is it the lead, the socket or the console?',
      'Telling a failed power supply from a board fault',
      'Protecting the power supply from here',
    ],
    diagnosisIntro:
      'From the outside, a dead power supply and a dead board look exactly the same: nothing happens. Telling them apart takes a meter and about half an hour. A console that won’t power on typically comes to £120–£250 to diagnose and repair, and the price is agreed before any part is fitted.',
    preventionIntro:
      'The internal power supply takes the brunt of whatever comes through the wall socket. A few habits make it last longer.',
  },  {
    slug: 'imac-wont-turn-on-what-to-check',
    title: 'iMac Won’t Turn On? What To Check Before Assuming The Worst',
    metaTitle: 'iMac Won’t Turn On? What To Check First',
    publishedAt: '2026-12-15T08:55:00.000Z',
    excerpt: 'An iMac with no fan, no sound and no picture is often the lead, the socket or a stuck power state. What to try first, and what a dead power supply means.',
    category: 'iMac Repair',
    serviceSlug: 'imac-repair-london',
    image: '/images/blog/imac-wont-turn-on-what-to-check.jpg',
    readingTime: 5,
    firstResponse: 'An iMac that shows no sign of life is often not dead: check the mains lead and socket, hold the power button for about 10 seconds, then press it normally, and on an Intel iMac try a reset of the power controller by unplugging it. If that does nothing, the likeliest fault on an Intel iMac is the power supply inside the case, and on a 24-inch iMac it is worth trying a different power adapter before suspecting anything else. First, though, make sure it is really off rather than on with a black screen, because that is a different fault with a different fix.',
    whySpeedMatters: 'Unlike a laptop, an iMac has no battery to go flat, so a sudden failure to power on almost always means the power path between the wall and the board has been interrupted. That is not something waiting makes worse, but repeated attempts can, if the cause is a failing supply that clicks, smells hot or trips the electrics. A desktop that sits on a desk for years also collects dust inside, and an iMac that shut itself off during heavy use may simply have overheated and needs to cool before it will start.',
    quickChecks: [
      'Check it is truly off. Listen at the back for the fan, look for a faint image by shining a torch at the screen, and check the keyboard or mouse can wake it. Any of those means the iMac has power and the fault is elsewhere.',
      'Plug the lead firmly into the iMac and straight into a wall socket you have tested with a lamp. On a 24-inch iMac, make sure the magnetic connector is fully seated and try another compatible adapter if you have one.',
      'Unplug every accessory, including drives, hubs and printers, then press and hold the power button for about 10 seconds, let go, and press it again normally.',
      'On an Intel iMac, unplug the mains lead for 15 seconds, plug it back in, wait 5 seconds and then press the power button. This resets the controller that manages power; Apple silicon iMacs do not need it.',
    ],
    engineerChecks: [
      'Confirm whether any part of the iMac is receiving power, which separates a dead supply or adapter from a board or display fault.',
      'On Intel iMacs, test the internal power supply, which sits behind the display and can only be reached by removing the glued-on screen.',
      'Inspect the board and supply for scorch marks, liquid residue or dust packed around the fan and heatsink.',
      'Where the Mac has power but will not start, use Apple’s firmware revive and restore tools before any hardware is changed.',
    ],
    preventionTips: [
      'Keep the iMac on a surge-protected socket, and unplug it during a thunderstorm if you can.',
      'Leave the vents at the back clear, rather than pushed against a wall or boxed into shelving, so the power supply and fan are not cooking.',
      'Back up with Time Machine to an external drive, so a dead power supply is an inconvenience rather than a crisis.',
    ],
    sectionHeadings: [
      'Is your iMac off, or just showing nothing?',
      'Power supply, board or display: how we find out',
      'Keeping a desktop Mac powering up',
    ],
    diagnosisIntro:
      'On most Intel iMacs the power supply is behind the screen, and the screen is held on with adhesive, so a replacement means the display coming off and being resealed. That is a workshop job, not one to do on a desk. A no-power fault on a Mac typically comes to £120–£300, with any logic board work quoted separately after inspection.',
    preventionIntro:
      'Desktop Macs are built to run for years, and most of the power faults we see come from surges, heat and dust.',
  },  {
    slug: 'laptop-hinge-broken-or-stiff-repair',
    title: 'Laptop Hinge Broken Or Stiff? Why It Gets Worse And What The Repair Involves',
    metaTitle: 'Laptop Hinge Broken or Stiff? What the Repair Involves',
    publishedAt: '2027-01-01T08:54:00.000Z',
    excerpt: 'A stiff or cracking laptop hinge usually tears its mounts out of the plastic next. Why to stop forcing it, and what the repair involves at each stage.',
    category: 'Laptop Repair',
    serviceSlug: 'laptop-repair-london',
    image: '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
    readingTime: 5,
    firstResponse: 'A laptop hinge that has gone stiff, creaks or lets the screen corner lift away from the case is a problem that gets worse every time the lid is opened. On most Windows laptops the hinge is screwed into small threaded metal inserts set in the plastic, and a stiff hinge levers those inserts until they crack out, which turns a hinge swap into a repair of the lid or base as well. Caught early, it is usually just the hinges; left, it can also damage the screen and the display cable that runs through the hinge.',
    whySpeedMatters: 'Each opening puts the force of a seized hinge into the weakest point, which is the plastic around the mounts. Once one side has broken free, the other side takes all the load and usually follows, and the screen starts to flex as it opens. The display cable is threaded through or beside the hinge, so a lid that twists can pinch or wear it, which shows up as flicker or a screen that only works at certain angles. Stopping early keeps the repair small.',
    quickChecks: [
      'Open the lid slowly with both hands, holding it in the centre of the top edge rather than by one corner, until it is looked at.',
      'Look along the hinge line and the screen bezel for gaps, lifting corners or a crack in the plastic near the hinge. Any of those means the mounts are already moving.',
      'Note whether the screen flickers, goes dark or shows lines at particular angles. That points to the display cable as well as the hinge.',
      'Use the laptop with an external monitor, keyboard and mouse with the lid left open in one position, if you need it while you wait for a repair.',
    ],
    engineerChecks: [
      'Free the hinges and check whether they are seized, worn loose or broken, and whether the mounts and inserts are still sound on both sides.',
      'Inspect the lid, bezel and base around each mount for cracks, because a repaired hinge on a cracked mount will fail again.',
      'Check the display cable along the hinge for pinching or wear, and test the screen through the full range of movement.',
      'Source the right hinges, lid or base cover for the exact model, or rebuild the mounts where parts are not available, and agree the cost before any work starts.',
    ],
    preventionTips: [
      'Open and close the lid from the centre, never by one corner and never one-handed from the side.',
      'Do not carry an open laptop by the screen, and close it fully before putting it in a bag.',
      'If a hinge starts to feel stiffer than it used to, get it checked before anything cracks.',
    ],
    sectionHeadings: [
      'Why a stiff hinge becomes a broken laptop',
      'What the repair involves at each stage',
      'Keeping the new hinges healthy',
    ],
    diagnosisIntro:
      `A hinge repair can be quick or quite involved, and the difference is almost entirely how far the damage has spread into the plastic. There is no fixed price for hinge work because parts vary so much by model, so it is quoted after a free inspection: labour is £${LABOUR_RATE} an hour with a one-hour minimum, plus the parts, agreed before we start.`,
    preventionIntro:
      'Most hinge failures come from how the lid is opened, day after day, rather than from one accident.',
  },
];

// Image variety: the generated blogs previously reused one image per category, so
// every MacBook post (etc.) looked identical. We deterministically spread posts
// across a topical pool keyed off the slug, so posts stay visually distinct while
// remaining relevant to the device they cover.
const MAC_LAPTOP_IMAGES = [
  '/images/albert-vinas-F3t-AzyTbyU-unsplash.jpg',
  '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
  '/images/revendo-7x0dGJqbfgk-unsplash.jpg',
  '/images/revendo-DnLhg2eiozc-unsplash.jpg',
  '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
  '/images/jay-wennington-3xf07twcxsY-unsplash.jpg',
  '/images/zoshua-colah-HEIeRujWthM-unsplash.jpg',
  '/images/zoshua-colah-HEIeRujWthM-unsplash-2.jpg',
];
const DATA_RECOVERY_IMAGES = [
  '/images/samsung-memory-QTW80j6ZK4c-unsplash.jpg',
  '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
  '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
];
const CONSOLE_IMAGES = [XBOX_CONSOLE_IMAGE, NINTENDO_SWITCH_IMAGE];

// Posts that have a dedicated, topic-matched photo at /images/blog/<slug>.jpg.
// Every hand-written post gets its own unique image (no repeats). Any future
// post not listed here falls back to the shared category pools below.
const POSTS_WITH_DEDICATED_IMAGE = new Set<string>([
  'macbook-wont-turn-on-london-guide',
  'macbook-battery-draining-fast-london',
  'macbook-screen-lines-flicker-repair-advice',
  'water-damaged-laptop-first-steps',
  'slow-laptop-home-office-checklist',
  'data-recovery-from-dead-drive-expectations',
  'gaming-pc-keeps-crashing-during-games',
  'virus-or-popups-on-your-computer-what-now',
  'ps5-hdmi-port-no-signal-repair-guide',
  'gaming-console-overheating-what-causes-it',
  'nintendo-switch-not-charging-usb-c-port-signs',
  'xbox-series-x-no-display-repair-advice',
  'external-drive-not-showing-data-recovery-advice',
  'cracked-laptop-screen-repair-or-replace',
  'macbook-not-charging-port-or-battery',
  'ps4-disc-drive-not-reading-discs',
  'macbook-keyboard-keys-sticking-cleaning-guide',
  'pc-making-loud-grinding-noise',
  'macbook-pro-overheating-fan-noise-fix',
  'macbook-trackpad-not-clicking',
  'why-are-my-games-lagging-suddenly-pc',
  'spilled-water-on-keyboard-what-not-to-do',
  'imac-running-slow-hard-drive-upgrade',
  'wifi-keeps-dropping-out-home-office',
  'printer-not-connecting-to-wifi',
  'windows-laptop-blue-screen-what-it-means',
  'upgrade-ram-or-ssd-which-comes-first',
  'xbox-controller-stick-drift-causes',
  'ps5-hdmi-port-repair-cost-worth-it',
  'macbook-logic-board-repair-vs-replacement',
  'is-it-worth-repairing-old-macbook-pro',
  'macbook-keyboard-replacement-top-case',
  'can-a-graphics-card-be-repaired',
  'imac-wont-turn-on-what-to-check',
]);

function pickBlogImage(blueprint: BlogBlueprint): string {
  if (POSTS_WITH_DEDICATED_IMAGE.has(blueprint.slug)) {
    return `/images/blog/${blueprint.slug}.jpg`;
  }

  const cat = blueprint.category.toLowerCase();
  const title = blueprint.title.toLowerCase();
  const isConsole =
    cat.includes('console') || cat.includes('playstation') ||
    /xbox|playstation|nintendo|switch|ps5|ps4/.test(title);

  let pool = MAC_LAPTOP_IMAGES;
  if (isConsole) pool = CONSOLE_IMAGES;
  else if (cat.includes('data recovery')) pool = DATA_RECOVERY_IMAGES;

  return pool[hashSlug(blueprint.slug) % pool.length];
}

function buildBlogPost(blueprint: BlogBlueprint, index: number): BlogPost {
  // See BlogBlueprint.publishedAt — an explicit date wins; the index-derived
  // fallback exists only for the original 22 posts, which must keep the dates
  // they were published under.
  const publishedAt =
    blueprint.publishedAt ??
    new Date(BLOG_START_DATE.getTime() + index * BLOG_CADENCE_MS).toISOString();
  const headings = blueprint.sectionHeadings ?? FALLBACK_SECTION_HEADINGS;

  return {
    slug: blueprint.slug,
    title: blueprint.title,
    metaTitle: blueprint.metaTitle,
    updatedAt: blueprint.updatedAt,
    excerpt: blueprint.excerpt,
    category: blueprint.category,
    serviceSlug: blueprint.serviceSlug,
    ctaServiceSlug: blueprint.ctaServiceSlug,
    image: pickBlogImage(blueprint),
    readingTime: blueprint.readingTime,
    publishedAt,
    sections: [
      {
        heading: headings[0],
        paragraphs: [
          blueprint.firstResponse,
          blueprint.whySpeedMatters,
          `Need help right now? Our <a href="/${blueprint.serviceSlug}" class="text-brand font-semibold hover:underline">${blueprint.category}</a> engineers can come directly to your home or office anywhere in Greater London to diagnose and fix this for you.`
        ],
        bullets: blueprint.quickChecks,
      },
      {
        heading: headings[1],
        paragraphs: [blueprint.diagnosisIntro ?? FALLBACK_DIAGNOSIS_INTRO],
        bullets: blueprint.engineerChecks,
      },
      {
        heading: headings[2],
        paragraphs: [blueprint.preventionIntro ?? FALLBACK_PREVENTION_INTRO],
        bullets: blueprint.preventionTips,
      },
    ],
  };
}

function getAllScheduledPosts(): BlogPost[] {
  // Only hand-written, quality-reviewed posts are published. The previous
  // auto-generated set (generate_blogs.js → generated_blogs.json) was removed
  // because its formulaic device × fault × audience content was thin for SEO.
  return BLOG_BLUEPRINTS.map(buildBlogPost);
}

export function getAllBlogPosts({ includeFuture = false }: { includeFuture?: boolean } = {}): BlogPost[] {
  const now = Date.now();

  return getAllScheduledPosts()
    .filter((post) => includeFuture || new Date(post.publishedAt).getTime() <= now)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export function getBlogPost(slug: string, { includeFuture = false }: { includeFuture?: boolean } = {}): BlogPost | undefined {
  return getAllBlogPosts({ includeFuture }).find((post) => post.slug === slug);
}

export function getLatestBlogPosts(limit = 3): BlogPost[] {
  return getAllBlogPosts().slice(0, limit);
}

// Prioritises posts covering the same service, then the same category, before
// falling back to the newest other posts — keeps "related articles" topically
// tight instead of an arbitrary slice of the newest posts.
export function getRelatedBlogPosts(current: BlogPost, limit = 3): BlogPost[] {
  const others = getAllBlogPosts().filter((post) => post.slug !== current.slug);

  // Services the current post's service is curated as adjacent to. Without this
  // tier a post that is the only one covering its service — which every post
  // opening up a new service is, by definition — scores every other post at 0
  // and falls through to "newest three", so the iMac post offered a water-spill
  // guide, a PC framerate guide and a trackpad guide as related reading.
  const related = new Set(getService(current.serviceSlug)?.relatedServiceSlugs ?? []);

  const scored = others.map((post) => {
    let score = 0;
    if (post.serviceSlug === current.serviceSlug) score += 2;
    if (post.category === current.category) score += 1;
    if (related.has(post.serviceSlug)) score += 1;
    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.post);
}

/**
 * Related posts for a page that has no service of its own to key off — town
 * hubs and service×town combos.
 *
 * Those 202 pages carried no blog links at all, which left the 21 posts on one
 * to four internal links each while every service page collected 254 from the
 * nav. Since Google discounts sitewide boilerplate, that meant the most
 * differentiated content on the site was effectively unlinked.
 *
 * The rotation matters as much as the links. Dropping an identical three-post
 * block onto all 202 pages would just mint new boilerplate and concentrate the
 * benefit on three posts. Seeding the starting offset from the page slug gives
 * each town a different set, deterministically — same slug, same picks, every
 * build — so the links spread across the whole archive.
 *
 * `preferredServiceSlugs` keeps relevance where the page has a topic: a combo
 * page rotates within its own family's posts first, and only tops up from the
 * wider archive if that family has too few.
 */
export function getRotatedBlogPosts(
  seed: string,
  preferredServiceSlugs: string[] = [],
  limit = 3,
): BlogPost[] {
  const all = getAllBlogPosts();
  if (!all.length) return [];

  const preferred = preferredServiceSlugs.length
    ? all.filter((post) => preferredServiceSlugs.includes(post.serviceSlug))
    : [];
  const preferredSlugs = new Set(preferred.map((post) => post.slug));
  const rest = all.filter((post) => !preferredSlugs.has(post.slug));

  const take = (pool: BlogPost[], count: number, poolSeed: string): BlogPost[] => {
    if (!pool.length || count <= 0) return [];
    const start = hashSlug(poolSeed) % pool.length;
    return Array.from({ length: Math.min(count, pool.length) }, (_, i) => pool[(start + i) % pool.length]);
  };

  const picked = take(preferred, limit, seed);
  return picked.length >= limit
    ? picked
    : [...picked, ...take(rest, limit - picked.length, `${seed}-topup`)];
}

// Blog posts that link to a given service — used on service pages to surface
// related advice articles and complete the internal-linking loop the other way.
export function getBlogPostsForService(serviceSlug: string, limit = 3): BlogPost[] {
  return getAllBlogPosts()
    .filter((post) => post.serviceSlug === serviceSlug)
    .slice(0, limit);
}

// Pull related repair-advice posts for a service, drawing first on posts tagged
// to the service itself, then topping up from related services (in order). This
// stops tightly-focused pages like PS5 HDMI Port Repair — which have no directly
// tagged posts — from rendering an empty "Related Repair Advice" section.
export function getBlogPostsForServices(serviceSlugs: string[], limit = 3): BlogPost[] {
  const seen = new Set<string>();
  const result: BlogPost[] = [];
  for (const slug of serviceSlugs) {
    for (const post of getAllBlogPosts()) {
      if (post.serviceSlug === slug && !seen.has(post.slug)) {
        seen.add(post.slug);
        result.push(post);
        if (result.length >= limit) return result;
      }
    }
  }
  return result;
}

export function formatBlogDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}
