-- Content only: adds the public GitHub projects that are missing from the portfolio and sets the display order.
-- Runs once. Existing projects keep their content; only "displayOrder" changes. A new, empty database is left empty.
-- Images are in public/portfolio: <slug>-cover.webp is images[0], <slug>-1..5.webp are the rest.
DO $migration$
DECLARE
  items JSONB := $json$[
  {
    "slug": "eventops-event-operations-platform",
    "title": "EventOps – Event Operations Platform",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/eventops",
    "shortDescription": "A web platform for running events on the day. Attendees register and receive QR tickets, staff scan them at the gates, and coordinators see what is stuck, why, and what to do about it. Built with React, Fastify, and SQLite.",
    "fullDescription": "EventOps covers an event from registration to check-in. Attendees register and receive a QR ticket, gate staff scan it by camera, USB scanner, or typed code, and coordinators follow everything from one control room.\n\nThe control room lists crowded gates, tasks that block other tasks, and late vendors, each with a suggested action. Staff can be moved from a quiet gate to a busy one with a single button. Before the event, a simulation estimates queues for a given number of staff and arrival pattern.\n\nThis is a personal project built with AI-assisted development. The events, attendees, and numbers shown are sample data.",
    "problem": "On the day of an event, registration, gates, crew tasks, and vendors are usually tracked in separate chats and sheets. By the time a queue is noticed, it is already long, and nobody can say which task or vendor caused the delay.",
    "solution": "Everything runs on one set of data, updated live, so problems surface with their cause.\n\n- Bottleneck detection covers gates, dependent tasks, and vendors in one prioritised list.\n- Ticket quotas cannot be exceeded, and check-in keeps recording when the network drops.\n- Access is separated for admins, coordinators, gate staff, and crew.\n- A queue simulation helps plan staffing before the event.\n- Behaviour is checked by 101 automated tests.",
    "cvHighlight": "Built an event operations platform with React, Fastify, and SQLite covering QR ticketing, gate check-in, task tracking, and bottleneck detection",
    "technologies": [
      "TypeScript",
      "React",
      "Vite",
      "Fastify",
      "SQLite",
      "REST API"
    ],
    "images": [
      null,
      "Control room with gate queues and suggested actions",
      "Public registration page",
      "Attendee list with ticket status",
      "Crew task board",
      "Queue simulation before the event"
    ]
  },
  {
    "slug": "pinjam-dong-asset-booking",
    "title": "Pinjam Dong – Room, Vehicle & Equipment Booking",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/pinjam-dong",
    "shortDescription": "A booking system for meeting rooms, official vehicles, and equipment that refuses schedule conflicts, with approvals, handover tracking, a daily board, a calendar, and usage reports. Built with Laravel 13 for companies and government offices.",
    "fullDescription": "Pinjam Dong puts every shared asset in one schedule. Employees pick a room, vehicle, or tool and a time, approvers decide on requests, and handover and return are recorded so it is clear who holds what.\n\nThe daily board shows all assets on one timeline. A calendar adds month, week, and day views, and reports show how much each asset is used, with CSV export.\n\nThis is a personal project built with AI-assisted development. The assets, people, and bookings shown are sample data.",
    "problem": "Shared rooms and vehicles are often booked through chat or paper. Two people can end up with the same slot, stock of portable equipment is unclear, and late returns are only noticed when the next borrower arrives.",
    "solution": "A request locks its slot from the moment it is sent, so a conflict is rejected instead of discovered later.\n\n- The lock was tested with 16 simultaneous requests for one slot: exactly one succeeded on MariaDB and SQLite.\n- Equipment is tracked by quantity, so four projectors can be lent to four people and the fifth request is refused.\n- Each asset can have its own approver or be approved automatically.\n- Late returns are highlighted on the board.\n- Rules are checked by 104 automated tests.",
    "cvHighlight": "Built an asset booking system with Laravel 13 that prevents double booking under simultaneous requests, with approvals, handover tracking, and reports",
    "technologies": [
      "Laravel",
      "PHP",
      "Tailwind CSS",
      "JavaScript",
      "MySQL",
      "SQLite"
    ],
    "images": [
      null,
      "Daily board with all assets on one timeline",
      "Weekly calendar",
      "Approval queue",
      "Asset list",
      "Usage report"
    ]
  },
  {
    "slug": "tripledger-trip-planner-shared-expenses",
    "title": "TripLedger – Trip Planner & Shared Expenses",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/TripLedger",
    "shortDescription": "A web app for planning a trip alone or in a group, then working out who paid for what and who owes whom using the fewest transfers. Built with Next.js, Drizzle ORM, and PostgreSQL.",
    "fullDescription": "TripLedger keeps the plan and the money of a trip together. Participants share destinations, a daily itinerary, reservations, and a budget per category, then record expenses as they happen.\n\nAn expense can have several payers and be split equally, by amount, by percentage, or by share, including in foreign currencies. Every balance can be traced back to the expenses behind it, and a summary can be copied to a group chat.\n\nThis is a personal project built with AI-assisted development. The trip and amounts shown are sample data.",
    "problem": "After a group trip, settling shared costs takes longer than it should. Receipts are spread across chats, several people paid for different things, and the final numbers are hard to trust because nobody can see how they were reached.",
    "solution": "Balances are calculated from recorded expenses and simplified into a short list of transfers.\n\n- The settlement view shows the shortest payment list next to the original debts.\n- The budget separates money spent from money committed through reservations.\n- Participants join through an invitation link, or can be added without an account.\n- Calculations and access rules are checked by 127 automated tests.",
    "cvHighlight": "Built a trip planning and expense sharing app with Next.js and PostgreSQL that simplifies group debts into the fewest transfers",
    "technologies": [
      "TypeScript",
      "Next.js",
      "React",
      "Drizzle ORM",
      "PostgreSQL",
      "Tailwind CSS"
    ],
    "images": [
      null,
      "Trip summary with your balance",
      "Daily itinerary",
      "Shared expenses",
      "Settlement with the fewest transfers",
      "Budget by category"
    ]
  },
  {
    "slug": "neural-3d-neural-network",
    "title": "NEURAL – Interactive 3D Neural Network",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/NEURAL",
    "shortDescription": "A landing page built around a working neural network in 3D. Draw a digit and watch 122 nodes and 2,720 connections from a trained model decide what it is. Built with Three.js, custom GLSL shaders, and a model trained in Python.",
    "fullDescription": "NEURAL lets visitors look inside a decision made by a small neural network. They draw a digit, the network guesses it in the browser, and the 3D scene shows which neurons contributed.\n\nThe pulses follow the real contribution of each connection: orange supports an answer, blue opposes it. Visitors can select a neuron, see the pattern it responds to, switch it off, and watch the guess change. Scrolling moves the camera from the drawing through each layer to the result.\n\nThis is a personal project built with AI-assisted development. NEURAL is a fictional company. The training data is the UCI Optical Recognition of Handwritten Digits dataset (CC BY 4.0).",
    "problem": "Explanations of neural networks often rely on decorative animation that has nothing to do with a real model. People see glowing dots, but not how an input becomes an answer.",
    "solution": "The visuals are driven by the weights and activations of a trained model, so what moves on screen is what the network computed.\n\n- Inference runs in the browser, without a server.\n- Custom shaders draw the nodes, connections, light, and particles.\n- It works with keyboard and touch, respects reduced motion, and stays usable without WebGL.\n- Model and interaction logic are checked by 23 automated tests.",
    "cvHighlight": "Built an interactive 3D visualisation of a trained digit recognition network with Three.js and GLSL, running inference in the browser",
    "technologies": [
      "TypeScript",
      "Three.js",
      "GLSL",
      "GSAP",
      "Vite",
      "Python"
    ],
    "images": [
      null,
      "Draw a digit and the network guesses it",
      "The drawing becomes 64 input values",
      "Moving towards the first layer",
      "Inside the first layer of 32 neurons",
      "Which pixels support or oppose the answer"
    ]
  },
  {
    "slug": "ai-detective-mystery-investigation-game",
    "title": "AI Detective – Mystery Investigation Game",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/project-investigasi-kasus-misteri",
    "shortDescription": "An Indonesian-language detective game for the browser. Players examine locations, question suspects in their own words, break lies with evidence, and build a case file. AI plays the suspects while the game engine keeps the facts fixed.",
    "fullDescription": "AI Detective offers three cases set in Semarang, Surakarta, and the Java Sea, from easy to hard. Players have limited time to examine locations, interview suspects, and connect statements with evidence before naming the culprit.\n\nWith an API key, typed questions are answered by Claude in character. Without one, the game runs in a scripted mode in which every case can still be solved.\n\nThis is a personal project built with AI-assisted development. The characters and cases are fictional, and the screenshots show the scripted mode.",
    "problem": "Letting a language model run a mystery game is risky: it can invent evidence, contradict itself, or reveal the culprit. The game then stops being fair to the player.",
    "solution": "The facts of each case live in the game engine. The model only gives the suspects a voice.\n\n- Clues, time costs, and scoring are decided by the engine, not by the model.\n- Suspects change their statement only when the player shows evidence that contradicts it.\n- The API key stays on the server.\n- The engine, case data, prompts, and server are checked by 47 automated tests.",
    "cvHighlight": "Built a browser detective game with React and Express in which an LLM plays the suspects while a rule-based engine keeps case facts consistent",
    "technologies": [
      "TypeScript",
      "React",
      "Vite",
      "Express",
      "Claude API"
    ],
    "images": [
      null,
      "Three case files on the desk",
      "Case briefing",
      "Examining a location",
      "A new clue in the notebook",
      "Questioning a suspect"
    ]
  },
  {
    "slug": "manage-uangmu-yuk-personal-finance",
    "title": "Manage Uangmu Yuk – Personal Finance App",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/manage-uangmu-yuk",
    "shortDescription": "A personal finance app that turns every bank account, e-wallet, and wallet into a 3D glass jar of coins, so it is clear where the money is and how much is safe to spend today. All data stays in the browser.",
    "fullDescription": "Manage Uangmu Yuk is made for one person: its owner. Balances appear as coins in jars, savings goals as piggy banks, and a year of projected balances as stacks of coins.\n\nTransactions can be typed like a message, such as \"bakso 15rb gopay\". The app also handles budgets, recurring payments, debts and split bills, spending insights, what-if projections, and imports from bank messages or CSV.\n\nThis is a personal project built with AI-assisted development. The amounts shown are sample data.",
    "problem": "Many finance apps feel like spreadsheets and ask for access to financial data. Recording stops after a few days, and the simple question \"how much can I still spend today?\" remains unanswered.",
    "solution": "Recording takes one line, and the answer is visible on the first screen.\n\n- A daily safe-to-spend amount is calculated from the budget and the remaining days.\n- Quick entry understands Indonesian amounts, categories, and transfers between accounts.\n- Data is stored in the browser with IndexedDB. There is no account, server, or tracker.\n- It can be installed as a PWA when hosted over HTTPS.\n- Calculations and storage are checked by 74 automated tests.",
    "cvHighlight": "Built an offline-first personal finance PWA with React, Three.js, and IndexedDB, including quick text entry, budgets, and balance projections",
    "technologies": [
      "TypeScript",
      "React",
      "Three.js",
      "Vite",
      "IndexedDB",
      "PWA"
    ],
    "images": [
      null,
      "Accounts as jars of coins",
      "Budget by category",
      "Savings goals",
      "Financial health insights",
      "What-if balance projection"
    ]
  },
  {
    "slug": "aerolux-3d-business-jet",
    "title": "AEROLUX – Scroll-Driven 3D Business Jet",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/AEROLUX",
    "shortDescription": "A one-page site that takes apart a 3D business jet as you scroll, from the engine to the cabin. The aircraft is a fictional concept generated entirely from code, with no model files, textures, or stock images.",
    "fullDescription": "AEROLUX presents Camar 80, a fictional business jet, in nine scenes that move from dawn, into the hangar, and on to dusk. Scrolling opens the engine, lifts the cabin roof, and separates the aircraft into nine component groups with their function, material, and manufacturing method.\n\nVisitors can rotate the aircraft, read its dimensions on the model, download the specifications as CSV, and test whether a route is within range for a given number of passengers and speed.\n\nThis is a personal project built with AI-assisted development. The aircraft and its figures are a concept and must not be used for flight planning.",
    "problem": "Product pages for complex machines usually choose between a beautiful image and a dense specification sheet. Neither shows how the parts fit together.",
    "solution": "The aircraft itself is the navigation: each part of the page reveals one part of the machine.\n\n- The geometry is generated in TypeScript, so shape and specifications come from the same data.\n- The camera always follows the scroll position and never takes control away from the visitor.\n- A range calculator links payload and speed to distance.\n- The mission model, scroll story, and model dimensions are checked by 22 automated tests.",
    "cvHighlight": "Built a scroll-driven 3D product page with Three.js in which a business jet is generated from code and separated into nine component groups",
    "technologies": [
      "TypeScript",
      "Three.js",
      "Vite",
      "HTML",
      "CSS"
    ],
    "images": [
      null,
      "Opening scene above the clouds",
      "Inside the turbofan engine",
      "Cabin with the upper skin lifted",
      "Nine component groups",
      "Range calculator"
    ]
  },
  {
    "slug": "orbital-3d-space-journey",
    "title": "ORBITAL – 3D Journey Through Space",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/ORBITAL",
    "shortDescription": "A 3D website that travels from Earth orbit to the Whirlpool Galaxy. The farther you look, the older the light: each stop shows what was happening on Earth when that light left. Built with Three.js and custom planet shaders.",
    "fullDescription": "ORBITAL has six stops: Earth, Mars, Saturn, TRAPPIST-1e, and two planet candidates in the Andromeda and Whirlpool galaxies. The camera follows the scroll, and every planet can be rotated by dragging, with buttons, or with the arrow keys.\n\nThe navigation is an orbital rail of small planets drawn by the same shaders as the large ones. Two transitions pass through the cores of Andromeda and the Whirlpool Galaxy.\n\nThis is a personal project built with AI-assisted development. PA-99-N2 b and M51-ULS-1b are unconfirmed candidates, and their appearance here is imagined. Earth's coastlines use Natural Earth data.",
    "problem": "Astronomical distances are so large that the numbers stop meaning anything. A figure in light years is accurate, but it is hard to feel.",
    "solution": "Distance is translated into time and tied to moments people recognise.\n\n- Each stop pairs the age of the light with an event on Earth.\n- Planets are drawn with custom shaders instead of image textures.\n- Sources for the facts are documented in the repository.\n- The journey logic is checked by 18 automated tests.",
    "cvHighlight": "Built a scroll-driven 3D space journey with Three.js and custom GLSL planet shaders across six destinations",
    "technologies": [
      "TypeScript",
      "Three.js",
      "GLSL",
      "Vite"
    ],
    "images": [
      null,
      "Starting from Earth orbit",
      "Mars",
      "Saturn",
      "TRAPPIST-1e",
      "A planet candidate in the Whirlpool Galaxy"
    ]
  },
  {
    "slug": "gravity-interactive-physics-lab",
    "title": "GRAVITY – Interactive Physics Lab",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/GRAVITY",
    "shortDescription": "A landing page that behaves like a physics lab. Everything on screen can be pulled, thrown, and affected by a different force, across four experiments: gravity, collisions, magnets, and orbits.",
    "fullDescription": "GRAVITY has four experiment tables. Visitors throw solid letters and change the strength and direction of gravity, collide two carts on an air track, watch iron filings follow a magnetic field, and launch satellites like a slingshot.\n\nEach table shows its result as something readable: momentum and energy before and after a collision, field lines around the magnets, or the predicted path of a satellite before it is released.\n\nThis is a personal project built with AI-assisted development. The page lists what the simulation simplifies.",
    "problem": "Physics is often taught through formulas first. The link between a number in an equation and what actually happens is easy to miss without trying it.",
    "solution": "The formulas run underneath, and the visitor works with the objects.\n\n- Matter.js handles the solid bodies, while magnetism and orbits use their own models drawn on Canvas 2D.\n- Mass, elasticity, field strength, and gravity can be changed while the simulation runs.\n- Every experiment can also be operated from the keyboard.\n- The physical laws are checked by 27 automated tests.",
    "cvHighlight": "Built an interactive physics lab with TypeScript, Canvas 2D, and Matter.js covering gravity, collisions, magnetism, and orbits",
    "technologies": [
      "TypeScript",
      "Matter.js",
      "Vite",
      "HTML",
      "CSS"
    ],
    "images": [
      null,
      "Letters as solid objects under gravity",
      "Collision on an air track",
      "Iron filings around two magnets",
      "Satellites in orbit",
      "What the simulation simplifies"
    ]
  },
  {
    "slug": "portfolio-website-cms",
    "title": "Portfolio Website & CMS",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": true,
    "githubUrl": "https://github.com/hanifalmahmudlubis/Portofolio-Hanif",
    "shortDescription": "This website: a portfolio with its own admin panel for managing projects, experience, certificates, skills, and messages, plus a CV generated from the same data. Built with Next.js, Prisma, and PostgreSQL, and deployed on Vercel.",
    "fullDescription": "The public site presents projects, experience, skills, and certificates. Behind it is an admin panel where all of that content is managed without changing code.\n\nProjects support drafts, a display order, multiple images, and shared technology tags. The same data produces a PDF CV, and an updated CV can be imported to refresh the site. Messages from the contact form arrive in the admin inbox.\n\nThis is a personal project built with AI-assisted development.",
    "problem": "A portfolio written directly in code goes out of date, because each new project needs an edit and a deployment. The CV then drifts away from what the site says.",
    "solution": "One database feeds the website, the admin panel, and the CV.\n\n- Admin routes and every write endpoint require an authenticated admin session.\n- Images are uploaded to Vercel Blob, with size and type checks.\n- Moving a project to a new position shifts the others automatically.\n- CV imports are previewed before anything is saved.\n- Validation, CV generation, and the main flows are covered by unit and end-to-end tests.",
    "cvHighlight": "Built a portfolio website and CMS with Next.js, Prisma, and PostgreSQL, including a PDF CV generated from the same content",
    "technologies": [
      "TypeScript",
      "Next.js",
      "React",
      "Tailwind CSS",
      "PostgreSQL",
      "Prisma",
      "Vercel"
    ],
    "images": [
      null,
      "Home page",
      "Project list",
      "Project case study",
      "Project gallery",
      "Editing a project in the admin panel"
    ]
  },
  {
    "slug": "cicilan-manager-installment-tracker",
    "title": "Cicilan Manager – Installment & Payment Tracker",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": false,
    "githubUrl": "https://github.com/hanifalmahmudlubis/cicilanmanageapp",
    "shortDescription": "A web app for recording installments, payments, and photos of payment receipts, with Excel and PDF reports that include the receipts. Built with Laravel 13.",
    "fullDescription": "Each user registers installments with a monthly amount, a term, and a first due date, then records payments as they are made. The app calculates the total, the amount paid, the remainder, and the next due date.\n\nA card view shows which months have been paid. Reports can be downloaded as Excel, with receipt images in the cells, or as PDF, with receipts attached.\n\nThis is a personal project built with AI-assisted development. The installments shown are sample data.",
    "problem": "Payment receipts for installments end up scattered in a phone gallery. When a payment is questioned, it takes time to find the proof and work out how much is left.",
    "solution": "Every payment is stored together with its proof.\n\n- Amounts are stored as whole rupiah to avoid rounding errors.\n- Receipt files are private and can only be opened by their owner.\n- Partial and double payments are counted by money paid, so the remaining months stay accurate.\n- Main flows are checked by automated tests.",
    "cvHighlight": "Built an installment tracker with Laravel 13 that stores payment receipts privately and exports Excel and PDF reports",
    "technologies": [
      "Laravel",
      "PHP",
      "SQLite",
      "MySQL",
      "HTML",
      "CSS"
    ],
    "images": [
      null,
      "Installment overview",
      "Installment detail with payment card",
      "Adding an installment",
      "Payment history",
      "Sign in"
    ]
  },
  {
    "slug": "servicehub-it-service-management-design",
    "title": "ServiceHub – IT Service Management (Design Stage)",
    "category": "Web Development",
    "projectType": "Personal Project",
    "year": 2026,
    "featured": false,
    "githubUrl": "https://github.com/hanifalmahmudlubis/ticketing-service-hub",
    "shortDescription": "The system design for an IT service management application: incident tickets, SLAs based on working hours, notifications, dashboards, and an audit trail. This project is at the design stage and has no application code yet.",
    "fullDescription": "ServiceHub is planned as an application for recording, handling, and monitoring IT service requests, installed separately for each company.\n\nThe repository currently contains the product requirements, architecture, database design, ticket lifecycle, security design, design system, roadmap, and risk assessment. Implementation has not started. The listed technologies are the planned stack, and the images are UI mockups based on the design system, filled with sample data.\n\nThis is a personal project built with AI-assisted development.",
    "problem": "IT requests that arrive through chat and phone calls are easy to lose. Without clear statuses, priorities, and deadlines, nobody can tell which requests are late or who is responsible.",
    "solution": "The rules are defined before the code is written.\n\n- Ticket statuses and allowed transitions are specified in a single state model.\n- SLA time is calculated from working hours and pauses while a ticket waits for the requester.\n- The application is designed as one modular Laravel system with a separate database for each company.\n- Access rights, threats, and personal data are covered in a security document.",
    "cvHighlight": "Designed an IT service management system, including requirements, architecture, database schema, ticket lifecycle, and security model",
    "technologies": [
      "Laravel",
      "Livewire",
      "Tailwind CSS",
      "PostgreSQL",
      "Docker"
    ],
    "images": [
      null,
      "UI mockup: technician queue",
      "UI mockup: ticket detail",
      "UI mockup: supervisor dashboard",
      "UI mockup: employee report form",
      "UI mockup: SLA and working hours"
    ]
  },
  {
    "slug": "online-course-website",
    "title": "Hanif Course – Online Course Website",
    "category": "Web Development",
    "projectType": "Academic Project",
    "year": 2025,
    "featured": false,
    "githubUrl": "https://github.com/hanifalmahmudlubis/Website-kursus",
    "shortDescription": "A course website where students browse playlists, watch lessons, leave comments, and save courses, while tutors manage their content from a separate panel. Built with PHP and MySQL.",
    "fullDescription": "Students can register, search for courses and tutors, open playlists, watch videos, like and comment on lessons, and bookmark playlists. Tutors have their own panel for playlists, lessons, and comments.\n\nThis is a learning project for practising PHP, MySQL, and complete CRUD flows. The courses and accounts shown are sample data.",
    "problem": "Learning videos that are shared one by one are hard to follow in order, and tutors have no single place to manage lessons and answer comments.",
    "solution": "Lessons are grouped into playlists, with separate areas for students and tutors.\n\n- Playlists and lessons can be added, updated, activated, and deleted.\n- Students can comment, like, and bookmark.\n- Courses and tutors can be searched.\n- The layout adapts to smaller screens and has a dark mode.",
    "cvHighlight": "Built a course website with PHP and MySQL, including student accounts, video playlists, comments, and a tutor panel",
    "technologies": [
      "PHP",
      "MySQL",
      "JavaScript",
      "HTML",
      "CSS"
    ],
    "images": [
      null,
      "Student home page",
      "Course list",
      "Playlist details",
      "Tutor dashboard",
      "Managing playlists"
    ]
  },
  {
    "slug": "item-lending-website",
    "title": "Peminjaman Barang – Item Lending Website",
    "category": "Web Development",
    "projectType": "Academic Project",
    "year": 2025,
    "featured": false,
    "githubUrl": "https://github.com/hanifalmahmudlubis/Peminjaman-barang",
    "shortDescription": "A website for borrowing school or office items. Users choose an item and send a request, and an admin approves it, tracks the loan, and confirms the return. Built with PHP and MySQL.",
    "fullDescription": "Users see the available items with their photos, request a quantity and period, and follow the status of their requests through notifications. The admin manages items and stock, handles requests, and records returns.\n\nThis is an early learning project for practising PHP, MySQL, and a complete request-to-return flow. Pinjam Dong later revisits the same problem with conflict checking and automated tests. The items and users shown are sample data.",
    "problem": "When loans are written in a notebook, it is hard to know which items are available, who has them, and when they should come back.",
    "solution": "Items, requests, loans, and returns are recorded in one place.\n\n- Stock is reduced when a loan is approved and restored when the item is returned.\n- Requests can be accepted or rejected, and the borrower is notified.\n- Item data and photos are managed from the admin panel.\n- Completed loans are kept as a history.",
    "cvHighlight": "Built an item lending website with PHP and MySQL covering requests, approvals, stock, and returns",
    "technologies": [
      "PHP",
      "MySQL",
      "JavaScript",
      "HTML",
      "CSS"
    ],
    "images": [
      null,
      "Item catalogue",
      "Admin dashboard",
      "Item data and stock",
      "Loan requests",
      "Items on loan"
    ]
  }
]$json$;
  technology_categories JSONB := $json${"React":"Framework","Next.js":"Framework","Vite":"Tools","Fastify":"Framework","Express":"Framework","TypeScript":"Programming","Three.js":"Framework","GLSL":"Programming","GSAP":"Framework","Matter.js":"Framework","Drizzle ORM":"Database","Prisma":"Database","IndexedDB":"Database","PWA":"Web development","Claude API":"Other technologies","Vercel":"Tools","Livewire":"Framework","Docker":"Tools"}$json$;
  position_slugs TEXT[] := ARRAY[
    'aviora-human-capital-management-system-hcms',
    'finance-portal-sso-integration-maintenance',
    'sigma-system-integrated-management-audit',
    'hcms-human-capital-management-system',
    'eventops-event-operations-platform',
    'sktm-eligibility-recommendation-system',
    'pinjam-dong-asset-booking',
    'tripledger-trip-planner-shared-expenses',
    'kisi-ai-powered-cpns-exam-simulator',
    'info-loker-it',
    'neural-3d-neural-network',
    'ai-detective-mystery-investigation-game',
    'jastipku-marketplace-jastip',
    'manage-uangmu-yuk-personal-finance',
    'aerolux-3d-business-jet',
    'orbital-3d-space-journey',
    'gravity-interactive-physics-lab',
    'portfolio-website-cms',
    'gis-government-offices-medan',
    'clinic-management-mobile-application',
    'cicilan-manager-installment-tracker',
    'servicehub-it-service-management-design',
    'online-course-website',
    'item-lending-website'
  ];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Project") THEN RETURN; END IF;

  -- Skip anything the admin has already added, by slug or repository.
  SELECT COALESCE(jsonb_agg(i), '[]') INTO items FROM jsonb_array_elements(items) i
  WHERE NOT EXISTS (
    SELECT 1 FROM "Project" p WHERE p.slug = i->>'slug'
      OR lower(rtrim(p."githubUrl", '/')) = lower(i->>'githubUrl')
  );

  -- New technologies stay out of the Skills section and the CV until the admin enables them.
  INSERT INTO "Technology" (id, name, category, "showInSkills")
  SELECT 'project_tech_' || md5(t.name), t.name, COALESCE(technology_categories->>t.name, 'Other technologies'), false
  FROM (SELECT DISTINCT jsonb_array_elements_text(i->'technologies') AS name FROM jsonb_array_elements(items) i) t
  WHERE NOT EXISTS (SELECT 1 FROM "Technology" e WHERE lower(e.name) = lower(t.name));

  INSERT INTO "Project" (id, title, slug, "shortDescription", "fullDescription", category, "projectType", year,
    problem, solution, "cvHighlights", "githubUrl", featured, published, "updatedAt")
  SELECT 'project_' || md5(i->>'slug'), i->>'title', i->>'slug', i->>'shortDescription', i->>'fullDescription',
    i->>'category', i->>'projectType', (i->>'year')::int, i->>'problem', i->>'solution', ARRAY[i->>'cvHighlight'],
    i->>'githubUrl', (i->>'featured')::boolean, true, CURRENT_TIMESTAMP
  FROM jsonb_array_elements(items) i;

  INSERT INTO "ProjectImage" (id, "projectId", "imageUrl", caption, "isThumbnail", "displayOrder")
  SELECT 'image_' || md5((i->>'slug') || g.n), 'project_' || md5(i->>'slug'),
    '/uploads/projects/' || (i->>'slug') || CASE WHEN g.n = 1 THEN '-cover' ELSE '-' || (g.n - 1) END || '.webp',
    g.caption, g.n = 1, g.n - 1
  FROM jsonb_array_elements(items) i, jsonb_array_elements_text(i->'images') WITH ORDINALITY g(caption, n);

  INSERT INTO "ProjectTechnology" ("projectId", "technologyId")
  SELECT 'project_' || md5(i->>'slug'),
    (SELECT e.id FROM "Technology" e WHERE lower(e.name) = lower(t.name) ORDER BY e.id LIMIT 1)
  FROM jsonb_array_elements(items) i, jsonb_array_elements_text(i->'technologies') t(name);

  -- The CV lists every published project that is not excluded; keep the current CV as it is.
  INSERT INTO "SiteSettings" (id, "updatedAt") VALUES ('portfolio', CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING;
  UPDATE "SiteSettings" s SET "cvPreferences" = jsonb_set(p.value, '{excludedProjectIds}',
    COALESCE(p.value->'excludedProjectIds', '[]') ||
    (SELECT COALESCE(jsonb_agg('project_' || md5(i->>'slug')), '[]') FROM jsonb_array_elements(items) i))
  FROM (SELECT id, COALESCE("cvPreferences", '{"includePhoto":false,"excludedProjectIds":[],"excludedExperienceIds":[],"excludedCertificateIds":[]}') AS value
    FROM "SiteSettings") p
  WHERE s.id = 'portfolio' AND p.id = s.id;

  -- Projects not listed above keep their relative order at the end.
  UPDATE "Project" p SET "displayOrder" = o.position
  FROM (SELECT id, row_number() OVER (ORDER BY array_position(position_slugs, slug) NULLS LAST, "displayOrder", "createdAt" DESC) AS position
    FROM "Project") o
  WHERE o.id = p.id;
END
$migration$;
