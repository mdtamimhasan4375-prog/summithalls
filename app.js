/* SummitHalls — conference venue booking for Dhaka.
   All state stays in this browser (localStorage). Passwords are stored only as
   salted SHA-256 hashes and are never sent anywhere. */
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'৳'+Math.round(n).toLocaleString('en-IN');
const store={get(k,d){try{const v=localStorage.getItem('sh_'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem('sh_'+k,JSON.stringify(v))}catch(e){}}};
const qs=new URLSearchParams(location.search);
function toast(msg,warn){const w=$('#toasts')||(()=>{const d=document.createElement('div');d.id='toasts';d.className='toast-wrap';document.body.appendChild(d);return d})();
 const t=document.createElement('div');t.className='toast'+(warn?' warn':'');t.textContent=msg;w.appendChild(t);setTimeout(()=>t.remove(),4400)}
const refCode=p=>p+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e).trim());
const validPhone=p=>/^(\+?880|0)1[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g,''));
const stars=r=>'★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r));
const todayISO=()=>new Date().toISOString().slice(0,10);
const fmtDate=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'—';

/* ---------------- Data ---------------- */
const LAYOUTS=['Theatre','Classroom','Boardroom','U-Shape','Banquet','Cocktail'];
const AREAS=['Gulshan','Banani','Dhanmondi','Uttara','Mirpur','Motijheel','Bashundhara R/A','Tejgaon','Mohammadpur'];
/* cap: [theatre, classroom, boardroom, u-shape, banquet, cocktail] */
const HALLS=[
{id:'grand-summit-ballroom',name:'Grand Summit Ballroom',area:'Gulshan',address:'Summit Tower, Gulshan Avenue, Gulshan-1',img:'summit-stage',rating:4.9,reviews:412,sqft:9200,ceiling:'18 ft',cap:[850,520,90,140,620,1000],hour:18500,half:68000,full:118000,light:'Blackout + dimmable house lights',parking:'220 cars, valet on request',access:'Step-free, lift, accessible washrooms',tag:'Flagship',amen:['LED video wall 20×11 ft','Line-array PA + 12 wireless mics','Simultaneous interpretation booths','Dedicated green rooms (2)','Full generator backup','In-house catering kitchen'],blurb:'Our flagship pillar-free ballroom for national conferences, award nights and product launches, with a 40 ft stage and broadcast-grade sound.'},
{id:'gulshan-boardroom-suite',name:'Gulshan Boardroom Suite',area:'Gulshan',address:'Level 9, Summit Tower, Gulshan Avenue',img:'boardroom',rating:4.8,reviews:268,sqft:980,ceiling:'10 ft',cap:[40,28,22,24,30,45],hour:3200,half:11500,full:19500,light:'Floor-to-ceiling glass, sheer + blackout',parking:'Basement, 40 cars',access:'Step-free, lift',tag:'',amen:['86" 4K display','Video-conferencing bar','Leather board chairs','Tea & coffee station','Dedicated host'],blurb:'A quiet, glass-walled boardroom above Gulshan Avenue for board meetings, investor briefings and confidential negotiations.'},
{id:'banani-conference-centre',name:'Banani Conference Centre',area:'Banani',address:'Road 11, Banani',img:'hero-conference',rating:4.8,reviews:356,sqft:5400,ceiling:'14 ft',cap:[420,260,60,90,320,500],hour:11500,half:42000,full:74000,light:'Natural light, full blackout blinds',parking:'120 cars + drop-off bay',access:'Step-free, ramp, accessible washrooms',tag:'Most booked',amen:['Dual projection screens','8 wireless mics','Breakout rooms (3)','Registration foyer','Generator backup'],blurb:'A full-service conference floor in Banani with three breakout rooms, a registration foyer and catering for 400 delegates.'},
{id:'banani-skyline-hall',name:'Banani Skyline Hall',area:'Banani',address:'Level 14, Kemal Ataturk Avenue, Banani',img:'meeting-window',rating:4.7,reviews:189,sqft:2600,ceiling:'12 ft',cap:[180,110,36,48,140,220],hour:6800,half:24500,full:43000,light:'Panoramic windows, blackout available',parking:'80 cars',access:'Lift, step-free',tag:'',amen:['City-view terrace','LED wall 12×7 ft','Cocktail bar counter','DJ-ready sound','Bridal / speaker suite'],blurb:'A skyline-view hall for receptions, launch evenings and mid-size conferences, with a terrace for coffee breaks above Banani.'},
{id:'dhanmondi-auditorium',name:'Dhanmondi Auditorium',area:'Dhanmondi',address:'Road 27, Dhanmondi',img:'audience-rows',rating:4.8,reviews:301,sqft:6100,ceiling:'20 ft',cap:[560,300,50,80,380,640],hour:9800,half:36500,full:64000,light:'Theatre blackout, stage lighting rig',parking:'150 cars',access:'Step-free, hearing loop',tag:'',amen:['Tiered seating for 560','Stage lighting + follow spot','Hearing loop','Backstage rooms (3)','Recording booth'],blurb:'A tiered auditorium built for lectures, graduations, cultural programmes and town halls, with proper stagecraft support.'},
{id:'dhanmondi-lakeview-hall',name:'Dhanmondi Lakeview Hall',area:'Dhanmondi',address:'Road 8/A, Dhanmondi (lake side)',img:'lounge-sofa',rating:4.6,reviews:154,sqft:1900,ceiling:'11 ft',cap:[120,72,30,40,96,150],hour:5200,half:18800,full:33000,light:'Lake-facing glass, sheer curtains',parking:'45 cars',access:'Lift, step-free',tag:'',amen:['Lake-view lounge','Projector + screen','Pantry kitchen','Prayer room'],blurb:'A calm lake-facing hall for workshops, training days and family celebrations that want Dhanmondi charm without hotel prices.'},
{id:'uttara-expo-hall',name:'Uttara Expo Hall',area:'Uttara',address:'Sector 7, Uttara',img:'desk-rows',rating:4.7,reviews:223,sqft:7800,ceiling:'16 ft',cap:[700,440,70,110,520,850],hour:14200,half:52000,full:92000,light:'Skylights + blackout',parking:'300 cars, bus bay',access:'Step-free, wide doors',tag:'',amen:['Exhibition power grid','Loading dock','Forklift access','Food-court counter','Generator backup'],blurb:'A wide-span expo and conference hall near the airport road — built for trade fairs, job fairs and 700-delegate summits.'},
{id:'uttara-training-rooms',name:'Uttara Training Rooms',area:'Uttara',address:'Sector 11, Uttara',img:'desk-row',rating:4.5,reviews:132,sqft:1400,ceiling:'10 ft',cap:[70,48,24,30,54,80],hour:2900,half:10200,full:17800,light:'Natural light, blinds',parking:'35 cars',access:'Lift',tag:'',amen:['Movable partition (2 rooms)','Whiteboards on 3 walls','65" display','Tea station'],blurb:'Two combinable training rooms for certification courses, onboarding batches and exam sittings in Uttara.'},
{id:'mirpur-convention-hall',name:'Mirpur Convention Hall',area:'Mirpur',address:'Mirpur 10, near Metro station',img:'meeting-long',rating:4.6,reviews:287,sqft:4600,ceiling:'15 ft',cap:[380,230,54,84,300,460],hour:8600,half:31500,full:55000,light:'Blackout + warm house lights',parking:'140 cars, metro 3 min walk',access:'Step-free, ramp',tag:'',amen:['Metro-adjacent','Stage + LED backdrop','Bridal suite','Catering kitchen','Generator backup'],blurb:'Mirpur’s largest convention floor, three minutes from the metro — weddings, conferences and community programmes up to 460 guests.'},
{id:'mirpur-seminar-studio',name:'Mirpur Seminar Studio',area:'Mirpur',address:'Mirpur DOHS Avenue',img:'whiteboard',rating:4.5,reviews:98,sqft:860,ceiling:'10 ft',cap:[45,32,20,24,36,55],hour:2100,half:7600,full:13200,light:'Natural light',parking:'25 cars',access:'Lift',tag:'',amen:['Interactive whiteboard','Hybrid streaming kit','Coffee station'],blurb:'A bright seminar studio for coaching institutes, NGO trainings and hybrid workshops in Mirpur DOHS.'},
{id:'motijheel-business-hall',name:'Motijheel Business Hall',area:'Motijheel',address:'Dilkusha C/A, Motijheel',img:'glass-office',rating:4.7,reviews:244,sqft:3300,ceiling:'12 ft',cap:[240,150,44,64,190,290],hour:7400,half:26800,full:47000,light:'Glass frontage, blackout blinds',parking:'90 cars',access:'Step-free, lift',tag:'',amen:['AGM voting desk setup','Press corner','Interpretation-ready','Bank-district location'],blurb:'In the heart of the banking district — AGMs, shareholder meetings, press briefings and corporate trainings with zero commute drama.'},
{id:'motijheel-boardroom',name:'Motijheel Boardroom',area:'Motijheel',address:'Level 6, Dilkusha C/A',img:'boardroom-talk',rating:4.6,reviews:176,sqft:720,ceiling:'10 ft',cap:[30,20,18,20,24,36],hour:2400,half:8600,full:14900,light:'Natural light, blinds',parking:'Basement 30 cars',access:'Lift',tag:'',amen:['75" display','Conference phone','Secretarial support'],blurb:'An 18-seat boardroom for bank and corporate meetings in Motijheel, with secretarial support on call.'},
{id:'bashundhara-grand-hall',name:'Bashundhara Grand Hall',area:'Bashundhara R/A',address:'Block C, Bashundhara R/A',img:'wedding-hall',rating:4.9,reviews:338,sqft:8600,ceiling:'19 ft',cap:[780,470,80,126,600,950],hour:16900,half:62000,full:108000,light:'Chandelier hall, blackout drapes',parking:'260 cars, valet',access:'Step-free, bridal lift',tag:'Wedding favourite',amen:['Crystal chandeliers','40 ft stage','Two bridal suites','Live-cooking counters','Valet parking'],blurb:'A chandelier grand hall for weddings and gala dinners up to 600 seated guests, with live-cooking counters and valet parking.'},
{id:'tejgaon-innovation-hall',name:'Tejgaon Innovation Hall',area:'Tejgaon',address:'Tejgaon Industrial Area',img:'loft-hall',rating:4.6,reviews:141,sqft:2900,ceiling:'14 ft',cap:[200,120,40,56,150,260],hour:5900,half:21200,full:37500,light:'Industrial windows, blackout',parking:'70 cars',access:'Step-free, freight lift',tag:'',amen:['Hackathon power strips','Writable walls','Demo stage','Loading access'],blurb:'A loft-style hall for hackathons, demo days and product launches in Tejgaon’s startup corridor.'},
{id:'mohammadpur-community-hall',name:'Mohammadpur Community Hall',area:'Mohammadpur',address:'Taj Mahal Road, Mohammadpur',img:'team-round',rating:4.5,reviews:167,sqft:2200,ceiling:'12 ft',cap:[150,90,34,46,120,185],hour:4300,half:15400,full:26900,light:'Natural light, curtains',parking:'50 cars',access:'Ramp, step-free',tag:'',amen:['Community kitchen','Stage','Prayer room','Sound system'],blurb:'A warm neighbourhood hall for community programmes, training and family events in Mohammadpur at honest prices.'},
{id:'gulshan-rooftop-pavilion',name:'Gulshan Rooftop Pavilion',area:'Gulshan',address:'Level 16 rooftop, Gulshan-2',img:'cafe-talk',rating:4.8,reviews:203,sqft:3100,ceiling:'Open sky, retractable canopy',cap:[220,130,40,60,170,300],hour:8900,half:32500,full:56000,light:'Open air, festoon + stage lighting',parking:'Valet, 100 cars',access:'Lift to rooftop',tag:'',amen:['Retractable canopy','Live grill counter','Cocktail lounge','Rain backup hall included'],blurb:'A rooftop pavilion above Gulshan-2 for receptions and launch evenings — with a rain-backup hall included in every booking.'},
{id:'banani-workshop-loft',name:'Banani Workshop Loft',area:'Banani',address:'Road 5, Banani',img:'planning-wall',rating:4.6,reviews:119,sqft:1150,ceiling:'11 ft',cap:[60,42,22,28,48,75],hour:2600,half:9400,full:16400,light:'Skylight + blinds',parking:'28 cars',access:'Lift',tag:'',amen:['Writable glass walls','Breakout nooks','Barista coffee bar'],blurb:'A design-studio loft for sprints, trainings and creative workshops, with writable walls and a proper coffee bar.'},
{id:'dhanmondi-heritage-hall',name:'Dhanmondi Heritage Hall',area:'Dhanmondi',address:'Road 15 (old), Dhanmondi',img:'banquet-tables',rating:4.7,reviews:195,sqft:2700,ceiling:'13 ft',cap:[190,116,38,54,152,240],hour:6200,half:22600,full:39800,light:'Arched windows, drapes',parking:'60 cars',access:'Step-free entrance',tag:'',amen:['Arched colonnade','Banquet rounds included','Heritage courtyard','Catering kitchen'],blurb:'Arched windows and a courtyard garden — a heritage-feel banquet hall for weddings, reunions and cultural evenings.'},
];
const hallById=id=>HALLS.find(h=>h.id===id);
const capOf=(h,layout)=>h.cap[LAYOUTS.indexOf(layout)]||h.cap[0];
const maxCap=h=>Math.max(...h.cap);

