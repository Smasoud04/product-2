# Bailey Auto CRM 2.0

> A customer, service-history, and warranty management tool for a Bronx automotive shop manager.

**Partner:** Bailey Auto Repair & Customization · **Partner's role:** Shop manager  
**Team:** Sharaf Masoud (solo) · **Course:** CMP 464/343 Product 2  
**Last updated:** December 6, 2026  
**Demo:** Open `demo/Bailey_Auto_CRM_Website.html` in a modern browser for the standalone demonstration. The full React/Cloudflare application is not yet verified as deployed.

## 1. About the Partner

My project partner is the shop manager at Bailey Auto Repair & Customization, an automotive repair and vehicle customization shop in the Bronx. The manager handles customer-facing service records and needs to identify returning customers, locate previous repairs, and check warranty coverage. The shop currently relies on paper records for these tasks. The manager’s goal is to centralize customer information, invoices and warranties so that records are easier to track.

## 2. Discovery Log

**Status:** Both conversation dates and manager feedback have been provided. Interview formats and measured impact remain unconfirmed.

### Conversation #1 — November 12, 2026
- **Date and format:** November 12, 2026; format not confirmed
- **Participant:** Shop manager
- **Their goals:** A centralized database to store customer information, track invoices and warranties, and keep shop records organized.
- **How the work happens today:** Paper-based customer and repair records.
- **Pain points:** Losing track of customer information and difficulty finding past repairs and warranties. Frequency and time lost have not been measured.
- **Tools they use now:** Paper records.
- **Desired solution:** A single database for customer information, invoices and warranty records.

### Conversation #2 — November 19, 2026
- **Date and format:** November 19, 2026; format not confirmed
- **Participant:** Shop manager
- **Feedback on the MVP:** The manager found the records neatly organized and appreciated having information stored together rather than relying on loose paperwork.
- **Benefits:** Easier retrieval of customer information and reduced risk of losing paper records.
- **Suggested changes:** None requested.
- **Direct quote:** “Made my life way easier. Now I don't have to scramble through papers, and I don't run the risk of losing papers and customer info.”

## 3. Workflow Map (Today)

The shop manager confirmed this workflow as an accurate representation of the existing paper-based process.

```mermaid
flowchart TD
  A["Customer arrives"] --> B["Manager records customer / vehicle on paper"]
  B --> C["Repair details written on paperwork"]
  C --> D["Documents filed"]
  D --> E["Customer returns for follow-up"]
  E --> F["Manager searches paper records 🔴 🔁"]
  F --> G["Checks prior repair and warranty information ❌"]
```

## 4. Problem Statement

When a customer returns to the shop and asks about a previous repair or warranty, the shop manager struggles to retrieve the relevant customer and service records. The records are maintained on paper, which makes locating them difficult. **Frequency and time cost have not yet been measured; verify these during discovery.** The existing workaround is manually finding the corresponding paperwork.

**They'll know this is solved when:** The manager can retrieve a known customer's records, identify a vehicle's repair history, and check recorded warranty status during a short usability test. A proposed target is 10 seconds per customer search; this target has not yet been validated with the partner.

## 5. Existing vs. Desired Solutions

| Area | Today (existing) | Desired | Gap |
|---|---|---|---|
| Customer lookup | Paper customer records | Searchable customer list | Manual paper search |
| Repair history | Paper repair documentation | History organized under a customer and vehicle | Past visits are hard to retrieve |
| Invoice tracking | Paper records | Centralized invoice tracking | Dedicated invoice functionality remains to be verified |
| Warranty lookup | Manually locate service details | Display warranty dates and status | Manual verification |

**Solution type:** Custom web app plus rule-based warranty calculation. It directly supports the existing vehicle/service workflow rather than requiring a separate paper process.

## 6. Features & Benefits

| Feature | Benefit | Scope |
|---|---|---|
| Search customers by normalized phone/name and vehicles by plate | Easier record retrieval | MVP |
| Display repair records chronologically | Faster review of service history | MVP |
| Store completion date and duration; calculate warranty expiration and status | Fewer manual warranty checks | MVP |
| Customer/vehicle records, repair orders, estimates | Preserve Product 1 capabilities | Existing |
| Notifications for expiring warranties | Proactive follow-ups | Later |
| Multi-user shop manager accounts | Shared workplace access | Later; requires secure authentication setup |

**Additional partner goal:** Dedicated invoice tracking is requested; repair orders and estimates are available in the prototype, but a complete invoice-management feature has not been verified.

**Not doing yet:** Importing historical paper files automatically; sending customer messages; taking payments; deploying the standalone local demo as a secure multi-user service.

## 7. Tech Stack & Architecture

**Surface:** Web, because shop staff can use a browser at the service counter.

| Piece | Choice | Why |
|---|---|---|
| Front end | React, TypeScript, Next.js-compatible app | Retain Product 1's existing interface and types |
| Back end | Cloudflare Workers API routes | Existing server-side request handlers |
| Data | Cloudflare D1 (SQLite) with Drizzle ORM | Linked customer, vehicle and repair records |
| Validation | Zod | Validate incoming data |
| Hosting | Original Sites/Cloudflare environment | Existing configuration; upgraded deployment not yet verified |
| Separate demo | Standalone HTML, JavaScript, browser localStorage | No server needed for a classroom demonstration; not shared or production-grade |

