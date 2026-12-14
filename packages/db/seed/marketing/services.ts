import type { services } from '../../schema/cms';

type ServiceSeed = typeof services.$inferInsert;

/**
 * Draft copy. See ./pages.ts for the rules it follows.
 *
 * **Order matters here and it is visible.** `sortOrder` decides the order of
 * the services chapter on the home page and the services index, and the home
 * page pairs each service with a drawn still by slug
 * (`components/public/home/stills/index.ts`). A service without a still in that
 * map still renders — it falls back — but it will not be showing a picture of
 * itself, so add one when adding a service here.
 *
 * `payment-integration` came off the site on 2026-08-29 and was held as a draft
 * until a gateway was live behind it (`docs/MEMORY.md`, question 17). Fonepay
 * has since been proven with real money, and on 2026-09-25 the founder asked
 * for it back on the site. Publishing it is one toggle in the admin panel.
 *
 * `ui-ux-design`, `seo` and `maintenance-hosting` were added on 2026-09-25 at
 * the founder's request. Maintenance and hosting is offered only for software
 * Softmato built — the founder's word, not a site that someone else built.
 *
 * **Every body has the same shape (founder, 2026-12-06):** a short lede, then
 * `## The problems we usually see`, `## How we handle it` (these two sit side
 * by side, and the service card's checklist reads the bold labels of the
 * second), `## What you get`, `## A good fit if you`, `## Common questions`
 * (full width, one `###` per question). Plain words, short sentences, no em
 * dashes: it should read like someone in Kathmandu wrote it. Still no claim
 * that needs evidence: no client names, prices, timelines or response times.
 */