const PACKAGES=[
{id:'essential',name:'Essential Delegate',price:950,unit:'per delegate / day',img:'notes',features:['Hall in chosen layout','Projector, screen & 2 mics','Notepad, pen & water','Tea/coffee ×2 with biscuits','Registration desk','Wi-Fi for all delegates']},
{id:'standard',name:'Standard Delegate',price:1450,unit:'per delegate / day',img:'meeting-team',features:['Everything in Essential','Buffet lunch (Bangla menu)','Morning & afternoon tea breaks','Printed name badges','Dedicated event host','Flipcharts & stationery kit']},
{id:'premium',name:'Premium Delegate',price:2250,unit:'per delegate / day',img:'dinner-setting',features:['Everything in Standard','Continental + Bangla buffet','Welcome drink & fruit platter','LED backdrop with event branding','Photo coverage (4 hours)','Delegate gift bag']},
{id:'executive',name:'Executive Board',price:3400,unit:'per delegate / day',img:'boardroom-talk',features:['Boardroom suite, leather seating','Barista coffee & premium tea','Plated 3-course lunch','Secretarial & printing support','Valet parking for all','Video-conferencing technician']},
{id:'hybrid',name:'Hybrid Streaming',price:1850,unit:'per delegate / day',img:'overhead',features:['Everything in Standard','3-camera livestream (YouTube/Zoom)','Remote Q&A moderation','Recording + edited highlights','Branded stream overlays','Bandwidth guarantee 100 Mbps']},
{id:'celebration',name:'Celebration & Wedding',price:2900,unit:'per guest',img:'wedding-hall',features:['Grand hall, banquet layout','Kacchi / polao feast menu','Stage, floral & lighting design','Bridal suite & makeup room','Live-cooking counters','Valet parking & security']},
];
const pkgById=id=>PACKAGES.find(p=>p.id===id);

