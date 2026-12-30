# WHEAT Foundation Website

Website for **WHEAT**, the Watchung Hills Education and Technology
Foundation, a 501(c)(3)-eligible nonprofit supporting STEM, robotics, and
technology education programs (including the Wheat Robotics team).

## Structure

Static HTML/CSS/JS site, no build step required.

```
index.html            Home, with the month-by-month robot season
about.html            Mission, history, board
programs.html         Programs WHEAT supports
get-involved.html     Donate, volunteer, sponsor
contact.html          Contact form and details
css/styles.css        Shared stylesheet
js/main.js            Menu button, footer year, Web3Forms contact form, mailto volunteer form
js/app.js             Glass panels, season tabs, hero depth, copy buttons
assets/images/scene/  Rendered wheat field and robot pictures
assets/images/        Team photos, awards, board headshots, logo
tools/robot-pictures/ Source for the scene pictures, with its own README (not published)
```

The robot in the pictures is a simplified model based on photos of the
team's 2026 robot, not the real CAD. Each month of the season section uses
a full scene (`march.webp`), the robot so far (`march-old.webp`) and the
parts added that month (`march-new.webp`).

## Running locally

No build tools needed. Page links have no `.html` (Vercel's `cleanUrls`),
so use a server that supports that, e.g.:

```bash
npx serve -l 4173 .
```

Then open `http://localhost:4173`.

## Content

Real organizational details have been filled in from public sources
(WHEAT's IRS filings, GuideStar/CauseIQ, and Team 41's own site/socials):
EIN 26-3031711, mailing address (108 Stirling Rd, Warren, NJ 07059),
2010 incorporation, 1997 team founding, board president, and Team 41's
competition history, advisors, and sponsors.

## Content still needed

A few things remain placeholders (marked `<em>(placeholder...)</em>` in
the HTML) because they aren't publicly available or the real WHEAT
website (wheatrobotics.org) has expired and is now a parked domain:

- A WHEAT phone number
- Online donation platform link (e.g. Zeffy, PayPal Giving Fund, Stripe) in [get-involved.html](get-involved.html)
- Full board roster beyond the current president (Anuj Shah) and Bo Li (board member)
- Exact meeting days/times and sponsorship dollar tiers
- Contact form: sends through Web3Forms (`data-web3form` in [js/main.js](js/main.js)). The access key is in [contact.html](contact.html); submissions go to board@wheatrobotics.org (the recipient is set in the Web3Forms dashboard)
- Volunteer form: still opens the visitor's email app (`data-mailto-form` in [js/main.js](js/main.js)): every option goes to board@wheatrobotics.org
- More photos: the pages use 2024-25 build season and 2025-26 Mount Olive shots from the team's Robotics Photos Drive folder; there are no banquet or parents-night photos there yet
