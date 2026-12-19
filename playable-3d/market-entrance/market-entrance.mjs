const choices = [
  ['mara', 'Juniper’s Kitchen', 'Watch the crowd and help Mara through the rush. Earn $18 in practice pay.'],
  ['archon', 'Careers Archon', 'Compete for territory by pitching a plan to solve a workplace problem.'],
  ['notes', 'Notes', 'Explore examples and check your understanding.'],
  ['portfolio', 'Initiative Portfolio', 'Record times you’ve shown initiative anywhere in your life. Build confidence, see what you’ve learnt and collect real examples for interviews.']
];

const marketImage = new URL('./market-trial.jpg', import.meta.url);
const maraPortrait = new URL('./mara-portrait.png', import.meta.url);

export function mountMarketEntrance(container, { routes, onClose, portfolioHref, stage = 'initiative', onBack, onStart }) {
  const isMara = stage === 'mara';
  const document = container.ownerDocument;
  const spread = document.createElement('div');
  spread.className = 'ce-market-entrance';
  spread.dataset.marketStage = isMara ? 'mara' : 'initiative';
  spread.innerHTML = `
    <section class="ce-market-picklist" aria-labelledby="market-dialog-title">
      <h2 id="market-dialog-title" tabindex="-1">Night Markets</h2>
      <h3>${isMara ? 'Your next move' : 'Choose how to explore initiative'}</h3>
      <div class="ce-market-routes"></div>
      <button class="ce-market-leave" type="button">${isMara ? 'Back to Initiative options' : 'Back to the Market'}</button>
    </section>
    <section class="ce-market-guide" aria-labelledby="ce-initiative-title">
      <header class="ce-market-masthead">
        
        <h3 id="ce-initiative-title">${isMara ? 'Mara’s dinner rush' : 'Initiative'}</h3>
        <p>${isMara ? 'Watch the queue, then suggest one change to Mara.' : 'Initiative means noticing a need, thinking of a better way and acting proactively. Believe your idea can help: use self-motivation and good judgement, communicate appropriately, and check with the right person when a change affects others or goes beyond your role.'}</p>
        ${isMara ? '' : '<p><strong>Small, thoughtful changes can build confidence, trust, opportunities and a sense of fulfilment.</strong></p>'}
      </header>
      <figure class="ce-market-hero">
        <div class="ce-market-scene">
          <img class="ce-market-trial" width="1280" height="720" alt="Customers approach Juniper’s Kitchen as Mara’s crew trials separate signs for ordering and pickup.">
        </div>
        <figcaption>
          <img class="ce-market-mara" width="400" height="400" alt="">
          <div>
            <h4>The dinner rush is here</h4>
            <p>Prepaid customers are joining the walk-up queue. What could you do before the line gets longer?</p>
          </div>
        </figcaption>
      </figure>
      ${isMara ? `
      <section class="ce-market-first-step" aria-labelledby="ce-market-first-step-title">
        <h4 id="ce-market-first-step-title">How would you help Mara?</h4>
        <ol role="list">
          <li><strong>Notice a need</strong><span>Who is waiting in the wrong line?</span></li>
          <li><strong>Believe change is possible</strong><span>What small change could help people find pickup?</span></li>
          <li><strong>Back your contribution</strong><span>What idea could you bring to the crew?</span></li>
          <li><strong>Communicate with care</strong><span>Listen to customers, then explain your idea to Mara.</span></li>
          <li><strong>Take the first step</strong><span>Agree on a small trial with Mara. Check what changes.</span></li>
        </ol>
      </section>
      ` : ''}
      <div class="ce-market-content">
        <section aria-labelledby="ce-initiative-ways">
          <h4 id="ce-initiative-ways">Five ways to show initiative</h4>
          <ol class="ce-market-ways" role="list">
            <li><strong>Being proactive</strong>Spot the mixed queue and check what arriving customers need.</li>
            <li><strong>Identifying ways to improve current work practices</strong>Suggest trying a prepaid pickup sign where customers can see it.</li>
            <li><strong>Vocalising your opinions</strong>Tell Mara why the queue is confusing, share your idea and listen.</li>
            <li><strong>Helping fellow workers</strong>Offer to restock bags while Sam packs orders.</li>
            <li><strong>Seeking more responsibilities</strong>Ask Mara to show you how to run pickup, then offer to take a turn.</li>
          </ol>
        </section>
        <section class="ce-market-benefits" aria-labelledby="ce-initiative-benefits">
          <h4 id="ce-initiative-benefits">Why initiative helps</h4>
          <ul role="list">
            <li><strong>Empowerment and recognition</strong> Mara gives you a say in the trial and acknowledges your contribution.</li>
            <li><strong>Efficiency</strong> Clear signs can cut waiting time and free the crew to pack and serve orders.</li>
            <li><strong>Work opportunities</strong> A useful contribution can open chances for training, new duties and more fulfilling work over time.</li>
          </ul>
        </section>
      </div>
      <p class="ce-market-evidence"><strong>For your portfolio</strong> What did you notice, what did you do, and what changed?</p>
    </section>`;
  spread.querySelector('.ce-market-trial').src = marketImage.href;
  spread.querySelector('.ce-market-mara').src = maraPortrait.href;
  const list = spread.querySelector('.ce-market-routes');
  for (const [id, label, description] of choices) {
    if (isMara && id !== 'mara') continue;
    const isLink = id === 'portfolio' && portfolioHref;
    const choice = document.createElement(isLink ? 'a' : 'button');
    choice.className = 'ce-market-choice';
    choice.dataset.marketRoute = id;
    if (isLink) {
      const base = new URL(container.ownerDocument.baseURI);
      const target = new URL(portfolioHref, base);
      if (target.origin !== base.origin || target.pathname !== new URL('../dashboards/student.html', base).pathname) throw new TypeError('Portfolio opener requires the same-origin Career Empire dashboard');
      choice.href = target.href;
      choice.target = '_blank';
      choice.rel = 'opener';
    } else {
      choice.type = 'button';
      choice.addEventListener('click', id === 'mara' && isMara ? onStart : routes[id]);
    }
    const title = document.createElement('strong');
    title.textContent = id === 'archon' && routes.archonAvailable !== true ? 'Archon Game — coming soon' : id === 'mara' && isMara ? 'Meet Mara' : label;
    const detail = document.createElement('span');
    detail.textContent = id === 'archon' && routes.archonAvailable !== true ? 'Online matches are not available yet. Check availability or return to the Market.' : id === 'mara' && isMara ? 'Explore the Markets and meet Mara at Juniper’s Kitchen.' : description;
    choice.append(title, detail);
    list.append(choice);
  }
  spread.querySelector('.ce-market-leave').addEventListener('click', isMara ? onBack : onClose);
  const guide = spread.querySelector('.ce-market-guide');
  const pick = spread.querySelector('.ce-market-picklist');
  const style = document.createElement('style');
  style.textContent = `
  .ce-market-entrance[data-market-stage="initiative"]{display:block}
  .ce-market-entrance .ce-hub{padding:clamp(10px,2vh,22px)}
  .ce-hub .ce-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
  .ce-market-entrance .ce-hub h2{margin:0;font-size:clamp(24px,4vh,42px)}
  .ce-hub .ce-market-routes{grid-template-columns:repeat(2,minmax(0,1fr));margin:.65rem 0 0;gap:clamp(8px,1.6vh,18px)}
  .ce-market-entrance .ce-hub .ce-market-choice{display:flex;flex-direction:column;padding:0 0 .55rem;overflow:hidden;border:1.5px solid #bc8b32;border-radius:12px;line-height:1.25}
  .ce-hub .ce-market-choice::after{content:none}
  .ce-hub .ce-market-choice>strong{width:100%;font-weight:800}
  .ce-hub .ce-market-choice>strong::after{content:"→";float:right;font-size:1.2em;line-height:1}
  .ce-hub .ce-market-choice:is(:hover,:focus-visible){box-shadow:0 3px 10px #68430a33;border-color:#986219}
  @media(prefers-reduced-motion:no-preference){.ce-hub .ce-market-choice{transition:transform .16s}.ce-hub .ce-market-choice:hover{transform:translateY(-2px)}}
  .ce-hub .ce-top{margin-bottom:.4rem}
  .ce-hub .ce-top h2{font-size:clamp(28px,5.5vh,54px)}
  .ce-hub .ce-art.notes{background:#b6d4ca}
  .ce-hub .ce-art.notes{container-type:size}
  .ce-hub .ce-art.notes>div{max-height:37.94cqw}
  .ce-hub .ce-market-choice>strong,.ce-hub .ce-market-choice>span{padding:0 .85rem}
  .ce-hub .ce-market-choice>strong{margin-top:.45rem;color:#17493e;font-size:1.08rem}
  .ce-hub .ce-art{width:100%;height:clamp(85px,min(22vh,14vw),235px);display:flex;align-items:center;justify-content:center;background:#f7e9c5;overflow:hidden}
  .ce-art img{height:100%;width:100%;object-fit:cover}
  .ce-art.archon{background:#102f32}.ce-art.archon img{object-fit:contain}
  .ce-art.portfolio{background:radial-gradient(#fffdf0,#dae9d9)}
  .ce-art.portfolio img{width:18%;object-fit:contain;filter:drop-shadow(0 5px 4px #17383025)}
  .ce-market-guide details summary{cursor:pointer;padding:.7rem 1rem;color:#205648;font-weight:bold}
  @media(max-width:620px){.ce-hub .ce-market-routes{grid-template-columns:1fr}.ce-hub .ce-art{height:26vw}.ce-hub .ce-top{flex-wrap:wrap}}
  `;
  spread.append(style);
  if (!isMara) {
    guide.remove();
    pick.classList.add('ce-hub');
    const top = document.createElement('div');
    top.className='ce-top';
    const staff=document.createElement('a');
    staff.href=new URL('../../auth/teacher-login.html?lesson=markets',import.meta.url).href;
    staff.textContent='🔒 Teacher Resources';
    staff.target='_blank';staff.rel='noopener';
    staff.style.cssText='margin-left:auto;display:inline-flex;align-items:center;background:#102343;color:#fff5d4;padding:8px 12px;font:600 15px/1.3 system-ui;border-radius:12px;text-decoration:underline;text-underline-offset:3px';
    top.append(pick.querySelector('h2'),staff,pick.querySelector('.ce-market-leave'));
    pick.prepend(top);
    pick.querySelector('h3').textContent='Initiative means spotting a need and taking a useful first step. Where will you start?';
    const art = {
      mara:[marketImage.href],
      archon:[new URL('../../modules/archon-careers/hosted/art/rivalry-gate.jpg',import.meta.url).href],
      notes:[],
      portfolio:['being-proactive','improving-work-practices','vocalising-opinions','helping-fellow-workers','seeking-more-responsibilities'].map(name=>new URL('../../Assets/employability-logos/initiative/'+name+'.png',import.meta.url).href)
    };
    for(const card of list.children){
      const id=card.dataset.marketRoute;
      const visual=document.createElement('div');
      visual.className='ce-art '+id;
      visual.setAttribute('aria-hidden','true');
      for(const src of art[id]){
        const img=document.createElement('img');
        img.alt='';img.src=src;visual.append(img);
      }
      if(id==='notes'){
        // Frame only the illustration on the approved sheet. All labels remain live text.
        const frame=document.createElement('div');
        frame.style.cssText='height:100%;aspect-ratio:680/258;flex:none;background-repeat:no-repeat;background-size:233.235294% auto;background-position:10.375276% 75.20436%';
        frame.style.backgroundImage='url("'+new URL('./market-art-sheet.png',import.meta.url).href+'")';
        visual.append(frame);
      }
      card.prepend(visual);
    }
  } else {
    const tips=document.createElement('details');
    tips.innerHTML='<summary>Need an idea? See examples of initiative</summary>';
    tips.append(...guide.querySelectorAll('.ce-market-first-step,.ce-market-content,.ce-market-evidence'));
    guide.append(tips);
  }
  container.replaceChildren(spread);
  return spread.querySelector('#market-dialog-title');
}