const ADDONS=[
{id:'led-wall',name:'LED Video Wall 16×9 ft',price:28000,unit:'per day',img:'summit-stage',desc:'P2.6 indoor LED wall with processor and operator — keynotes, videos and live camera feed.'},
{id:'interpretation',name:'Simultaneous Interpretation',price:18500,unit:'per day',img:'stage-talk',desc:'Booth, 100 receivers and two interpreters (Bangla ⇄ English). Extra languages on request.'},
{id:'livestream',name:'Livestream Production Kit',price:22000,unit:'per day',img:'overhead',desc:'Three cameras, vision mixer, graphics and streaming to YouTube, Facebook or Zoom.'},
{id:'mic-set',name:'Wireless Microphone Set ×6',price:4500,unit:'per day',img:'audience-rows',desc:'Six handheld/lapel channels with a sound engineer for panels and Q&A.'},
{id:'registration',name:'Registration Desk & Badges',price:6800,unit:'per event',img:'handshake',desc:'Two staffed desks, printed badges with lanyards and a check-in sheet for up to 500 guests.'},
{id:'floral-stage',name:'Floral Stage Design',price:15000,unit:'per event',img:'banquet-tables',desc:'Fresh-flower stage backdrop, podium arrangement and table centrepieces.'},
{id:'valet',name:'Valet Parking Team',price:9500,unit:'per event',img:'building',desc:'Four trained valets, numbered keys and a covered drop-off lane for up to 200 cars.'},
{id:'recording',name:'Recording & Edited Highlights',price:16000,unit:'per day',img:'two-founders',desc:'Full session recording plus a 3-minute edited highlight film within 72 hours.'},
];
const addonById=id=>ADDONS.find(a=>a.id===id);
const PROMOS={'SUMMIT10':0.10};