export const serviceSeeds: ServiceSeed[] = [
  {
    slug: 'product-engineering',
    title: 'Product engineering',
    summary:
      'We take your idea and build it into a product people can use and pay for.',
    sortOrder: 1,
    metaDescription:
      'Product engineering in Nepal: we plan, build and launch your product, then keep improving it after real users arrive.',
    body: `Many good ideas stop at the planning stage. Others get built once and then sit still, because nobody knows how to take them further. We help you build the first version, launch it, and keep improving it after real people start using it.

## The problems we usually see

- The idea is clear in your head, but nobody has written down what the first version must do.
- A developer built half of it and left, and now nobody understands the code.
- It works in a demo, but breaks when real users and real money arrive.
- You pay every month, but you cannot see what has actually been built.

## How we handle it

- **We start small.** We agree on a first version that does a few things well, and we write it down before we build.
- **We plan the base first.** The database and structure are hard to change later, so we get them right early.
- **You see progress every week.** You get a working link to try, not only a status update.
- **We stay after launch.** We watch the system, fix what users find, and plan the next step with you.

## What you get

- A written scope for each stage, and an invoice at the end of that stage
- A working product online, with payments connected if you need them
- The full source code
- Simple notes on how it is built, so another team can take over if needed

## A good fit if you

- Want to launch a new app or online service for customers in Nepal
- Have a half-built product that needs someone to finish it properly
- Run a business and want to turn your way of working into software

## Common questions

### Which technology do you use?

Mostly PostgreSQL, TypeScript and Next.js, along with Nepali payment gateways we have already made work. If your project needs something else, we will tell you honestly.

### How long will it take?

It depends on what the first version must do. After our first talk we write a scope for each stage, so you know what is coming before the work starts.

### How much does it cost?

The price depends on the scope. Tell us about your project and we will send you a quote.`,
  },
  {
    slug: 'web-applications',
    title: 'Web applications',
    summary: 'Custom software for the way your business really works.',
    sortOrder: 2,
    metaDescription:
      'Custom web applications in Nepal: admin panels, portals and internal tools built around how your business already works.',
    body: `Many businesses still run on Excel sheets, WhatsApp groups and paper registers. That works for a while. Then the team grows, the data gets messy, and one wrong cell costs real money. We build web software that fits the way you already work.

## The problems we usually see

- Important data is spread across many Excel files, and nobody knows which one is the latest.
- Staff send reports on WhatsApp, and things get lost in the chat.
- Ready-made software forces you to change how you work, and still misses half of what you need.
- Everyone can see everything, because there are no proper roles or permissions.

## How we handle it

- **We learn your process first.** We sit with the people who do the work and see how it is done today.
- **We build around it.** The software follows your rules, your forms and your way of counting.
- **Right access for each person.** Owners, managers and staff each see only what they need.
- **Your data stays yours.** You can export it at any time, in a format you can open.

## What you get

- Internal tools, admin panels, customer portals or reports, made for your business
- Roles and permissions set up properly from the start
- Screens that work on phones, tablets and computers
- The source code, and a handover document that does not depend on us

## A good fit if you

- Run a school, clinic, hostel or shop that has outgrown its spreadsheets
- Need a portal where your customers can log in and check their orders or bills
- Have a team that loses hours every week making reports by hand

## Common questions

### Should I build custom software or buy a ready-made one?

If a ready-made product does the job, we will tell you, even if it means we do not get the work. Custom software costs more to own than to build, so it has to be worth it.

### What happens after it is built?

We can keep looking after it for you, or hand it over to your own team with full notes. Both are fine with us.

### How much does it cost?

The price depends on what the software must do. Tell us about your work and we will send you a quote.`,
  },
  {
    slug: 'mobile-apps',
    title: 'Mobile apps',
    summary:
      'Android and iOS apps from one codebase, with the server behind them.',
    sortOrder: 3,
    metaDescription:
      'Mobile app development in Nepal for Android and iOS from one codebase, with the server and admin panel behind it.',
    body: `In Nepal, most people meet your business on their phone. But an app is not a website on a small screen. The signal drops, people open it for a few seconds at a time, and every update has to pass the Play Store and App Store review.

## The problems we usually see

- The app works on Android but has bugs on iPhone, or the other way round.
- Users lose what they entered when the internet cuts out.
- Notifications are so noisy that people turn them off in the first week.
- The app is ready, but there is no proper way to manage it from the office.

## How we handle it

- **One codebase for both.** Android and iOS come from the same code, so a fix reaches both at once.
- **Built for weak signal.** Data is saved on the phone and syncs correctly when the internet comes back.
- **Useful notifications only.** We send what people actually need, and open the right screen when they tap.
- **The server and admin panel too.** You manage users, content and orders from your computer.

## What you get

- An app on the Play Store and the App Store
- The server and admin panel behind it
- Login, accounts and data sync that work
- The full source code

## A good fit if you

- Need the camera, location or other phone features
- Have users in places where the signal is weak or missing
- Expect customers to open your app every day

## Common questions

### Do I really need an app?

Not always. Many first projects work better as a fast website, which reaches more people for less money. If that is true for you, we will say so.

### Will the app work without internet?

If your users need it, yes. We decide early which parts must work offline, and build those parts for it.

### How do updates reach users?

We make the fix once and send the update to both stores together.`,
  },
  {
    slug: 'payment-integration',
    title: 'Payment integration',
    summary:
      'eSewa, Khalti, Fonepay and bank QR, set up so your books always match.',
    sortOrder: 6,
    metaDescription:
      'Nepali payment gateway integration: eSewa, Khalti, Fonepay and bank QR, with records that match the provider every time.',
    body: `Taking payments in Nepal is not one integration. Some customers pay with eSewa, some with Khalti, some scan a bank QR, and someone sends a screenshot at 11 at night. At the end of the month, the money you received must match what your system recorded.

## The problems we usually see

- A customer pays, but the order still shows as unpaid.
- The same payment gets recorded twice.
- Staff check payment screenshots by hand, one by one.
- The wallet balance and your own records never match at month end.

## How we handle it

- **We confirm with the provider.** We never trust only the page the customer lands on. We check every payment with eSewa, Khalti or Fonepay directly.
- **One payment, one record.** If a confirmation arrives twice, it is still saved once.
- **A wrong amount stops.** A payment for the wrong amount waits for a person to check it.
- **The system finds stuck payments.** A regular check finds failed payments before a customer has to call you.

We built all of this for our own products first, so we know where it usually breaks.

## What you get

- eSewa and Khalti with the full payment flow
- Fonepay and bank QR, with a simple approval queue for manual payments
- Reports that compare provider statements with your records and show any mismatch
- Refunds that are correct in your books, not only in the wallet

## A good fit if you

- Run an online shop or booking site that takes payments in Nepal
- Collect monthly fees, like a school, hostel or training centre
- Already have a gateway, but the numbers never add up

## Common questions

### Do card numbers or wallet PINs reach your servers?

No. Customers pay on the provider's own page. Card numbers and wallet PINs never touch our servers.

### Which gateways do you work with?

eSewa, Khalti, Fonepay and manual bank QR. If you need a different one, ask us.

### Is this just adding a payment button?

No. The button is the easy part. Most of the work is making sure every payment is recorded once, correctly, and can be checked later.`,
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX design',
    summary: 'Screens planned around the people who will use them.',
    sortOrder: 7,
    metaDescription:
      'UI and UX design in Nepal: user flows, wireframes and screen designs, built by us or handed to your team ready to build.',
    body: `A lot of software is hard to use because nobody planned it. Screens were added one at a time until nobody could find anything. We plan how the software should work before we decide how it should look.

## The problems we usually see

- Users call your staff because they cannot find a simple button.
- Every screen looks a little different from the last one.
- The mockup looked great, but nobody planned for empty pages, errors or long lists.
- Developers guess what the designer meant, and the finished app looks nothing like the design.

## How we handle it

- **We watch how people work.** We talk to the people who will use it and see how they work today.
- **Flow first, colour later.** We plan the steps and layout with simple wireframes before any styling.
- **Every state is drawn.** Empty, loading, error and full pages are all designed, not left to chance.
- **A small set of rules.** A few clear rules for colours, text and buttons that your team can follow.

## What you get

- User flows and wireframes
- Final screen designs in your brand colours
- A small design system with parts that can be reused
- A walkthrough of the thinking behind each decision

## A good fit if you

- Are starting a new app or website and want it planned properly
- Have software that works, but users find it confusing
- Have your own developers who need clear designs to build from

## Common questions

### Can you only design, and let my team build it?

Yes. You get design files your team can build from, and we walk them through why each decision was made.

### What if you build it too?

Then design and code move together, and nothing gets lost between two teams.`,
  },
  {
    slug: 'seo',
    title: 'SEO',
    summary: 'Websites that Google can read and customers can find.',
    sortOrder: 5,
    metaDescription:
      'Technical SEO in Nepal: fast pages, clear titles, structured data and redirects, for new websites and ones you already run.',
    body: `Search engines can only rank what they can read. Many websites make that hard without knowing it. Pages open slowly on mobile data, every page has the same title, and images have no description.

## The problems we usually see

- Your website does not show up when people search for your business name.
- Every page has the same title in Google results.
- The site takes too long to open on mobile data.
- After a redesign, old links broke and the site lost its search traffic.

## How we handle it

- **A clean technical base.** Pages load from the server, links are simple, and there is a proper sitemap.
- **Titles written for each page.** Every page gets its own title and description that say what it is about.
- **Structured data.** We describe your business, products and articles in the format Google understands.
- **Faster pages.** We cut down images, fonts and scripts until the site opens quickly on a phone.

## What you get

- Proper titles, descriptions and a sitemap
- Structured data for your business
- Redirects, so old links keep working
- A clear list of what we changed, and why

## A good fit if you

- Are launching a new website and want it found from day one
- Have a site that is slow or hard to find
- Are about to redesign your site and cannot lose your current traffic

## Common questions

### Can you get us to the top of Google?

Nobody can promise a position on Google, and anyone who does is guessing. We remove every technical reason for you not to be found, and show you what changed.

### Is this for new websites or existing ones?

Both. For a new site we build it right from the start. For an existing site we find what is holding it back and fix it.`,
  },
  {
    slug: 'maintenance-hosting',
    title: 'Maintenance & hosting',
    summary: 'We keep what we built running, updated and backed up.',
    sortOrder: 8,
    metaDescription:
      'Maintenance and hosting for the websites and apps Softmato builds: updates, checked backups, monitoring and fixes after launch.',
    body: `Software is never fully finished. Libraries get old, SSL certificates expire, and real users find problems that testing missed. When we build something for you, looking after it is part of the same job.

## The problems we usually see

- The website went down, and you found out from a customer.
- The developer who built it can no longer be reached.
- Backups exist, but nobody knows if they actually work.
- Small changes wait for weeks because newer work always comes first.

## How we handle it

- **Hosting in your name.** The server and domain stay yours, whoever looks after them.
- **Tested updates.** We update the framework and libraries, and test them before they go live.
- **Backups we restore.** We check backups by restoring them, not only by taking them.
- **Monitoring.** A check finds the problem before your customer does.

## What you get

- Hosting, domain and SSL set up in your name
- Regular updates and security patches
- Backups that have been tested
- Small fixes and changes planned in, not left in a queue

## A good fit if you

- Had us build your website or app
- Want someone watching it so you can focus on your business
- Do not have your own tech team

## Common questions

### Can you look after a website someone else built?

No. We only look after software we built, because we know how it is put together. That is what lets us do it properly.

### What happens if something breaks?

Tell us and we fix it. Because we built it, we know where to look.`,
  },
  {
    slug: 'social-media-marketing',
    title: 'Social media marketing',
    summary:
      'Posts, pages and ads that bring the right people to your business.',
    sortOrder: 4,
    metaDescription:
      'Social media marketing in Nepal: page setup, regular content, paid ads on Facebook and Instagram, and a monthly report you can read.',
    body: `Most customers in Nepal look at your Facebook or Instagram page before they call you. If the page is empty, or posts only when someone remembers, they go to the next business. We run your social media so it looks alive and brings real enquiries.

## The problems we usually see

- The page was set up once, and nobody has posted for weeks.
- Posts get few views, and the people who see them are not your customers.
- Money goes into boosting posts, but nobody can say what it brought back.
- Messages and comments wait days for an answer.

## How we handle it

- **We set the page up properly.** Name, photo, contact details and buttons are checked, so people can reach you in one tap.
- **We plan content for the month.** Posts follow a plan that fits your business, not whatever comes to mind that day.
- **We run ads with a purpose.** Each ad has one goal, such as messages or calls, and we stop the ones that do not work.
- **You get a report you can read.** Every month we show what we posted, what worked and what we change next.

## What you get

- A cleaned-up page on Facebook and Instagram, and on TikTok or LinkedIn if they suit you
- Posts, short-form content and captions made for your business
- Ad management on Facebook and Instagram
- A monthly report and a call to talk through it

## A good fit if you

- Run a shop, school, clinic or service business that customers find through Facebook and Instagram
- Have a page that has gone quiet and want it looked after
- Spend on ads now and want to know what they bring

## Common questions

### Can you promise more followers or sales?

No. Nobody can promise that, and anyone who does is guessing. We do the work properly and show you the numbers every month, so you can see what is happening.

### Do you also build the website?

We can. A page and a website work best together, and we build both. You can also hire us for the social media alone.

### How much does it cost?

It depends on how much you want us to look after. Tell us about your business and we will send you a quote.`,
  },
];
