# Phase 6: Internal Linking & Site Architecture Plan

**Goal:** Ensure every page is reachable within **3 clicks** from the homepage, eliminate orphan pages, and pass PageRank from high-authority hubs to commercial city, course, and college pages.

---

## 1. Hub-and-Spoke Architecture

### Hub 1: Online Degrees Hub (`/online-degree-certification/`)
* **Spokes (Course Pages):**
  * `/online-degree-certification/online-mba/`
  * `/online-degree-certification/online-bba/`
  * `/online-degree-certification/online-bca/`
  * `/online-degree-certification/online-mcom/`
  * `/online-degree-certification/online-mca/`
* **Sub-Spokes (Blogs & Comparisons):**
  * Fees, Eligibility, Syllabus, Placements, and `X vs Y` comparison blogs link **up** to the respective Course Page and **across** to relevant College Pages.

### Hub 2: MBA Colleges Hub (`/colleges/`)
* **Spokes (City Pages):**
  * Existing: Pune, Mumbai, Delhi NCR, Greater Noida, Jaipur, Bangalore, Hyderabad, Ahmedabad, Kolkata.
  * To Create: Noida, Ghaziabad, Dehradun, Chennai, Chandigarh, Lucknow, Indore.
* **Sub-Spokes (Individual College Pages):**
  * `/colleges/[slug]/` links **up** to its City Page (`MBA colleges in [City]`) and **across** to 3–5 similar colleges in the same city/fee bracket.

---

## 2. Automated & Template Modules to Add/Verify
1. **Breadcrumbs (`BreadcrumbList` JSON-LD):** `Home > Colleges > MBA Colleges in Pune > [College Name]`.
2. **Related Colleges Module:** Show 4–6 colleges in the same city or similar fee range on every college page.
3. **Nearby Cities Module:** On every city page, link to 4–5 nearby/competing MBA hubs (e.g., Pune -> Mumbai, Bangalore, Hyderabad, Ahmedabad).
4. **Footer & Sidebar Links:** Top 6 courses + Top 10 cities linked site-wide from the footer.
5. **Descriptive Anchor Text:** Always use keyword-rich anchors (e.g., `"Online MBA fees in India"`, `"top MBA colleges in Pune"`) instead of `"click here"` or `"read more"`.