const POSTS=[
{id:'layout-guide',title:'Theatre, classroom or U-shape? A capacity guide that actually helps',cat:'Planning',date:'2026-12-18',read:'6 min',img:'meeting-top',excerpt:'The same hall seats 420 in theatre style and 90 around a boardroom table. Here is how to pick the layout your agenda really needs.',body:['<p>Capacity numbers confuse almost every first-time organiser. A hall advertised for 400 people will seat 400 only in theatre layout — rows of chairs, no tables. Add classroom tables and you lose roughly 40% of the seats; ask for a boardroom table and you are down to a tenth.</p>','<h2>Match the layout to the agenda</h2>','<p><strong>Theatre</strong> suits keynotes, launches and town halls where delegates mostly listen. <strong>Classroom</strong> is for training days with laptops and note-taking. <strong>U-shape</strong> keeps eye contact for discussions up to about 60 people, while <strong>boardroom</strong> is for decision meetings of 12–24. <strong>Banquet</strong> rounds are for dinners and award nights; <strong>cocktail</strong> standing layouts maximise networking space.</p>','<h2>Leave breathing room</h2>','<p>Book a hall whose listed capacity for your layout is at least 15% above your expected headcount. That margin covers late registrations, camera positions and a registration desk without squeezing the back row against the wall.</p>','<p>Every SummitHalls listing shows capacity for all six layouts, floor area and ceiling height — check them before you shortlist, and our team will confirm the floor plan on a free site tour.</p>']},
{id:'budget-breakdown',title:'What a 200-delegate conference in Dhaka really costs',cat:'Budgeting',date:'2026-12-09',read:'7 min',img:'planning',excerpt:'Hall hire, delegate packages, AV, printing, transport — a line-by-line budget for a one-day conference, with the numbers we quote every week.',body:['<p>Organisers often budget for the hall and forget everything around it. For a typical 200-delegate, one-day conference in Dhaka, here is the honest breakdown.</p>','<h2>The venue line</h2>','<p>A mid-size hall (200 theatre) runs ৳38,000–৳56,000 for a full day including basic AV, tables, chairs and a host. Delegate packages — lunch, two tea breaks, badges, stationery — add ৳1,450 per person at our Standard tier, so ৳290,000 for 200 delegates. Food, not the hall, is the biggest line.</p>','<h2>The lines people forget</h2>','<ul><li>Printing: programmes, backdrops, certificates — ৳15,000–৳40,000</li><li>Photography and recording — ৳16,000–৳30,000</li><li>Speaker travel and honoraria</li><li>VAT and service charge where applicable — always ask if quotes include them</li></ul>','<p>Use our estimator to build the same breakdown for your hall, headcount and package before you commit — it itemises every line in taka.</p>']},
{id:'hybrid-events',title:'Hybrid events without the echo: streaming your Dhaka conference',cat:'Technology',date:'2026-11-27',read:'5 min',img:'overhead',excerpt:'Three cameras, a clean audio feed and a moderator watching the chat — the setup that makes remote delegates feel present.',body:['<p>A hybrid event fails in predictable ways: the stream hears the room echo instead of the speaker, slides are unreadable, and remote questions never reach the stage.</p>','<h2>Audio first</h2>','<p>Feed the stream directly from the mixing desk, never from a camera microphone. Every speaker gets a lapel or handheld mic, and the desk sends a separate clean mix to the streaming laptop.</p>','<h2>Cameras and slides</h2>','<p>Three angles — wide, speaker close-up and audience — cut with a vision mixer keeps remote viewers engaged. Slides go to the stream as a direct capture, not a camera pointed at the screen.</p>','<p>Our Hybrid Streaming package bundles the kit, the crew and a 100 Mbps bandwidth guarantee, so your team can run the room while we run the broadcast.</p>']},
{id:'wedding-checklist',title:'Booking a wedding hall in Dhaka: the 12-point checklist',cat:'Celebrations',date:'2026-11-15',read:'6 min',img:'wedding-hall',excerpt:'Guest count, kitchen rules, generator backup, curfew hours — what to confirm before you pay the deposit on any hall.',body:['<p>Dhaka wedding halls book out months ahead for winter Fridays. Before you pay a deposit anywhere, confirm these twelve points in writing.</p>','<ul><li>Seated capacity in banquet layout, not standing</li><li>What the price includes: tables, chairs, stage, sound, lighting</li><li>Outside catering allowed? Kitchen charge?</li><li>Generator backup for the full event, including AC</li><li>Bridal suite and makeup room hours</li><li>Parking count and valet arrangement</li><li>Sound curfew and event end time</li><li>Deposit percentage and cancellation terms</li><li>Rain or hartal rescheduling policy</li><li>Decoration restrictions (open flame, wall fixings)</li><li>Security and guest-list handling</li><li>Final payment deadline and accepted methods</li></ul>','<p>Every SummitHalls celebration booking answers all twelve in the confirmation letter — no surprises on the day.</p>']},
{id:'agm-season',title:'AGM season: running a shareholder meeting that stays on schedule',cat:'Corporate',date:'2026-11-02',read:'5 min',img:'glass-office',excerpt:'Registration desks, voting, press corner and interpretation — the Motijheel playbook for annual general meetings.',body:['<p>An AGM has more moving parts than a normal conference: shareholder verification, proxy forms, voting, auditors, press and sometimes simultaneous interpretation.</p>','<h2>Registration is the bottleneck</h2>','<p>Plan one registration desk per 100 shareholders and open doors 90 minutes early. Our Motijheel Business Hall sets up a dedicated verification lane with power and printers at each desk.</p>','<h2>Keep the room calm</h2>','<p>A raised head table, a visible agenda screen and a roving mic for questions keep proceedings orderly. Record the full session — minutes are far easier from a clean recording.</p>']},
{id:'site-visit',title:'What to check on a venue site visit (bring this list)',cat:'Planning',date:'2026-10-21',read:'4 min',img:'building',excerpt:'Ceiling height, pillar positions, loading access, washroom count — the details photos never show you.',body:['<p>Photos flatter every hall. A 20-minute site visit tells you what the brochure cannot.</p>','<ul><li>Ceiling height and pillar positions — will the back row see the stage?</li><li>Actual daylight and blackout quality at your event hour</li><li>Washroom count and condition for your headcount</li><li>Loading access for backdrops, catering and equipment</li><li>Generator: what exactly stays on during load-shedding?</li><li>Parking reality at peak hour, not the brochure number</li><li>Acoustics — clap once and listen</li></ul>','<p>Book a free SummitHalls site tour and our venue manager walks the floor with you, tape measure and floor plan in hand.</p>']},
];
const postById=id=>POSTS.find(p=>p.id===id);