```mermaid
flowchart LR
  M["Shop manager searches or saves"] --> UI["React interface"]
  UI --> API["Cloudflare API routes"]
  API --> DB[("D1 / SQLite: customers, vehicles, repair orders")]
  API --> W["Warranty calculation logic"]
  W --> UI
```

**Warranty trigger → logic → action:** When a completed repair has a completion date and warranty duration, the system calculates the end date in calendar months and displays its status. Earlier records without verified dates remain undocumented rather than being assigned guessed warranty periods.

## 8. Solution Brief (For the Partner)

**The problem we heard:** Finding old customer paperwork, previous repair information, and warranties can be difficult when someone returns to the shop.

**What we're building:** A searchable system that puts customers, vehicles, repair histories, and service warranty dates in one place.

**How it could help:** Instead of looking through paper files, the manager can search for a customer or vehicle, see recorded service history, and check whether a documented warranty has expired.

**What you'll need to do:** Enter or verify customer information, completed repairs, completion dates, and warranty durations. Existing paper records are not automatically transferred.

**What it won't do yet:** Automatically import all old paper records, send notifications, or provide a verified shared multi-user production deployment.

## 9. Demo

### Standalone classroom demo

1. Open `demo/Bailey_Auto_CRM_Website.html` in a browser.
2. Select **Load sample records**. The entries are fictional.
3. Search **John Smith** or the example plate **DEMO123**.
4. Open the sample vehicle's repair history and inspect warranty status.
5. Create another fictional customer, vehicle and repair order.
6. Use **Export backup** to save the local demonstration data.

The demo stores information in the current browser's localStorage and does not share data across devices. **Do not enter real customer data.**

### Product 2 code and tests

The source implementation includes `lib/crm.ts`, `app/crm-app.tsx`, API routes and `drizzle/0002_warranty_tracking.sql`. The focused warranty/search test was run with:

```bash
node --experimental-strip-types --test tests/warranty.test.mjs
```

At the time of review, **3/3 focused tests passed**. This does not prove the full hosted application works. The full build, migration and manager authentication still require setup and end-to-end testing.

### Demo screenshots

The screenshots below were captured from the standalone browser-based demo using fictional records.

![CRM dashboard](screenshots/crm-dashboard.png)

![Customer records](screenshots/crm-customer-search.png)

![Repair history](screenshots/crm-repair-history.png)

![Warranty tracking](screenshots/crm-warranty-tracking.png)

### Verification performed

- **React/backend source:** The project includes `app/`, `components/`, `lib/`, `db/`, `drizzle/`, `tests/`, and `package.json`.
- **Focused Node tests:** `node --experimental-strip-types --test tests/warranty.test.mjs` passed all three tests.
- **Standalone browser demo:** Tested in headless Chromium: opening the dashboard, loading fictional data, displaying customers and repair orders, showing active and expired warranties, creating a customer, and searching by normalized phone number. No uncaught JavaScript errors were observed during the tested interactions.
- **Testing limitation:** The test runner blocked normal local-page navigation, so UI interactions were tested with the HTML inserted into a browser page and an in-memory storage substitute. Persistence through normal browser `localStorage`, deployment, authentication, database migrations, and the full React/backend integration have **not** been verified end-to-end. The demo should use fictional records only.

## 10. Partner Feedback

- **Date and format:** November 19, 2026; format not confirmed.
- **Direct quote:** “Made my life way easier. Now I don't have to scramble through papers, and I don't run the risk of losing papers and customer info.”
- **Second direct quote:** Not yet recorded.
- **What worked:** The manager appreciated the organized records, centralized storage and easier access to customer information.
- **What was confusing or broken:** No issues were reported in the feedback provided.
- **What they'd want next:** No changes were requested.
- **What I changed based on feedback:** No changes were requested by the manager.

The feedback describes the manager's experience; it does not establish that the prototype guarantees against data loss. Secure shared storage and production deployment remain unverified.

## 11. Team

Solo project: Sharaf Masoud.

## 12. What I Learned

This project illustrates how software development begins with understanding a real user's workflow. Moving from paper records to a centralized system requires organizing related customer, vehicle and repair information so it can be retrieved efficiently.

The main technical concepts covered were database relationships, search normalization, input validation, and calculating warranty expiration dates from repair completion dates. The standalone browser demo also demonstrates local storage and the difference between a local prototype and a shared production database.

ChatGPT assisted with planning and code review, as well as drafting documentation and implementation. The focused warranty and search tests passed, but the full hosted application has not been verified. One important correction during development was distinguishing the standalone browser demo from the original cloud application rather than treating them as equivalent.

For a future iteration, I would prioritize secure shared storage, reliable backups, dedicated invoice tracking and end-to-end testing before using the system with real customer information. I would also measure lookup times before and after introducing the CRM to evaluate its impact.


