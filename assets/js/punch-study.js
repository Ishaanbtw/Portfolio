/* =========================================================== PUNCH, THE STUDY
   The original Punch site, section by section, inside the case study.

   Each section is a <punch-part>: a custom element with its own shadow root
   that holds the original page's markup and loads assets/css/punch.css. The
   shadow root is what keeps both sides honest: nothing of the portfolio's type
   or spacing reaches in, and nothing of Punch's reaches out. content.js places
   the parts through the `raw` block, read from window.STUDY_HTML.

   The focus view and the reel player live in one more shadow root on <body>,
   so they cover the whole window, over the rail and the corner tools. */
(function () {
'use strict';
const CSS = 'assets/css/punch.css?v=20';
const PARTS = {
'app': `<section class="phones" aria-label="Punch flows, recorded in the iOS app">
  <div class="track"><div class="ph"><video src="assets/media/punch/flows/loop-payday.mp4?v=3" poster="assets/media/punch/flows/loop-payday.jpg?v=3" muted loop playsinline preload="metadata"></video><i class="isl"></i></div><div class="ph"><video src="assets/media/punch/flows/loop-sip.mp4?v=3" poster="assets/media/punch/flows/loop-sip.jpg?v=3" muted loop playsinline preload="metadata"></video><i class="isl"></i></div><div class="ph"><video src="assets/media/punch/flows/loop-ask.mp4?v=3" poster="assets/media/punch/flows/loop-ask.jpg?v=3" muted loop playsinline preload="metadata"></video><i class="isl"></i></div><div class="ph"><video src="assets/media/punch/flows/loop-uber.mp4?v=3" poster="assets/media/punch/flows/loop-uber.jpg?v=3" muted loop playsinline preload="metadata"></video><i class="isl"></i></div><div class="ph"><video src="assets/media/punch/flows/loop-onboard.mp4?v=3" poster="assets/media/punch/flows/loop-onboard.jpg?v=3" muted loop playsinline preload="metadata"></video><i class="isl"></i></div></div>
</section>
<div class="wrap">

  <section class="hero">
    <div>
      <h1 role="heading" aria-level="2">Watch it work, start to finish.</h1>
      <p class="sub">Most Indians let AI explain their money. Only about one in five trust it to move it. Punch earns that trust: it runs the money checks people already do by hand, shows what it saw, drafts a plan, and nothing moves until you say yes.</p>
      <div class="row" style="margin-top:24px">
        <a class="btn" id="reelcard" href="assets/media/punch/punch-reel.mp4"><svg class="ic"><use href="assets/img/punch/icons.svg#i-play"/></svg>Watch the 3 minute reel</a>
        <a class="btn grey" href="#try"><svg class="ic"><use href="assets/img/punch/icons.svg#i-phone"/></svg>Try the app</a>
      </div>
      <p class="small" id="try-app" style="margin-top:14px">Designed and built by me as a working iOS app in Expo. Every flow here is recorded from the app itself; the numbers are mock data.</p>
    </div>
    <video src="assets/media/punch/punch-reel.mp4" poster="assets/media/punch/reel-poster.jpg" controls playsinline preload="metadata"></video>
  </section>
</div>
<div class="wrap">

  <h2 id="flows">Five flows, recorded in the app</h2>
  <p class="sub flows-intro">Onboarding first, because that is where trust starts. Then four features: three proactive, where Punch spots something and drafts the fix, and one user-initiated, where you tap the mic and ask. Nothing moves without a yes.</p>
  <div class="flows">
    <article class="flow wide">
      <div class="panel">
        <div class="vid"><video src="assets/media/punch/flows/punch-onboard-flow.mp4?v=3" poster="assets/media/punch/flows/onboard-poster2.jpg?v=3" playsinline muted preload="metadata"></video>
        <div class="bar"><i></i></div></div>
      </div>
      <div class="side"><span class="k trust">Start here · why trust comes first</span><h3>Onboarding, built on trust</h3>
      <p class="what">From opening the app to Home: the SIM check, Finvu, read-only linking, and every permission asked, never assumed.</p></div>
    </article>
    <article class="flow">
      <div class="panel">
        <div class="vid"><video src="assets/media/punch/flows/punch-payday-flow.mp4?v=3" poster="assets/media/punch/flows/payday-poster2.jpg?v=3" playsinline muted preload="metadata"></video>
        <div class="bar"><i></i></div></div>
        <div class="row"><h3>Payday plan</h3><span class="k pro">Proactive</span></div>
      </div>
      <p class="what">Drafts your salary-day transfers. You approve with one slide.</p>
    </article>
    <article class="flow">
      <div class="panel">
        <div class="vid"><video src="assets/media/punch/flows/punch-sip-flow.mp4?v=3" poster="assets/media/punch/flows/sip-poster2.jpg?v=3" playsinline muted preload="metadata"></video>
        <div class="bar"><i></i></div></div>
        <div class="row"><h3>SIP bounce guard</h3><span class="k pro">Proactive</span></div>
      </div>
      <p class="what">Spots a SIP that will bounce and tops it up first.</p>
    </article>
    <article class="flow">
      <div class="panel">
        <div class="vid"><video src="assets/media/punch/flows/punch-ask-flow.mp4?v=3" poster="assets/media/punch/flows/ask-poster2.jpg?v=3" playsinline muted preload="metadata"></video>
        <div class="bar"><i></i></div></div>
        <div class="row"><h3>Ask Punch</h3><span class="k usr">User-initiated</span></div>
      </div>
      <p class="what">Tap the mic, ask about a spend, get the trade-off.</p>
    </article>
    <article class="flow">
      <div class="panel">
        <div class="vid"><video src="assets/media/punch/flows/punch-uber-flow.mp4?v=3" poster="assets/media/punch/flows/uber-poster2.jpg?v=3" playsinline muted preload="metadata"></video>
        <div class="bar"><i></i></div></div>
        <div class="row"><h3>Money back</h3><span class="k pro">Proactive</span></div>
      </div>
      <p class="what">Catches a double charge and gets it refunded in one tap.</p>
    </article>
  </div>
</div>`,

'summary': `<div class="wrap narrow">
  <p class="meta">Ishaan Gupta · Product design exploration, done in 5 days: AI-native personal finance · Jan 2027</p>

  <h2>The problem</h2>
  <p>AI already explains money in India. Ask Google Pay answers questions about your spending, and PhonePe pays when you tell it to. In the US, Claude, ChatGPT and Gemini all link bank accounts, but they are read-only and only answer when asked. Nobody plans ahead for you and then acts with your approval.</p>
  <p>The reason is trust, not technology.</p>
  <div class="stat">
    <div><b>55.5 cr</b><span>people on UPI, making 24 billion payments a month (NPCI)</span></div>
    <div><b>2 cr</b><span>AutoPays fail every month, out of 127 crore mandates: the money was not there when the debit came (NPCI)</span></div>
    <div><b>68%</b><span>hit a subscription trap: an AutoPay that was hard to cancel (LocalCircles 2026)</span></div>
    <div><b>55%</b><span>have no money buffer; a typical emergency fund covers under a month</span></div>
    <div><b>1 in 5</b><span>UPI users hit by fraud in 3 years, and 51% never report it (LocalCircles)</span></div>
    <div><b>~20%</b><span>trust AI with payments, and half want to approve every AI payment (FIS 2026)</span></div>
  </div>

  <h2>The insight</h2>
  <p>People already run their money by hand, again and again: moving money on salary day, checking the balance before a SIP or EMI, cancelling a subscription before it renews, chasing a double charge. An agent is worth it when it runs those same checks in seconds, then shows its work and asks.</p>
  <p>Every feature passed two questions: <b>how bad is it to miss this</b> (money lost, a bounce fee, a credit score hit, or just nice to know), and <b>do people already do it by hand, repeatedly?</b> If there is no manual habit, Punch does not do it on its own; it only answers when asked.</p>

  <h2>What Punch is</h2>
  <p>A personal finance app with an agent at its centre, not a bank and not a chatbot. The home screen leads with what Punch noticed, each item with an amount, a date and a verb. Every suggestion follows the same pattern: <b>what Punch saw → a plan you can edit → your yes</b>.</p>
  <ul>
    <li><b>Read-only data</b> through the RBI Account Aggregator (Finvu, through Setu). Punch sees, it cannot pull money.</li>
    <li><b>Your UPI PIN never leaves you.</b> Every rupee that moves needs your approval and your PIN.</li>
    <li><b>Trust is earned step by step</b>, on a permission ladder you control:</li>
  </ul>
  <div class="ladder"><span class="on">Watch</span><span class="on">Suggest</span><span class="on">Act with your approval</span><span>Act alone, up to ₹X you set</span></div>
  <p class="small">The first three are built. Acting alone unlocks only after a track record, within a cap.</p>

  <h2>What you can try</h2>
  <p>Six flows to tap through in the live app, and one that lives outside it.</p>
  <div class="bento">
    <a class="bt bt-on" href="#try" data-try="start"><div class="bx" aria-hidden="true"><div class="sms"><s></s><b>SMS sent from your SIM</b></div><div class="wal"><img class="lt" src="assets/img/punch/cards/leather.webp" alt="" loading="lazy"><div class="cds"><div class="cd c1"><img src="assets/img/punch/cards/hdfc.webp" alt="" loading="lazy"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Added</i></div><div class="cd c2"><img src="assets/img/punch/cards/sbi.webp" alt="" loading="lazy"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Added</i></div><div class="cd c3"><img src="assets/img/punch/cards/icici.webp" alt="" loading="lazy"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Added</i></div><div class="cd c4"><img src="assets/img/punch/cards/kotak.webp" alt="" loading="lazy"><i>+ Add</i></div></div><img class="pk" src="assets/img/punch/cards/pocket.webp" alt="" loading="lazy"></div></div>
      <div class="bw"><h3>Onboarding</h3><p>One SMS confirms your SIM. The Account Aggregator finds your banks, and you choose which accounts Punch can see.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-pay" href="#try" data-try="payday"><div class="bx" aria-hidden="true"><div class="sal"><small>Salary landed</small><b>₹85,000</b></div><svg class="fl" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M0 50C55 50 45 23 100 23"/><path pathLength="1" d="M0 50C55 50 45 77 100 77"/><path class="dr" pathLength="1" d="M0 50C55 50 45 23 100 23"/><path class="dr" pathLength="1" d="M0 50C55 50 45 77 100 77"/></svg><div class="jars"><div class="jar"><u></u><span>Savings</span><b>₹12,000</b></div><div class="jar"><u></u><span>Emergency fund</span><b>₹5,000</b></div></div></div>
      <div class="bw"><h3>Payday plan</h3><p>The transfers you make by hand every salary day, drafted for you. Change anything, then slide to approve and enter your PIN.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-ask" href="#try" data-try="ask"><div class="bx" aria-hidden="true"><div class="qq">Can I buy a phone on EMI?</div><div class="fa"></div><div class="an">You can, but Goa moves to May</div></div>
      <div class="bw"><h3>Ask Punch</h3><p>Check before you spend. Punch shows what it would do to your plans, then you decide.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-lk" href="#journey"><div class="bx" aria-hidden="true"><small class="dt">Thursday 31 December</small><time>9:12</time><div class="la"><small>Punch · payday</small><b>Salary ₹85,000 landed in HDFC</b><i class="fc"></i><div><span>Review and approve</span><span>Later today</span></div></div></div>
      <div class="bw"><h3>Beyond the app</h3><p>Only urgent things reach the Lock Screen (Live Activities, widgets), plus WhatsApp nudges and an email launch campaign.</p><span class="open"><b>See it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-sip" href="#try" data-try="sip"><div class="bx" aria-hidden="true"><div class="gz"><span class="wl"><img class="lg" src="assets/img/punch/logos/hdfc.webp" alt="" loading="lazy">HDFC</span><span class="sw"><em>₹449 short</em><em>Covered</em></span></div><div class="gg"><u></u><u class="ad"></u><i></i></div><div class="gz dim"><span>₹4,551</span><span>SIP ₹5,000</span></div></div>
      <div class="bw"><h3>SIP top-up</h3><p>About to bounce. Punch offers a top-up from savings before the debit, with your OK.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-net" href="#try" data-try="netflix"><div class="bx" aria-hidden="true"><img class="lg" src="assets/img/punch/logos/netflix.webp" alt="" loading="lazy"><div class="px"><span>₹499</span><span>₹649</span></div><div class="tg"><small>AutoPay</small><i><u></u></i></div></div>
      <div class="bw"><h3>Netflix AutoPay</h3><p>The price goes up next month. Punch stops the AutoPay before it charges.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
    <a class="bt bt-ub" href="#try" data-try="uber"><div class="bx" aria-hidden="true"><div class="rc"><span class="wl"><img class="lg" src="assets/img/punch/logos/uber.webp" alt="" loading="lazy">Uber</span><b>₹214</b></div><div class="rc rc2"><span class="wl"><img class="lg" src="assets/img/punch/logos/uber.webp" alt="" loading="lazy">Uber, again</span><b>₹214</b></div><div class="rc rc3"><span class="wl"><img class="lg" src="assets/img/punch/logos/sbi.webp" alt="" loading="lazy">Back in SBI</span><b>₹214</b></div></div>
      <div class="bw"><h3>Uber refund</h3><p>A double charge. Punch files the refund and tells you when the money is back.</p><span class="open"><b>Try it</b><svg viewBox="0 0 16 16"><path d="M4 12l8-8M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a>
  </div>

  <h2>Design decisions that matter</h2>
  <ul>
    <li><b>Show the work before asking.</b> Every card says what Punch checked and why, keeps its key numbers, and can be dismissed. Punch can be wrong.</li>
    <li><b>One loud thing per screen.</b> Calm black, white and grey. Colour lives in the Punch character, the illustrations and the bank cards.</li>
    <li><b>Success is Punch in a party hat, not a green tick.</b> Problems are shown in black with a clear action, never in alarm red.</li>
    <li><b>Real data, densely.</b> Real bank marks, account numbers shown as ** 4821, and real-looking amounts and dates.</li>
    <li><b>A character, not a chatbot.</b> Punch is a small clay blob animated in Rive. It reacts while it works and never fills the screen.</li>
  </ul>

  <h2>How it was made</h2>
  <p>AI-first, so the time went into the problem. Claude for research, connected to Mobbin for real app references. Pinterest and Cosmos for mood. A design system in Figma built on Cash App's structure, with Helvetica Neue and a 4-column widget grid. Higgsfield for the illustrations and custom icons. Rive for the character and the reactive animations. Then I built it myself in Expo (React Native) and tested it on my phone. The story reel was made in code with Remotion and an AI voice.</p>

  <h2>Limits, and what is next</h2>
  <ul>
    <li>All data is mock. Account Aggregator, UPI and SMS steps are simulated.</li>
    <li>Next: test with 5 to 8 salaried users on the payday plan, connect the Setu Account Aggregator sandbox, and design the "act alone up to ₹X" step on UPI Reserve Pay.</li>
  </ul>

  <h2>Links</h2>
  <ul>
    <li>Figma file (opens on "Start here"): <a href="https://www.figma.com/design/g5syCdnjPIRNZZq5pPbgAu/?node-id=367-95896" target="_blank" rel="noopener">figma.com/design/g5syCdnjPIRNZZq5pPbgAu</a></li>
    <li>Reel: <a href="#reel">watch the story in 3 minutes</a> · Journey map: <a href="#journey">every screen</a> · Research: <a href="#research">the boards and sources</a></li>
  </ul>
</div>`,

'research': `<div class="wrap narrow">
  <p class="meta">Desk research, Jan 2027: Claude and Google Scholar, news, and every competitor I could find. The full boards are in the Figma file.</p>

  <h2>In short</h2>
  <ul>
    <li>The new US money assistants (Claude, ChatGPT, Gemini) all link accounts through Plaid, are <b>read-only</b>, answer only when asked, and do not work in India.</li>
    <li>India has the rails: the <b>RBI Account Aggregator</b> for consented read-only data, <b>UPI AutoPay</b> for mandates, and NPCI's agent payments framework on UPI Circle and Reserve Pay.</li>
    <li>Indian apps either explain (Ask Google Pay, CRED, INDmoney) or act when told (PhonePe). Setu does agentic bill payments, but only inside a chatbot. Nobody plans ahead and acts with your approval.</li>
    <li>The real barrier is <b>trust</b>, so trust has to be earned one step at a time.</li>
  </ul>

  <h2>The landscape</h2>
  <table>
    <tr><th>Product</th><th>What it does</th><th>Gap</th></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/claude.webp" alt="" loading="lazy" width="30" height="30"><img src="assets/img/punch/logos/chatgpt.webp" alt="" loading="lazy" width="30" height="30"><img src="assets/img/punch/logos/gemini.webp" alt="" loading="lazy" width="30" height="30"></span><b>Claude, ChatGPT, Gemini</b></div></td><td>Link accounts via Plaid; answer questions, chart spending, flag duplicate charges</td><td>Read-only, reacts only, US only</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/gpay.webp" alt="" loading="lazy" width="30" height="30"></span><b>Ask Google Pay</b></div></td><td>Explains spending and SIPs, offers credit</td><td>Explains, can't act</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/phonepe.webp" alt="" loading="lazy" width="30" height="30"></span><b>PhonePe</b></div></td><td>AI voice payments</td><td>Acts only when told</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/cred.webp" alt="" loading="lazy" width="30" height="30"></span><b>CRED</b></div></td><td>AI credit coach, CIBIL alerts</td><td>Built around cards and rewards</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/jio.webp" alt="" loading="lazy" width="30" height="30"></span><b>JioFinance</b></div></td><td>AI agents behind a personalised home</td><td>Its AI mostly picks which product to show you</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/cruise.webp" alt="" loading="lazy" width="30" height="30"></span><b>Cruise Money</b></div></td><td>Agentic prepaid card with a safe-to-spend figure</td><td>Waitlist, awaiting approval</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/setu.webp" alt="" loading="lazy" width="30" height="30"></span><b>Setu</b></div></td><td>Agentic bill payments inside Claude and ChatGPT</td><td>Bills only, inside a chatbot</td></tr>
    <tr><td><div class="co"><span><img src="assets/img/punch/logos/fi.webp" alt="" loading="lazy" width="30" height="30"><img src="assets/img/punch/logos/axio.webp" alt="" loading="lazy" width="30" height="30"></span><b>Fi, Walnut</b></div></td><td>Smart money tracking</td><td>Fi wound down banking; Walnut became a lender. Insight alone doesn't keep users</td></tr>
  </table>

  <h2>The problem in numbers</h2>
  <div class="stat">
    <div><b>14.5 cr</b><span>salaried Indians: the core users, urban, 22 to 40, paying by UPI every day (PLFS 2025)</span></div>
    <div><b>55.5 cr</b><span>people on UPI, making 24 billion payments a month (NPCI)</span></div>
    <div><b>2 cr</b><span>AutoPays fail every month, out of 127 crore mandates: the money was not there when the debit came (NPCI)</span></div>
    <div><b>68%</b><span>hit a subscription trap: an AutoPay that was hard to cancel (LocalCircles 2026)</span></div>
    <div><b>55%</b><span>have no money buffer; a typical emergency fund covers under a month</span></div>
    <div><b>43.5%</b><span>of borrowers have 2 or more loans running at once (CRIF)</span></div>
    <div><b>12.7 cr</b><span>credit cards; card balances grew from ₹0.4 to ₹3.1 lakh crore in 10 years (RBI, CIBIL)</span></div>
    <div><b>1 in 5</b><span>UPI users hit by fraud in 3 years, and 51% never report it (LocalCircles)</span></div>
    <div><b>₹86,917 cr</b><span>lying forgotten in unclaimed deposits (RBI)</span></div>
    <div><b>73%</b><span>fail basic money questions (NCFE survey)</span></div>
    <div><b>40 cr</b><span>people with no health cover</span></div>
    <div><b>~20%</b><span>trust AI with payments, and half want to approve every AI payment (FIS 2026)</span></div>
  </div>
  <h3>What goes wrong, every month</h3>
  <p class="sub">Six of the 41 everyday problems I mapped.</p>
  <ul class="wr">
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><path class="q" d="M4 26h56"/><path d="M4 26h40"/><path class="h" d="M44 16v20"/></svg><small>EMI day</small><b>₹1,200 short</b><span>Salary came 3 days late</span></li>
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><path class="q w" d="M12 34V26M26 34V26"/><path class="w" d="M42 34V10"/></svg><small>Payday weekend</small><b>3× spending</b><span>In a single weekend</span></li>
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><circle class="q" cx="44" cy="20" r="14"/><circle class="r" cx="44" cy="20" r="14" pathLength="100" stroke-dasharray="42 100" transform="rotate(-90 44 20)"/></svg><small>Card bill</small><b>42% a year</b><span>When only the minimum is paid</span></li>
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><path class="q" d="M30 32a14 14 0 1 1 13 2"/><path d="M36 28l-6 4 5 6"/></svg><small>Forgotten AutoPays</small><b>₹1,417 a month</b><span>On ones nobody remembers</span></li>
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><path class="q" d="M22 8h30a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H32l-8 6v-6h-2a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z"/><path d="M37 13.500v7M37 25v.200"/></svg><small>Fake request</small><b>“Pay ₹1 to verify”</b><span>A collect request, not a check</span></li>
    <li><svg viewBox="0 0 64 40" aria-hidden="true"><path class="q" d="M6 34h52"/><path d="M6 27c14 0 30-1 50-3"/></svg><small>Idle savings</small><b>₹40,000 idle</b><span>Earning just 3%</span></li>
  </ul>
  <div class="so">
    <h3>So Punch earns trust first</h3>
    <ol><li>Reads only</li><li>Suggests</li><li>Acts, once trusted</li></ol>
    <p>Always with <b>a reason</b>, <b>a record</b>, <b>an undo</b> and <b>a cap in rupees</b>.</p>
  </div>

  <h2>From the research board</h2>
  <p>The working boards from the Figma file, as I made them: the first desk research, the mind map, the stickies I clubbed into piles, who is already doing what, and the 41 everyday problems.</p>
  <div class="boards">
    <figure class="wide"><a href="assets/img/punch/boards/boards.jpg" target="_blank"><img width="2400" height="541" src="assets/img/punch/boards/boards.jpg" loading="lazy" alt="Seven dark research boards"></a><figcaption><b>First look.</b> Seven boards on day one: what Claude can see, India's account aggregator, consent, the pieces that exist, and seven gaps.</figcaption></figure>
    <figure><a href="assets/img/punch/boards/mindmap.jpg" target="_blank"><img width="1600" height="1725" src="assets/img/punch/boards/mindmap.jpg" loading="lazy" alt="Mind map"></a><figcaption><b>Mind map.</b> Does a money app in India need an agent? Who, how they manage today, where money pauses, why, and trust.</figcaption></figure>
    <figure><a href="assets/img/punch/boards/hmw.jpg" target="_blank"><img width="1600" height="1248" src="assets/img/punch/boards/hmw.jpg" loading="lazy" alt="Stickies clubbed into piles"></a><figcaption><b>Numbers to "how might we".</b> Each pair of numbers became a question, then I clubbed them into piles.</figcaption></figure>
    <figure><a href="assets/img/punch/boards/who.jpg" target="_blank"><img width="1600" height="1464" src="assets/img/punch/boards/who.jpg" loading="lazy" alt="Competitors and evidence"></a><figcaption><b>Who is close, and why nobody acts.</b> Ask Google Pay, PhonePe, CRED, Jupiter; trust, auto-debits, regulators, real reviews.</figcaption></figure>
    <figure><a href="assets/img/punch/boards/evidence.jpg" target="_blank"><img width="1200" height="1594" src="assets/img/punch/boards/evidence.jpg" loading="lazy" alt="The problem board"></a><figcaption><b>The evidence.</b> Audience size, how people manage today, what goes wrong, and where money pauses.</figcaption></figure>
    <figure class="wide"><a href="assets/img/punch/boards/affinity.jpg" target="_blank"><img width="1600" height="636" src="assets/img/punch/boards/affinity.jpg" loading="lazy" alt="Affinity map"></a><figcaption><b>Affinity map.</b> 41 everyday money problems in 9 themes, each tagged with the agent test it passes.</figcaption></figure>
  </div>

  <h2>Gaps Punch owns</h2>
  <ol>
    <li><b>The salary-day plan.</b> Nobody owns payday in India.</li>
    <li><b>Stopping EMI, SIP and AutoPay bounces</b> before the debit fails.</li>
    <li><b>Cancelling forgotten AutoPays</b>, a known broken-trust moment.</li>
    <li><b>Consent you can see:</b> watch → suggest → act with approval → act alone up to ₹X.</li>
    <li><b>Neutral advice.</b> No ads and no products to push.</li>
  </ol>

  <h2>Agentic, ranked by trust risk</h2>
  <p>The more Punch does alone, the more trust it has to earn first. It ships tiers 0 to 2. Tier 3 waits for a track record.</p>
  <ol class="risk">
    <li class="r0"><div class="ui ui-n" aria-hidden="true"><span><img src="assets/img/punch/end/far-bills.webp" alt=""></span><p><b>EMI on the 5th</b>You'll be ₹2,300 short</p></div>
      <div class="st"><i>Tier 0</i><h3>Watch</h3><p>Notifications only</p><small>"EMI on the 5th; you'll be ₹2,300 short"</small></div></li>
    <li class="r1"><div class="ui ui-d" aria-hidden="true"><b>Refund request</b><s></s><s></s><div><u>Draft</u><em>Send</em></div></div>
      <div class="st"><i>Tier 1</i><h3>Prepare</h3><p>Drafts, you send</p><small>A refund request, a reminder</small></div></li>
    <li class="r2"><div class="ui ui-s" aria-hidden="true"><b>Payday plan</b><div class="sl"><span><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><small>Slide to approve</small></div><div class="pin"><q></q><q></q><q></q><q></q><q></q><q></q></div></div>
      <div class="st"><i>Tier 2</i><h3>You approve each</h3><p>Fills the UPI intent, you enter your PIN</p><small>Payday plan, SIP top-up, stop an AutoPay</small></div></li>
    <li class="r3"><div class="ui ui-c" aria-hidden="true"><b>Usual bills</b><div class="cap"><s></s></div><em>Cap you set · ₹2,000</em></div>
      <div class="st"><i>Tier 3 · later</i><h3>Within limits</h3><p>Reserve Pay with a cap you set</p><small>Pay usual bills under ₹2,000</small></div></li>
    <li class="rx"><div class="st"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg><h3>Never by default</h3><ul><li>Investment trades</li><li>Loans</li><li>Payments to new people</li></ul></div></li>
    <li class="who" aria-hidden="true"></li>
  </ol>

  <h2>Onboarding on the Account Aggregator</h2>
  <p>Known problems, and how Punch designs around them:</p>
  <ul>
    <li><b>Too many OTPs.</b> Punch confirms the SIM with one SMS and explains each step before handing over to Finvu.</li>
    <li><b>Banks that fail.</b> Check the bank is live first, and use one consent per bank so one failure doesn't break the rest.</li>
    <li><b>Consent that runs out.</b> A gentle re-consent moment instead of a silent failure.</li>
    <li><b>Value fast.</b> Show a first useful insight within a minute of the data arriving.</li>
  </ul>

  <h2>Sources</h2>
  <p class="small">
    <a href="https://claude.com/resources/articles/introducing-personal-finance-in-claude">Personal Finance in Claude</a> ·
    <a href="https://techcrunch.com/2026/05/15/openai-launches-chatgpt-for-personal-finance-will-let-you-connect-bank-accounts/">ChatGPT finances (TechCrunch)</a> ·
    <a href="https://plaid.com/blog/google-wallet-gemini-plaid/">Gemini + Google Wallet</a> ·
    <a href="https://inc42.com/buzz/npci-to-launch-agentic-payments-on-upi-report/">NPCI agentic payments (Inc42)</a> ·
    <a href="https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT">Setu agentic bill payments</a> ·
    <a href="https://theprint.in/ani-press-releases/cruise-money-showcases-indias-first-agentic-card-an-ai-money-companion-that-plans-decides-pays-on-the-users-behalf/3050638/">Cruise Money</a> ·
    <a href="https://techcrunch.com/2026/03/11/india-neobank-fi-winds-down-banking-services-on-its-platform">Fi winds down (TechCrunch)</a> ·
    <a href="https://www.fold.money/blog/account-aggregator-challenges-path-forward">Fold: AA challenges</a> ·
    <a href="https://casparser.in/blog/state-of-account-aggregator-2026/">State of AA 2026</a> ·
    <a href="https://www.outlookmoney.com/personal-finance/indian-investors-lead-global-ai-adoption-but-human-advisers-still-make-the-final-call-survey">HSBC / Ipsos survey</a> ·
    <a href="https://emergent.sh/news/93-indians-open-ai-shopping-only-20-trust">20% trust AI with payments</a>
  </p>
</div>`,

'journey': `<div class="wrap narrow">
  <p class="lead">Every screen of every flow, step by step, including the error and edge states.</p>
  <div class="mapbar"><span class="small"></span><a class="btn grey" href="/punch-journey" target="_blank" rel="noopener"><svg class="ic"><use href="assets/img/punch/icons.svg#i-out"/></svg>Open full screen</a></div>
  <iframe class="map" src="punch-journey" title="Punch journey map" loading="lazy"></iframe>
</div>`,

'figma': `<div class="wrap narrow">
  <header>
    <p class="lead">The app flows and the process behind them live in one working file. It opens on a Start here page that points to the right places.</p>
  </header>
  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:20px">
    <div class="card" style="min-height:0"><span class="tile"><svg class="ic"><use href="assets/img/punch/icons.svg#i-phone"/></svg></span><span class="t">App flows</span><span class="d">Every screen of the live app in 11 flows, with failure states, plus the final flows as editable layers.</span></div>
    <div class="card" style="min-height:0"><span class="tile"><svg class="ic"><use href="assets/img/punch/icons.svg#i-search"/></svg></span><span class="t">Process</span><span class="d">Research boards, references, the design system, decisions and the iterations on the way.</span></div>
  </div>
  <div class="row" style="margin-top:24px">
    <a class="btn" href="https://www.figma.com/design/g5syCdnjPIRNZZq5pPbgAu/?node-id=367-95896" target="_blank" rel="noopener"><svg class="ic"><use href="assets/img/punch/icons.svg#i-figma"/></svg>View the file in Figma</a>
    <a class="btn grey" href="#journey"><svg class="ic"><use href="assets/img/punch/icons.svg#i-map"/></svg>Or see the journey map</a>
  </div>
</div>`,

'try': `<div class="wrap">
  <div class="try">
    <div class="copy">
  <p class="meta">Try the app · the real Expo app, running in your browser</p>
      <h1 role="heading" aria-level="2">Punch, live. Tap through it like on a phone.</h1>
      <p class="sub">This is the same code as the iOS app, built for the web. Every number is mock data and nothing is stored.</p>
      <h2>Things to try</h2>
      <ul class="tips">
        <li><b>Onboarding:</b> Get started, confirm the SIM, enter any 6 digits for the Finvu code (000000 shows the error), then add banks to the wallet.</li>
        <li><b>Payday plan:</b> on Home, open "You move money every salary day", edit the plan, then slide to approve. Any 6 digits work as the UPI PIN.</li>
        <li><b>SIP top-up, Uber refund, Netflix AutoPay:</b> the other rows on Home.</li>
        <li><b>Ask Punch:</b> the bar at the top of Home.</li>
      </ul>
      <p class="small" style="margin-top:18px">Best on a laptop or phone browser. Haptics and the Lock Screen are iOS only; the journey map shows those screens.</p>
      <div class="row" style="margin-top:14px">
        <a class="btn" href="/punch-app" target="_blank" rel="noopener"><svg class="ic"><use href="assets/img/punch/icons.svg#i-out"/></svg>Open full screen</a>
        <a class="btn grey" href="#journey"><svg class="ic"><use href="assets/img/punch/icons.svg#i-map"/></svg>See every screen</a>
      </div>
    </div>
    <div class="phone" id="phone"><div class="scr"></div>
      <div class="bar" aria-hidden="true"><b>9:41</b><svg viewBox="0 0 78 14" fill="currentColor"><path d="M0 9.6a1 1 0 0 1 1-1h1.2a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zM5 7.4a1 1 0 0 1 1-1h1.200a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM10 4.600a1 1 0 0 1 1-1h1.200a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H11a1 1 0 0 1-1-1zM15 2a1 1 0 0 1 1-1h1.200a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H16a1 1 0 0 1-1-1z"/><path d="M34 3.300c2.400 0 4.600.9 6.300 2.500l1.200-1.300A10.900 10.900 0 0 0 34 1.500c-2.900 0-5.500 1.100-7.500 3l1.200 1.300A9.200 9.200 0 0 1 34 3.300zm0 3.900c1.400 0 2.700.5 3.700 1.400l1.200-1.300A7.200 7.200 0 0 0 34 5.400c-1.900 0-3.600.7-4.900 1.900l1.200 1.300c1-.9 2.300-1.400 3.700-1.400zm2.300 3L34 12.700l-2.300-2.500a3.400 3.400 0 0 1 4.600 0z"/><rect x="49.500" y="1" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4"/><rect x="51" y="2.500" width="20" height="9" rx="2.500"/><path d="M74 5v4c.8-.3 1.400-1.100 1.400-2S74.800 5.300 74 5z" opacity=".5"/></svg></div>
      <i class="home" aria-hidden="true"></i><i class="isl" aria-hidden="true"></i></div>
  </div>
</div>`,

'tools': `<div class="wrap narrow" data-k="tools">
  <h1 role="heading" aria-level="2">What I used, and what for</h1>
  <p>Five days only works if the tools carry the slow parts. AI sped up the reading and the building. The calls about trust, tone and what to leave out stayed with me.</p>
  <ol class="made">
    <li><h3>Understand the problem</h3><div class="tools"><div class="card"><span class="tile"><img src="assets/img/punch/tools/claude.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Claude</span><span class="d">Sorting and questioning the research</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/scholar.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Google Scholar</span><span class="d">Papers behind the numbers</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/mobbin.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Mobbin</span><span class="d">How real finance apps handle the same step</span></div></div></li>
    <li><h3>Find the look</h3><div class="tools"><div class="card"><span class="tile"><img src="assets/img/punch/tools/pinterest.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Pinterest</span><span class="d">Mood and colour</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/cosmos.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Cosmos</span><span class="d">Mood and texture</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/awwwards.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Awwwards</span><span class="d">Craft references</span></div></div></li>
    <li><h3>Design the app</h3><div class="tools"><div class="card"><span class="tile"><img src="assets/img/punch/tools/figma.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Figma</span><span class="d">Boards, every screen and the components</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/higgsfield.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Higgsfield</span><span class="d">Illustrations and the first look of Punch</span></div></div></li>
    <li><h3>Bring Punch to life</h3><div class="tools"><div class="card"><span class="tile"><img src="assets/img/punch/tools/rive.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Rive</span><span class="d">Its poses and reactions</span></div><div class="card"><span class="tile"><i aria-hidden="true">R</i></span><span class="t">Remotion</span><span class="d">The reel and the loop at the top, in code</span></div><div class="card"><span class="tile"><i aria-hidden="true">♪</i></span><span class="t">AI voice</span><span class="d">The reel’s voiceover</span></div></div></li>
    <li><h3>Build it for real</h3><div class="tools"><div class="card"><span class="tile"><img src="assets/img/punch/tools/expo.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Expo</span><span class="d">The app itself, pair built with Claude</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/reactnative.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">React Native</span><span class="d">One codebase for iOS and this page’s demo</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/xcode.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">Xcode</span><span class="d">A real iPhone, widgets and Live Activities</span></div><div class="card"><span class="tile"><img src="assets/img/punch/tools/github.webp" width="30" height="30" alt="" loading="lazy" decoding="async"></span><span class="t">GitHub</span><span class="d">Keeping every version</span></div></div></li>
  </ol>
  <footer>© 2027 Ishaan Gupta. Punch is my design concept. Research figures are real and publicly sourced; account details in the app are sample data. Bank and product names belong to their owners.</footer>
</div>`
};
const OVERLAY = `<div class="lb" id="lb" hidden><div class="lbin"><button class="lbx" aria-label="Close">×</button><div class="lbv"><video playsinline muted></video><div class="bar"><i></i></div></div><div class="lbc"><div><b class="lbt"></b><p class="lbd"></p></div><span class="lbn"></span></div></div><button class="lbp" aria-label="Previous flow"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="lbnx" aria-label="Next flow"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
<div class="rlb" id="rlb" hidden><div class="rlbin"><video controls playsinline preload="none"></video><button class="lbx" aria-label="Close">×</button></div></div>`;

window.STUDY_HTML = window.STUDY_HTML || {};
Object.keys(PARTS).forEach((k) => {
  window.STUDY_HTML['punch-' + k] = '<punch-part data-part="' + k + '"></punch-part>';
});

/* the same freeze site.js uses for its own modals */
const hold = (on) => {
  const h = document.documentElement, b = document.body;
  if (on) { const bar = innerWidth - h.clientWidth; if (bar > 0) b.style.paddingRight = bar + 'px'; }
  else b.style.paddingRight = '';
  h.classList.toggle('is-locked', on); b.classList.toggle('is-locked', on);
};
let openReel = null, top_ = null;
const overlay = () => {
  if (top_) return top_;
  const el = document.createElement('div');
  el.id = 'punch-over';
  top_ = el.attachShadow({ mode: 'open' }); if (window.__keep) window.__keep(top_);
  top_.innerHTML = '<link rel="stylesheet" href="' + CSS + '">' + OVERLAY;
  document.body.appendChild(el);
  return top_;
};

/* Links between the old pages open that page here; a link within a page scrolls. */
const follow = (root) => root.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || a.id === 'reelcard' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.getAttribute('href').slice(1);
  if (id === 'reel') { e.preventDefault(); if (openReel) openReel(e); else { document.addEventListener('punch-ready', () => openReel && openReel(e), { once: true }); PunchPages.open('app', {}); } return; }
  const inner = root.getElementById(id);
  if (inner) e.preventDefault();
  else { if (window.PunchPages && PunchPages.open(id, { push: true })) e.preventDefault(); return; }
  scrollTo({ top: scrollY + inner.getBoundingClientRect().top - 48, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

/* Punch climbs the ladder. Every jump is thrown and falls under the same gravity,
   so a higher one takes longer and hangs at the top, and no two are the same */
function climb(who, a, b, c) {
  const G = .0021, f = []; let t = 0, x = a[0], y = a[1];
  const put = (px, py, sq, turn, o) => { f.push({ t, transform: 'translate(' + px.toFixed(2) + 'px,' + py.toFixed(2) + 'px) rotate(' + turn.toFixed(2) + 'deg) scale(' + (1 + sq * .8).toFixed(3) + ',' + (1 - sq).toFixed(3) + ')', opacity: o }); };
  const crouch = (deep, ms) => { for (let i = 1; i <= 6; i++) { t += ms / 6; put(x, y, deep * Math.sin(i / 6 * Math.PI / 2), 0, 1); } };
  const settle = (deep, ms) => { for (let i = 1; i <= 14; i++) { const q = i / 14; t += ms / 14; put(x, y, deep * Math.sin(q * Math.PI * 2.5) * Math.pow(1 - q, 1.4), 0, 1); } };
  /* over: how far above the higher of the two places it flies; bow: a swing to the side when it goes straight down */
  const jump = (to, over, lean) => {
    const top = Math.min(y, to[1]) - over, t1 = Math.sqrt(2 * (y - top) / G), t2 = Math.sqrt(2 * (to[1] - top) / G), T = t1 + t2, x0 = x, y0 = y, bow = Math.abs(to[0] - x) < 30 ? -over * .55 : 0;
    for (let i = 1; i <= 26; i++) {
      const q = i / 26, s = q * T, v = G * (s - t1);
      const py = top + G * (s - t1) * (s - t1) / 2, px = x0 + (to[0] - x0) * q + bow * Math.sin(Math.PI * q);
      t += T / 26; put(px, i === 26 ? to[1] : py, -Math.min(.17, Math.abs(v) * .32) * Math.min(1, (1 - q) * 6), lean * Math.sin(Math.PI * 2 * q) * (1 - q * .4) * -1, 1);
    }
    x = to[0]; y = to[1];
  };
  /* drops in, a small curious hop, then the two that count */
  put(a[0] - 26, a[1] - 78, -.05, -8, 0);
  const T0 = Math.sqrt(2 * 78 / G); for (let i = 1; i <= 14; i++) { const q = i / 14; t += T0 / 14; put(a[0] - 26 * (1 - q), a[1] - 78 * (1 - q * q), -.1 * q * (i < 14 ? 1 : 0), -8 * (1 - q), Math.min(1, q * 2.5)); }
  settle(.2, 260); jump(a, 9, 3); settle(.09, 200);
  crouch(.18, 150); jump(b, 26, 9); settle(.2, 330);
  crouch(.26, 210); jump(c, 58, 14); settle(.27, 300); jump(c, 7, -3); settle(.08, 320);
  who.animate(f.map((k) => ({ transform: k.transform, opacity: k.opacity, offset: k.t / t })), { duration: t, delay: 200, fill: 'backwards' });
  return t;
}

const START = {
app(root) {
overlay();
// Flow cards behave like GIFs: hover plays the whole flow, leaving pauses where it is. The bar scrubs.
// Click opens the flow in a lightbox over a blurred page. Touch screens play cards while they are on screen.
const scrub = (bar, vid) => {
  const fill = bar.querySelector('i');
  vid.addEventListener('timeupdate', () => { fill.style.width = (vid.duration ? vid.currentTime / vid.duration * 100 : 0) + '%'; });
  const seek = (e) => { const r = bar.getBoundingClientRect(); if (vid.duration) vid.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * vid.duration; };
  bar.addEventListener('pointerdown', (e) => { e.stopPropagation(); try { bar.setPointerCapture(e.pointerId); } catch (_) {} seek(e); bar.onpointermove = seek; });
  bar.addEventListener('pointerup', () => { bar.onpointermove = null; });
  bar.addEventListener('click', (e) => e.stopPropagation());
};
const touch = matchMedia('(hover: none)').matches;
const lb = top_.getElementById('lb'), lbin = lb.querySelector('.lbin'), lbvBox = lb.querySelector('.lbv'), lbc = lb.querySelector('.lbc');
lbvBox.querySelector('video').remove();
const lbBar = lb.querySelector('.bar'), lbFill = lbBar.querySelector('i');
let cur = -1, moved = null, busy = false;
const EASE = 'cubic-bezier(.22,.9,.24,1)', DUR = 520;
const cards = [...root.querySelectorAll('.flow')];
// The lightbox bar follows whichever video is lifted.
const lbTick = () => { if (moved) lbFill.style.width = (moved.v.duration ? moved.v.currentTime / moved.v.duration * 100 : 0) + '%'; if (!lb.hidden) requestAnimationFrame(lbTick); };
const lbSeek = (e) => { const r = lbBar.getBoundingClientRect(); if (moved && moved.v.duration) moved.v.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * moved.v.duration; };
lbBar.addEventListener('pointerdown', (e) => { e.stopPropagation(); try { lbBar.setPointerCapture(e.pointerId); } catch (_) {} lbSeek(e); lbBar.onpointermove = lbSeek; });
lbBar.addEventListener('pointerup', () => { lbBar.onpointermove = null; });
// Lift the card's own video into the lightbox (no copy, no reload); hold its space in the card.
const lift = (i) => {
  const card = cards[i], box = card.querySelector('.vid'), v = box.querySelector('video');
  box.style.height = box.offsetHeight + 'px'; box.classList.add('lifted');
  lbvBox.insertBefore(v, lbBar); v.loop = true; v.play().catch(() => {});
  moved = {i, box, v};
  lb.querySelector('.lbt').textContent = card.querySelector('h3').textContent;
  lb.querySelector('.lbd').textContent = card.querySelector('.what').textContent;
  lb.querySelector('.lbn').textContent = (i + 1) + ' / ' + cards.length;
};
const putBack = () => {
  if (!moved) return;
  const {box, v} = moved;
  box.insertBefore(v, box.firstChild); box.style.height = ''; box.classList.remove('lifted');
  if (!box.closest('.flow').matches(':hover')) v.pause();
  moved = null;
};
// Transform that puts the lightbox video exactly over a rect on the page (uniform scale, no stretch).
const fromRect = (r) => {
  const t = lbvBox.getBoundingClientRect();
  const sc = Math.min(r.width / t.width, r.height / t.height);
  const dx = r.left + (r.width - t.width * sc) / 2 - t.left, dy = r.top + (r.height - t.height * sc) / 2 - t.top;
  return `translate(${dx}px,${dy}px) scale(${sc})`;
};
const capH = () => lbc.offsetHeight;
const openLb = (i, fromEl) => {
  if (busy || !lb.hidden) return; busy = true;
  const r = fromEl.getBoundingClientRect();
  cur = i; lift(i);
  lb.hidden = false; hold(true);
  const from = fromRect(r);
  lb.animate([{opacity: 0}, {opacity: 1}], {duration: 340, easing: 'ease-out', fill: 'both'});
  lbin.animate([{transform: from, clipPath: `inset(0 0 ${capH()}px 0 round 18px)`}, {transform: 'none', clipPath: 'inset(0 0 0 0 round 24px)'}], {duration: DUR, easing: EASE});
  lbc.animate([{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 260, delay: DUR - 200, easing: 'ease-out', fill: 'backwards'});
  requestAnimationFrame(lbTick);
  setTimeout(() => { busy = false; }, DUR);
};
const closeLb = () => {
  if (busy || lb.hidden) return; busy = true;
  const r = moved.box.getBoundingClientRect(), onScreen = r.bottom > 0 && r.top < innerHeight;
  hold(false);
  lbc.animate([{opacity: 1}, {opacity: 0}], {duration: 140, fill: 'forwards'});
  lb.animate([{opacity: 1}, {opacity: 0}], {duration: DUR, easing: 'ease-in', fill: 'both'});
  const a = onScreen
    ? lbin.animate([{transform: 'none', clipPath: 'inset(0 0 0 0 round 24px)'}, {transform: fromRect(r), clipPath: `inset(0 0 ${capH()}px 0 round 18px)`}], {duration: DUR, easing: EASE, fill: 'forwards'})
    : lbin.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.96)'}], {duration: 260, fill: 'forwards'});
  a.onfinish = () => { putBack(); lb.hidden = true; lbin.getAnimations().forEach((x) => x.cancel()); lbc.getAnimations().forEach((x) => x.cancel()); lb.getAnimations().forEach((x) => x.cancel()); busy = false; };
};
const step = (d) => {
  if (busy) return; busy = true;
  const n = (cur + d + cards.length) % cards.length;
  const out = lbin.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-d * 36}px)`}], {duration: 180, easing: 'ease-in', fill: 'forwards'});
  out.onfinish = () => {
    putBack(); cur = n; lift(n);
    out.cancel();
    lbin.animate([{opacity: 0, transform: `translateX(${d * 36}px)`}, {opacity: 1, transform: 'none'}], {duration: 320, easing: EASE});
    setTimeout(() => { busy = false; }, 320);
  };
};
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lbx')) closeLb(); });
lb.querySelector('.lbp').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
lb.querySelector('.lbnx').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
lbvBox.addEventListener('click', (e) => { if (e.target.tagName === 'VIDEO') e.target.paused ? e.target.play() : e.target.pause(); });
addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
cards.forEach((card, i) => {
  const v = card.querySelector('.vid'), vid = v.querySelector('video');
  vid.loop = true; vid.muted = true; scrub(v.querySelector('.bar'), vid);
  card.addEventListener('mouseenter', () => { v.classList.add('on'); if (!v.classList.contains('lifted')) vid.play().catch(() => {}); });
  card.addEventListener('click', () => openLb(i, v));
});
// Cards loop on their own whenever they are on screen, and rest when scrolled away.
const cardIO = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target, vid = v.querySelector('video'); if (!vid || v.classList.contains('lifted')) return;
  if (e.isIntersecting) { v.classList.add('on'); vid.play().catch(() => {}); } else vid.pause();
}), {threshold: 0.1});
cards.forEach((c) => cardIO.observe(c.querySelector('.vid')));
// Each flow and the phones in the strip fill their buffer a screen and a half before they are reached, so they open moving.
const soonIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  soonIO.unobserve(e.target);
  e.target.querySelectorAll('video').forEach((v) => { v.preload = 'auto'; });
}), {rootMargin: '150% 0px'});
cards.forEach((c) => soonIO.observe(c.querySelector('.vid')));
soonIO.observe(root.querySelector('.phones'));
// Corner "View" chip on each card (shown on hover by CSS).
cards.forEach((c) => { const v = c.querySelector('.vid'); const t = document.createElement('span'); t.className = 'vtag'; t.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9"/></svg>View'; v.appendChild(t); });
// A phone in the strip opens the same flow, growing out of that phone.
const keyOf = (src) => ((src || '').match(/(payday|sip|ask|uber|onboard)/) || [])[1];
root.querySelector('.phones').addEventListener('click', (e) => {
  const ph = e.target.closest('.ph'); if (!ph) return;
  const k = keyOf(ph.querySelector('video').getAttribute('src'));
  const j = cards.findIndex((c) => c.querySelector('.vid').dataset.k === k);
  if (j >= 0) openLb(j, ph);
});
cards.forEach((c) => { c.querySelector('.vid').dataset.k = keyOf(c.querySelector('video').getAttribute('src')); });

// iPhone strip: a plain marquee, left to right. Filled to the screen width, every copy starts at a different
// moment so neighbours never match, and the onboarding phone (the PUNCH launch) sits in the centre on load.
const track = root.querySelector('.phones .track');
const base = [...track.children].map((n) => n.cloneNode(true));
const wide = () => root.querySelector('.phones').clientWidth;
const build = () => {
  track.innerHTML = '';
  const add = (src, off, hidden) => { const n = src.cloneNode(true); if (hidden) n.setAttribute('aria-hidden', 'true'); n.dataset.off = off; track.appendChild(n); return n; };
  add(base[0], 0, false);
  const gap = parseFloat(getComputedStyle(track).columnGap) || 28;
  const pw = track.firstChild.offsetWidth + gap;
  track.innerHTML = '';
  const per = Math.max(base.length, Math.ceil(wide() / pw) + 1);
  for (let half = 0; half < 2; half++)
    for (let i = 0; i < per; i++) add(base[i % base.length], ((Math.floor(i / base.length) * 0.37 + half * 0.5) % 1), half > 0 || i >= base.length);
  for (const v of track.querySelectorAll('video')) {
    const off = +v.parentNode.dataset.off;
    const seek = () => { v.currentTime = (off * v.duration) % v.duration; };
    v.readyState >= 1 ? seek() : v.addEventListener('loadedmetadata', seek, {once: true});
  }
  // Only phones on screen decode, so 16 videos never play at once (that was the lag).
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target.querySelector('video'); e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), {rootMargin: '0px 60px'});
  track.querySelectorAll('.ph').forEach((ph) => io.observe(ph));
  const H = per * pw, T = H / 18;
  const onb = base.findIndex((n) => n.querySelector('video').getAttribute('src').includes('onboard'));
  const x0 = wide() / 2 - (pw - gap) / 2 - onb * pw;
  const frac = (((x0 + H) % H) + H) % H / H;
  track.style.setProperty('--h', H + 'px');
  track.style.animationDuration = T + 's';
  track.style.animationDelay = (-frac * T) + 's';
};
build();
let rz = 0, lastW = wide();
new ResizeObserver(() => { if (Math.abs(wide() - lastW) < 60) return; clearTimeout(rz); rz = setTimeout(() => { lastW = wide(); build(); }, 120); }).observe(root.querySelector('.phones'));

// The story reel opens over the page instead of a new tab.
(() => {
  const card = root.getElementById('reelcard'), box = top_.getElementById('rlb'), v = box.querySelector('video'), hero = root.querySelector('.hero video');
  const open = (e) => { e.preventDefault(); if (hero) hero.pause(); if (!v.src) v.src = card.getAttribute('href'); box.hidden = false; hold(true); requestAnimationFrame(() => box.classList.add('in')); v.play().catch(() => {}); };
  const close = () => { v.pause(); box.classList.remove('in'); hold(false); setTimeout(() => { box.hidden = true; }, 250); };
  card.addEventListener('click', open); openReel = open;
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.lbx')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
})();
},

/* the tiles move only while someone can see them; a tap opens that moment in the live phone */
summary(root) {
  const P = window.PunchEnd && window.PunchEnd.parts, faces = root.querySelectorAll('.fa,.fc');
  /* on payday it wears its headband and holds a whistle, as in the app */
  const BAND = '<path d="M-137-86C-90-104 90-104 137-86L152-58C95-74-95-74-152-58Z" fill="#fff"/><path d="M-145-72C-92-89 92-89 145-72" fill="none" stroke="#2f3a52" stroke-width="8"/>' + (P ? P.FACE.calm[0] : '') + '<g transform="translate(8 -4) rotate(8)"><rect x="-38" y="-12" width="30" height="14" rx="4" fill="#8d938c"/><rect x="-14" y="-15" width="50" height="30" rx="14" fill="#eef0ec"/><circle cx="16" cy="0" r="6" fill="#5a605a"/></g>';
  if (P) faces.forEach((f, i) => { const id = 'bt' + i; f.innerHTML = P.svg('', P.body(id) + P.cheeks(id) + (f.matches('.fa') ? P.FACE.joy.join('') : BAND)); });
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('play', e.isIntersecting)), { threshold: .05 });
  root.querySelectorAll('.bt').forEach((t) => { if (!calm.matches) io.observe(t); });
  root.querySelector('.bento').addEventListener('click', (e) => {
    const t = e.target.closest('[data-try]'); if (!t || e.metaKey || e.ctrlKey) return;
    document.dispatchEvent(new CustomEvent('punch-try', { detail: t.dataset.try }));
  });
},

/* the trust ladder builds itself a step at a time, and Punch hops up as far as it is allowed today */
research(root) {
  const el = root.querySelector('.risk'), who = el.querySelector('.who'), P = window.PunchEnd && window.PunchEnd.parts;
  if (P) who.innerHTML = P.svg('', P.body('rk') + P.cheeks('rk') + P.FACE.joy.join(''));
  const seat = (i) => { const li = el.children[i], u = li.querySelector('.ui'); return [li.offsetLeft + li.offsetWidth - 74, u.offsetTop - 48]; };
  const at = (p) => 'translate(' + p[0] + 'px,' + p[1] + 'px)';
  const sit = () => { who.style.transform = at(seat(2)); };
  sit(); new ResizeObserver(sit).observe(el);
  if (calm.matches || !el.animate) { el.classList.add('done'); return; }
  el.classList.add('wait');
  const io = new IntersectionObserver((es) => {
    const r = es[es.length - 1].intersectionRatio; if (!r) return;
    /* the steps are there as soon as their edge is; Punch sets off once there is something to climb */
    if (el.classList.contains('wait')) { who.style.opacity = 0; el.classList.remove('wait'); el.classList.add('go'); }
    if (r < .4) return;
    io.disconnect(); who.style.opacity = '';
    const d = climb(who, seat(0), seat(1), seat(2));
    setTimeout(() => el.classList.add('done'), 350 + d);
  }, { threshold: [.02, .4] });
  io.observe(el);
},

journey(root) {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  root.querySelector('.mapbar span').textContent = matchMedia('(hover: none)').matches
    ? 'Tap Move around to drag and pinch the map, or tap a screen to step through.'
    : 'Drag to move, ' + (mac ? '\u2318' : 'Ctrl') + ' and scroll to zoom, click a screen to step through.';
},

/* The app is a whole app, so it loads when the reader gets near it. On a phone
   it opens on its own instead: a page inside a page is no way to scroll. */
try(root) {
  const ph = root.getElementById('phone'), scr = ph.querySelector('.scr'), small = matchMedia('(max-width: 640px)');
  const fit = () => {
    if (!root.querySelector('.try').clientWidth) return;
    const s = Math.min(1, (innerHeight - 72) / 906, root.querySelector('.try').clientWidth / 439);
    ph.style.transform = 'scale(' + s + ')'; ph.style.marginBottom = (906 * (s - 1)) + 'px';
  };
  fit(); addEventListener('resize', fit);
  if (small.matches) {
    ph.classList.add('is-still'); /* the still has its own clock */
    scr.innerHTML = '<a class="still" href="/punch-app" target="_blank" rel="noopener"><img src="assets/img/punch/phone/welcome-screen.webp" alt="The Punch welcome screen"><span class="btn">Start the app</span></a>';
    return;
  }
  /* the clock and the battery follow the app: light on its dark screens, dark on its light ones */
  addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; if (e.data.punchBar) ph.classList.toggle('on-light', e.data.punchBar === 'dark'); if ('punchLock' in e.data) ph.classList.toggle('is-locked', e.data.punchLock); });
  /* open one moment: a fresh copy of the app, tapped through to it the way a person would */
  const ROW = { payday: 'Set up', sip: 'Top up ₹500', uber: 'Get it back', netflix: 'Review', ask: 'Ask Punch anything' };
  let run = 0;
  document.addEventListener('punch-try', async (e) => {
    const me = ++run, flow = e.detail, nap = (ms) => new Promise((r) => setTimeout(r, ms)); io.disconnect();
    scr.innerHTML = '<iframe src="/punch-app" title="Punch app" allow="clipboard-write"></iframe>'; ph.classList.remove('on-light');
    if (flow === 'start') return;
    const f = scr.firstChild; f.classList.add('hid');
    const tap = async (text) => {
      for (let i = 0; i < 60 && me === run; i++, await nap(120)) {
        let d = null; try { d = f.contentDocument; } catch (x) { return false; }
        const hit = d && [...d.querySelectorAll('div,span')].find((n) => !n.children.length && n.textContent.trim() === text && n.getBoundingClientRect().width);
        if (hit) { hit.click(); return true; }
      }
      return false;
    };
    if (await tap('Skip')) { await nap(500); await tap(ROW[flow]); await nap(650); }
    if (me === run) f.classList.remove('hid');
  });
  /* off screen, the app stops drawing: it shares this page's one line of work */
  const rest = new IntersectionObserver((es) => { ph.dataset.off = es[es.length - 1].isIntersecting ? '' : '1'; nap(); }, { rootMargin: '80px 0px' });
  const nap = () => { const f = scr.querySelector('iframe'); if (f && f.contentWindow) f.contentWindow.postMessage({ punchRest: !!ph.dataset.off }, location.origin); };
  rest.observe(ph); scr.addEventListener('load', nap, true);
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    scr.innerHTML = '<iframe src="/punch-app" title="Punch app" allow="clipboard-write"></iframe>';
  }, { rootMargin: '600px 0px' });
  io.observe(ph);
},
};

/* Things ease in as they come on screen, once. Nothing is hidden beforehand:
   the animation starts from the edge of the window and ends on the plain page,
   so a page without this script reads the same. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const settle = (root) => {
  if (calm.matches || !root.host.animate) return;
  let row = 0, at = 0;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, now = performance.now(); io.unobserve(el);
    row = now - at < 60 ? row + 1 : 0; at = now;
    const board = el.matches('.boards figure'), big = board || el.matches('.flow, .map');
    const wait = Math.min(row, 7) * 30, a = el.animate([{ opacity: 0, transform: board ? 'translateY(26px) scale(.975)' : 'translateY(' + (big ? 26 : 14) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: big ? 560 : 420, delay: wait, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    /* a page that is short of frames holds an animation at its start, which is blank */
    setTimeout(() => a.finish(), wait + 900);
    const n = el.matches('.stat > div') && el.querySelector('b'); if (n) count(n, wait);
  }));
  root.querySelectorAll('h1, h2, .hero .sub, .meta, .lead, .card, .stat > div, .ch-cards li, .ch-gaps li, .ch-flows tr, .ch-quote, .boards figure, .flow, .mapbar, .map').forEach((el) => io.observe(el));
};
/* "55.5 cr", "68%", "~20%": the number runs up once and ends on its own text */
const count = (el, delay) => {
  const text = el.textContent, m = /^(\D*)(\d+(?:\.\d+)?)(\D*)$/.exec(text); if (!m || el.children.length) return;
  const to = +m[2], dp = (m[2].split('.')[1] || '').length, t0 = performance.now() + delay;
  el.style.minWidth = el.offsetWidth + 'px'; el.style.fontVariantNumeric = 'tabular-nums';
  const f = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / 700));
    if (p === 1) { el.textContent = text; el.style.minWidth = el.style.fontVariantNumeric = ''; return; }
    el.textContent = m[1] + (to * (1 - Math.pow(1 - p, 4))).toFixed(dp) + m[3]; requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
};

/* Every chapter gets its own page design. The old pages are one long run of
   heading, words, heading, words; here each heading and what follows it become
   one block, and the block says how it wants to be laid out (punch.css). */
const LAYOUT = {
  summary: ['numbers', 'quote', 'side', 'bento', 'cards', 'side', 'side', 'side small'],
  research: ['cards', 'full', 'night', 'full', 'gaps', 'risk', 'cards', 'side small'],
};
const compose = (root, k) => {
  const plan = LAYOUT[k], wrap = root.querySelector('.wrap'); if (!plan) return;
  [...wrap.querySelectorAll(':scope > h2')].forEach((h, i) => {
    const s = document.createElement('section'), b = document.createElement('div');
    s.className = 'ch ch-' + (plan[i] || 'side').replace(' ', ' ch-'); b.className = 'ch-b';
    let n = h.nextSibling; h.before(s);
    while (n && !(n.nodeType === 1 && n.tagName === 'H2')) { const x = n.nextSibling; b.append(n); n = x; }
    s.append(h, b);
    b.querySelectorAll('li').forEach((li) => { const f = [...li.childNodes].find((x) => x.nodeType === 1 || x.textContent.trim()); li.classList.toggle('hb', !!f && f.nodeName === 'B'); });
  });
};

customElements.define('punch-part', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const k = this.dataset.part, root = this.attachShadow({ mode: 'open' }); if (window.__keep) window.__keep(root);
    this.style.visibility = 'hidden';                 // until its styles are in
    root.innerHTML = '<link rel="stylesheet" href="' + CSS + '">' + PARTS[k];
    compose(root, k);
    const start = () => {
      if (START[k]) START[k](root); settle(root); if (k === 'app') document.dispatchEvent(new Event('punch-ready'));
    };
    const go = () => { this.style.visibility = ''; follow(root); start(); };
    const l = root.querySelector('link');
    l.addEventListener('load', go, { once: true }); l.addEventListener('error', go, { once: true });
  }
});
})();