const FAQS=[
['How do I book a hall?','Choose your hall, date and layout on the booking page, or send an inquiry and our team will hold the date for 48 hours while you decide. A booking is confirmed once the 30% deposit is received; the balance is due 3 days before the event.'],
['What deposit and cancellation terms apply?','We take a 30% deposit to confirm. Cancel 21+ days before the event for a full deposit refund, 8–20 days for 50%, and inside 7 days the deposit is held as credit toward a future date within 6 months. Date changes are free once, up to 14 days ahead.'],
['What is included in the hall price?','Tables and chairs in your chosen layout, basic PA with 2 microphones, projector or LED screen, Wi-Fi, air-conditioning, generator backup, a dedicated event host, and setup/teardown time (1 hour before, 30 minutes after). Delegate packages and add-ons are priced separately and itemised in the estimator.'],
['Can we bring our own catering?','Yes — outside caterers are welcome at all halls. A kitchen-use and cleaning fee of ৳8,000 applies where you use our kitchen; our in-house catering starts at ৳950 per delegate including tea breaks.'],
['What layouts can you set up?','Theatre, classroom, boardroom, U-shape, banquet rounds and cocktail standing. Every hall listing shows the capacity for each layout, and we confirm a floor plan with you before the event.'],
['Is there parking and step-free access?','Parking counts are listed per hall (25–300 cars), and valet teams can be added. All halls have step-free entry or lift access and accessible washrooms unless noted otherwise.'],
['Can you livestream our event?','Yes. The Hybrid Streaming package and the livestream add-on cover three cameras, clean desk audio, graphics and streaming to YouTube, Facebook or Zoom, with a recording delivered afterwards.'],
['How far ahead should we book?','Conference halls typically book 4–8 weeks ahead; wedding dates in winter (November–February) go 3–6 months ahead. Short-notice bookings are often possible on weekdays — check live availability on any hall page.'],
['Which payment methods do you accept?','bKash, Nagad, bank transfer, card and cash at our Gulshan office. Corporate clients with a trade licence can open a 15-day credit account.'],
['What happens during load-shedding?','Every hall runs on full generator backup covering lighting, AC, AV and kitchen. Your event continues without interruption; fuel for 8 hours is included.'],
];
const TESTIMONIALS=[
['We ran our 420-delegate annual conference at Banani Conference Centre. Registration, breakout rooms, lunch for 400 — everything moved on schedule, and the host team anticipated problems before we saw them.','Farhana Rahman','Head of Events, fintech company'],
['The estimator matched our final invoice to the taka. No hidden service charges, no surprise kitchen fee. That honesty is why our AGM returns to Motijheel Business Hall every year.','Tanvir Ahmed','Company Secretary, listed manufacturer'],
['Our wedding at Bashundhara Grand Hall seated 580 guests comfortably. Valet parking, live kacchi counters, bridal suite — guests are still talking about it months later.','Nusrat & Arif Chowdhury','Married December 2026'],
['Hybrid streaming for our research symposium reached 2,300 remote viewers with zero audio issues. The clean desk feed made all the difference.','Dr. Kamrul Hasan','Conference Chair, university research centre'],
];
const COVERAGE=[
['Gulshan','Flagship ballroom, boardroom suite & rooftop pavilion','3 halls'],
['Banani','Conference centre, skyline hall & workshop loft','3 halls'],
['Dhanmondi','Auditorium, lakeview & heritage halls','3 halls'],
['Uttara','Expo hall & training rooms near the airport road','2 halls'],
['Mirpur','Convention hall by the metro & seminar studio','2 halls'],
['Motijheel','Business hall & boardroom in the banking district','2 halls'],
['Bashundhara R/A','Grand wedding & gala hall','1 hall'],
['Tejgaon','Loft-style innovation hall','1 hall'],
['Mohammadpur','Community hall on Taj Mahal Road','1 hall'],
];

/* ---------------- Theme ---------------- */
function applyTheme(){document.documentElement.dataset.theme=store.get('theme','light')}
function toggleTheme(){const t=store.get('theme','light')==='dark'?'light':'dark';store.set('theme',t);applyTheme();
 const b=$('#themeBtn');if(b)b.textContent=t==='dark'?'☀':'☾';toast(t==='dark'?'Dark theme on':'Light theme on')}
applyTheme();

/* ---------------- Accounts (salted hash only, never sent anywhere) ---------------- */
async function hashPw(pw,salt){
 if(window.crypto&&crypto.subtle){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'::'+pw));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
 let h=5381;const s=salt+'::'+pw;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'fb'+h.toString(16)}
const users=()=>store.get('users',[]);
const session=()=>store.get('session',null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s)||null:null};
async function signupUser(name,email,phone,org,pw){
 email=email.trim().toLowerCase();
 if(users().some(u=>u.email===email))return{ok:false,msg:'An account with this email already exists. Try logging in.'};
 const salt=Math.random().toString(36).slice(2,12);
 const user={name:name.trim(),email,phone:phone.trim(),org:(org||'').trim(),salt,hash:await hashPw(pw,salt),joined:todayISO()};
 const all=users();all.push(user);store.set('users',all);store.set('session',email);return{ok:true,user}}
async function loginUser(email,pw){
 email=email.trim().toLowerCase();const u=users().find(x=>x.email===email);
 if(!u)return{ok:false,msg:'No account found for this email. Please sign up first.'};
 if(await hashPw(pw,u.salt)!==u.hash)return{ok:false,msg:'Incorrect password. Please try again.'};
 store.set('session',email);return{ok:true,user:u}}
function logout(){store.set('session',null);toast('Logged out. See you at the next summit!');setTimeout(()=>location.href='index.html',500)}
async function resetPassword(email,pw){
 email=email.trim().toLowerCase();const all=users();const u=all.find(x=>x.email===email);
 if(!u)return{ok:false,msg:'No account found for this email.'};
 u.salt=Math.random().toString(36).slice(2,12);u.hash=await hashPw(pw,u.salt);
 store.set('users',all);return{ok:true}}
function requireLogin(next){if(currentUser())return true;
 toast('Please log in first — it takes a minute.',true);
 setTimeout(()=>location.href='login.html?next='+encodeURIComponent(next||location.pathname.split('/').pop()),700);return false}

/* ---------------- Favourites ---------------- */
const favs=()=>store.get('favs',[]);
function toggleFav(id,btn){let f=favs();const on=f.includes(id);
 f=on?f.filter(x=>x!==id):[...f,id];store.set('favs',f);
 if(btn){btn.classList.toggle('on',!on);btn.textContent=!on?'♥':'♡'}
 toast(on?'Removed from favourites':'Saved to favourites')}
function wireFavs(root=document){$$('[data-fav]',root).forEach(b=>{b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav,b)}})}

/* ---------------- Cart (add-ons shop) ---------------- */
const cart=()=>store.get('cart',{}); /* {addonId: qty} */
function cartCount(){return Object.values(cart()).reduce((s,n)=>s+n,0)}
function cartSubtotal(){return Object.entries(cart()).reduce((s,[id,n])=>s+(addonById(id)?.price||0)*n,0)}
function setCartItem(id,n){const c=cart();if(n<=0)delete c[id];else c[id]=n;store.set('cart',c);renderCart();updateBadges()}
function addToCart(id){setCartItem(id,(cart()[id]||0)+1);toast(addonById(id).name+' added to your event cart');openCart()}
function updateBadges(){const b=$('#cartBadge');if(b){const n=cartCount();b.textContent=n;b.style.display=n?'grid':'none'}}
function openCart(){$('#cartDrawer')?.classList.add('open');$('#scrim')?.classList.add('open');renderCart()}
function closeCart(){$('#cartDrawer')?.classList.remove('open');$('#scrim')?.classList.remove('open')}
function renderCart(){const body=$('#cartBody');if(!body)return;const c=cart();const ids=Object.keys(c);
 if(!ids.length){body.innerHTML='<div class="empty"><span class="big">🛒</span>Your event cart is empty.<br><a href="packages.html#addons">Browse production add-ons</a></div>'}
 else body.innerHTML=ids.map(id=>{const a=addonById(id);return `<div class="cart-item"><img src="images/${a.img}.jpg" alt="${esc(a.name)}">
  <div style="flex:1"><b>${esc(a.name)}</b><div class="meta">${money(a.price)} ${a.unit}</div>
  <div class="qty" style="margin-top:6px"><button data-dec="${id}" aria-label="Decrease">−</button><b>${c[id]}</b><button data-inc="${id}" aria-label="Increase">+</button></div></div>
  <b>${money(a.price*c[id])}</b></div>`}).join('');
 $$('[data-inc]',body).forEach(b=>b.onclick=()=>setCartItem(b.dataset.inc,(cart()[b.dataset.inc]||0)+1));
 $$('[data-dec]',body).forEach(b=>b.onclick=()=>setCartItem(b.dataset.dec,(cart()[b.dataset.dec]||0)-1));
 const sub=cartSubtotal(),promo=(store.get('promo','')||'').toUpperCase(),disc=Math.round(sub*(PROMOS[promo]||0));
 const foot=$('#cartFoot');if(!foot)return;
 foot.innerHTML=`<div class="est-line"><span>Subtotal</span><b>${money(sub)}</b></div>
 ${disc?`<div class="est-line"><span>Promo ${esc(promo)} (−10%)</span><b>−${money(disc)}</b></div>`:''}
 <div class="est-line total"><span>Total</span><span>${money(sub-disc)}</span></div>
 <form id="promoForm" style="display:flex;gap:8px;margin:14px 0"><input id="promoInput" placeholder="Promo code (try SUMMIT10)" value="${esc(store.get('promo',''))}" style="flex:1"><button class="btn ghost small" type="submit">Apply</button></form>
 <button class="btn brass" id="checkoutBtn" style="width:100%;justify-content:center" ${ids.length?'':'disabled'}>Checkout add-ons</button>
 <p class="meta small" style="margin-top:10px;text-align:center">Add-ons are confirmed with your hall booking or as a standalone order.</p>`;
 const pf=$('#promoForm');if(pf)pf.onsubmit=e=>{e.preventDefault();const code=$('#promoInput').value.trim().toUpperCase();
  if(PROMOS[code]){store.set('promo',code);toast('Promo applied — 10% off your add-ons')}else{store.set('promo','');toast('That promo code is not valid.',true)}
  renderCart()};
 const co=$('#checkoutBtn');if(co)co.onclick=checkoutCart}
function checkoutCart(){
 if(!requireLogin('packages.html'))return;
 const c=cart();if(!Object.keys(c).length)return;
 const sub=cartSubtotal(),promo=(store.get('promo','')||'').toUpperCase(),disc=Math.round(sub*(PROMOS[promo]||0));
 const order={ref:refCode('SH-ORD'),email:session(),items:Object.entries(c).map(([id,n])=>({id,name:addonById(id).name,qty:n,price:addonById(id).price})),
  subtotal:sub,discount:disc,total:sub-disc,promo:disc?promo:'',status:'Confirmed',created:new Date().toISOString()};
 const all=store.get('orders',[]);all.unshift(order);store.set('orders',all);
 store.set('cart',{});store.set('promo','');updateBadges();closeCart();
 toast('Order '+order.ref+' confirmed — total '+money(order.total)+'. See it in your dashboard.');
 setTimeout(()=>location.href='dashboard.html',900)}

/* ---------------- Bookings / estimates / tours / messages ---------------- */
const myRecords=key=>store.get(key,[]).filter(r=>!r.email||r.email===session());
function saveRecord(key,rec){const all=store.get(key,[]);all.unshift(rec);store.set(key,all);return rec}
function updateRecord(key,ref,patch){const all=store.get(key,[]);const r=all.find(x=>x.ref===ref);
 if(r){Object.assign(r,patch);store.set(key,all)}return r}

/* Deterministic availability: same hall+date always shows the same slots. */
function seeded(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;return(h>>>0)/4294967295}}
const SLOT_TIMES=[['08:00','Morning · 8 AM–12 PM'],['13:00','Afternoon · 1–5 PM'],['18:00','Evening · 6–10 PM'],['full','Full day · 8 AM–10 PM']];
function availability(hallId,date){
 const rnd=seeded(hallId+'|'+date);
 const mine=store.get('bookings',[]).filter(b=>b.hallId===hallId&&b.date===date&&b.status!=='Cancelled');
 return SLOT_TIMES.map(([time,label])=>{
  const taken=mine.some(b=>b.slot===time||b.slot==='full'||time==='full');
  return{time,label,free:!taken&&rnd()>0.32}})}
function slotLabel(t){return (SLOT_TIMES.find(s=>s[0]===t)||[])[1]||t}

/* Itemised estimate: hall hire by duration + package × guests + add-ons. */
function buildEstimate({hallId,guests,hours,pkgId,addonIds}){
 const hall=hallById(hallId);const lines=[];
 let hire,hireLabel;
 if(hours<=4){hire=hall.half;hireLabel='Half-day hire (up to 4 hours)'}
 else if(hours<=9){hire=hall.full;hireLabel='Full-day hire'}
 else{hire=hall.full+Math.ceil(hours-9)*hall.hour;hireLabel='Full day + '+(hours-9)+' extra hour(s)'}
 lines.push({label:hall.name+' — '+hireLabel,amount:hire});
 const pkg=pkgId?pkgById(pkgId):null;
 if(pkg)lines.push({label:pkg.name+' × '+guests+' delegates @ '+money(pkg.price),amount:pkg.price*guests});
 (addonIds||[]).forEach(id=>{const a=addonById(id);if(a)lines.push({label:a.name,amount:a.price})});
 const total=lines.reduce((s,l)=>s+l.amount,0);
 return{lines,total,deposit:Math.round(total*0.30),balance:total-Math.round(total*0.30)}}

/* ---------------- Cards ---------------- */
function hallCard(h){
 const fav=favs().includes(h.id);
 return `<article class="card"><div class="thumb">
  ${h.tag?`<span class="tag">${esc(h.tag)}</span>`:''}
  <button class="fav-btn ${fav?'on':''}" data-fav="${h.id}" aria-label="Save ${esc(h.name)} to favourites">${fav?'♥':'♡'}</button>
  <a href="hall.html?id=${h.id}"><img src="images/${h.img}.jpg" alt="${esc(h.name)}, ${esc(h.area)}" loading="lazy"></a></div>
 <div class="body"><div style="display:flex;justify-content:space-between;gap:10px">
   <h3><a href="hall.html?id=${h.id}">${esc(h.name)}</a></h3><span class="stars" title="${h.rating}">${stars(h.rating)}</span></div>
  <p class="meta">📍 ${esc(h.area)} · ${h.sqft.toLocaleString('en-IN')} sq ft · ceiling ${esc(h.ceiling)}</p>
  <p class="meta">Theatre ${h.cap[0]} · Classroom ${h.cap[1]} · Banquet ${h.cap[4]} · Cocktail ${h.cap[5]}</p>
  <p class="meta">${h.rating} (${h.reviews} reviews)</p>
  <div class="foot"><span class="price">${money(h.half)} <small>/ half day</small></span>
  <a class="btn small" href="hall.html?id=${h.id}">View hall</a></div></div></article>`}
function pkgCard(p){
 return `<article class="card"><div class="thumb"><a href="estimator.html?pkg=${p.id}"><img src="images/${p.img}.jpg" alt="${esc(p.name)} package" loading="lazy"></a></div>
 <div class="body"><h3>${esc(p.name)}</h3>
 <p class="price">${money(p.price)} <small>${esc(p.unit)}</small></p>
 <ul style="margin-left:18px" class="meta">${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
 <div class="foot"><a class="btn small brass" href="book.html?pkg=${p.id}">Book with package</a>
 <a class="btn small ghost" href="estimator.html?pkg=${p.id}">Estimate</a></div></div></article>`}
function addonCard(a){
 return `<article class="card"><div class="thumb"><img src="images/${a.img}.jpg" alt="${esc(a.name)}" loading="lazy"></div>
 <div class="body"><h3>${esc(a.name)}</h3><p class="meta">${esc(a.desc)}</p>
 <div class="foot"><span class="price">${money(a.price)} <small>${esc(a.unit)}</small></span>
 <button class="btn small" data-add="${a.id}">Add to cart</button></div></div></article>`}
function wireAddons(root=document){$$('[data-add]',root).forEach(b=>b.onclick=()=>addToCart(b.dataset.add))}
function postCard(p){
 return `<article class="card"><div class="thumb"><a href="article.html?id=${p.id}"><img src="images/${p.img}.jpg" alt="${esc(p.title)}" loading="lazy"></a></div>
 <div class="body"><p class="eyebrow" style="margin:0">${esc(p.cat)} · ${p.read} read</p>
 <h3><a href="article.html?id=${p.id}">${esc(p.title)}</a></h3><p class="meta">${esc(p.excerpt)}</p>
 <div class="foot"><span class="meta">${fmtDate(p.date)}</span><a class="btn small ghost" href="article.html?id=${p.id}">Read</a></div></div></article>`}

/* ---------------- CSV export ---------------- */
function downloadCSV(filename,rows){
 const csv=rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('CSV downloaded: '+filename)}

/* ---------------- Site chrome (header / footer / cart drawer) ---------------- */
const NAV=[['index.html','Home'],['halls.html','Halls'],['packages.html','Packages'],['estimator.html','Estimator'],
 ['gallery.html','Gallery'],['catering.html','Catering'],['blog.html','Journal'],['about.html','About'],['contact.html','Contact']];
function injectChrome(){
 const page=location.pathname.split('/').pop()||'index.html';
 const user=currentUser();
 const header=document.createElement('header');header.className='site';
 header.innerHTML=`<div class="wrap topbar">
  <a class="logo" href="index.html"><span class="logo-mark">S</span><span>SummitHalls<small>Conference Venues · Dhaka</small></span></a>
  <button class="icon-btn burger" id="burger" aria-label="Menu">☰</button>
  <nav class="main" id="mainNav">${NAV.map(([href,label])=>`<a href="${href}" class="${page===href?'active':''}">${label}</a>`).join('')}</nav>
  <div class="head-actions">
   <button class="icon-btn" id="themeBtn" aria-label="Toggle dark / light theme">${store.get('theme','light')==='dark'?'☀':'☾'}</button>
   <button class="icon-btn" id="cartBtn" aria-label="Event cart">🛒<span class="badge" id="cartBadge" style="display:none">0</span></button>
   ${user?`<a class="btn small brass" href="dashboard.html">${esc(user.name.split(' ')[0])}’s dashboard</a>`
         :`<a class="btn small ghost" href="login.html" style="color:#e9e2d2;border-color:rgba(255,255,255,.3)">Log in</a>
           <a class="btn small brass" href="signup.html">Sign up</a>`}
  </div></div><div class="columns"></div>`;
 document.body.prepend(header);
 const footer=document.createElement('footer');footer.className='site';
 footer.innerHTML=`<div class="columns"></div><div class="wrap">
  <div class="foot-grid">
   <div><a class="logo" href="index.html" style="margin-bottom:14px"><span class="logo-mark">S</span><span>SummitHalls<small>Conference Venues · Dhaka</small></span></a>
    <p class="small">18 conference halls, ballrooms and boardrooms across Dhaka — transparent prices, itemised estimates and a host team that runs your event like its own.</p>
    <p class="small" style="margin-top:12px">Summit Tower, Gulshan Avenue, Gulshan-1, Dhaka 1212<br>
    <a href="tel:+8809612345678" style="display:inline">+880 9612-345678</a> · <a href="mailto:events@summithalls.com.bd" style="display:inline">events@summithalls.com.bd</a></p></div>
   <div><h4>Venues</h4>${AREAS.slice(0,6).map(a=>`<a href="halls.html?area=${encodeURIComponent(a)}">Halls in ${a}</a>`).join('')}<a href="halls.html">All 18 halls</a></div>
   <div><h4>Plan</h4><a href="packages.html">Delegate packages</a><a href="estimator.html">Cost estimator</a><a href="book.html">Book a hall</a><a href="tour.html">Book a site tour</a><a href="catering.html">Catering & services</a><a href="faq.html">FAQ & policies</a></div>
   <div><h4>Venue notes, monthly</h4><p class="small" style="margin-bottom:12px">New halls, seasonal rates and planning guides. One email a month.</p>
    <form class="news-form" id="newsForm"><input type="email" id="newsEmail" placeholder="Your email address" aria-label="Email address"><button class="btn brass small" type="submit">Join</button></form>
    <p class="small" style="margin-top:14px"><a href="login.html" style="display:inline">Log in</a> · <a href="signup.html" style="display:inline">Create account</a> · <a href="dashboard.html" style="display:inline">Dashboard</a></p></div>
  </div>
  <div class="foot-bottom"><span>© ${new Date().getFullYear()} SummitHalls Ltd. All prices in Bangladeshi taka (৳), VAT included unless stated.</span>
  <span>Gulshan · Banani · Dhanmondi · Uttara · Mirpur · Motijheel</span></div></div>`;
 document.body.appendChild(footer);
 const drawer=document.createElement('div');
 drawer.innerHTML=`<div class="scrim" id="scrim"></div>
 <aside class="drawer" id="cartDrawer" aria-label="Event cart">
  <div class="drawer-head"><h3>Event cart</h3><button class="icon-btn" id="cartClose" style="background:var(--chip);color:var(--ink);border-color:var(--line)" aria-label="Close cart">✕</button></div>
  <div class="drawer-body" id="cartBody"></div><div class="drawer-foot" id="cartFoot"></div></aside>`;
 document.body.appendChild(drawer);
 $('#burger').onclick=()=>$('#mainNav').classList.toggle('open');
 $('#themeBtn').onclick=toggleTheme;
 $('#cartBtn').onclick=openCart;
 $('#cartClose').onclick=closeCart;
 $('#scrim').onclick=closeCart;
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()});
 $('#newsForm').onsubmit=e=>{e.preventDefault();const em=$('#newsEmail').value.trim();
  if(!validEmail(em)){toast('Please enter a valid email address.',true);return}
  const list=store.get('newsletter',[]);if(!list.includes(em.toLowerCase()))list.push(em.toLowerCase());
  store.set('newsletter',list);e.target.reset();toast('Subscribed — venue notes will reach '+em+' monthly.')};
 updateBadges();renderCart()}
document.addEventListener('DOMContentLoaded',injectChrome);
