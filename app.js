'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
function reveal(element) {
  element.animate(
    [{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
    {duration:350,easing:'ease-out'}
  );
}

// Navigation
const header = $('header'), toggle = $('#toggle');
function showNav(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.onclick = () => showNav(!header.classList.contains('open'));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) showNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    showNav(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget)) showNav(false);
});
const links = $$('nav a');
function trackSections() {
  header.classList.toggle('scrolled', scrollY > 25);
  const last = innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  const active = last ? links.at(-1) : links.filter(link =>
    $(link.hash).getBoundingClientRect().top <= header.offsetHeight + 75
  ).at(-1);
  links.forEach(link => {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',trackSections,{passive:true});
window.addEventListener('resize',trackSections);

// Animate each section as it first enters the viewport. Elements remain
// visible by default, including when an observer or motion is unavailable.
const entrance = new IntersectionObserver(entries => {
  const groups = new Map();
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    entrance.unobserve(target);
    if (target.matches(':focus-within')) continue;
    const parent = target.parentElement;
    const order = groups.get(parent) || 0;
    groups.set(parent,order+1);
    const photo = target.matches('.split-content > img');
    const frames = photo ? [
      {opacity:.2,clipPath:'inset(7% 3% 7% 3%)'},
      {opacity:1,clipPath:'inset(0% 0% 0% 0%)'}
    ] : [
      {opacity:0,transform:'translateY(26px)'},
      {opacity:1,transform:'translateY(0)'}
    ];
    const animation = target.animate(frames,{
      duration:photo ? 1150 : 830,delay:Math.min(order,4)*85,
      easing:'cubic-bezier(.19,.78,.23,1)',fill:'backwards'
    });
    animation.id = 'entrance';
  }
},{rootMargin:'0px 0px -4% 0px'});
function watchEntrance(selector) {
  $$(selector).forEach(el => entrance.observe(el));
}
watchEntrance('.menu-head, #all-menu, .split-content > img, .copy > *, footer .frame');
document.addEventListener('focusin',e => {
  e.target.getAnimations().filter(a => a.id==='entrance').forEach(a=>a.finish());
});

// Share one timeline between the timer and its progress line.
const slides = [
  ['The Art of','Live Fire.', $('#intro p').textContent,'Explore Menu','Signatures'],
  ['From Gulf','to Grill.','Gulf prawns meet the heat of our oak grill, finished with garlic butter, fresh herbs, and charred lemon.','From the Grill','From the Grill'],
  ['Smoke &','Spirits.','Texas bourbon, a twist of orange, and a curl of oak smoke. Meet the Old Fashioned we pour at Brasa.','View Drinks','Drinks']
];
const home = $('#home'), playback = $('#playback'), intro = $('#intro');
const scenes = $$('.scene');
const period = 6500;
let slide = 0, timer, onScreen = false, enabled = true;
for (const [title,accent,description] of slides.slice(1)) {
  const heading = document.createElement('span');
  const paragraph = document.createElement('span');
  const emphasis = document.createElement('em');
  emphasis.textContent = accent;
  heading.append(title,emphasis);
  paragraph.textContent = description;
  for (const part of [heading,paragraph]) {
    part.className = 'phrase';
    part.setAttribute('aria-hidden','true');
  }
  $('h1').append(heading);
  $('#intro p').append(paragraph);
}
function syncPlayback() {
  const running = enabled && onScreen && !document.hidden &&
    !$('dialog[open]') && !header.classList.contains('open') &&
    !$('.hero-actions a:focus-visible') &&
    !(matchMedia('(hover:hover)').matches && $('.hero-actions:hover'));
  home.classList.toggle('paused', !running);
  playback.classList.toggle('stopped', !enabled);
  playback.setAttribute('aria-label',enabled ? 'Pause slideshow' : 'Play slideshow');
  intro.setAttribute('aria-live',running ? 'off' : 'polite');
  if (running) timer.play();
  else timer.pause();
}
function startTimer() {
  timer?.cancel();
  const fill = ['scaleX(0)','scaleX(1)'];
  timer = $('.progress i').animate({transform:fill},{duration:period,fill:'both'});
  timer.onfinish = () => changeSlide(1);
  syncPlayback();
}
playback.onclick = () => {
  enabled = !enabled;
  syncPlayback();
};
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  syncPlayback();
},{rootMargin:'-90px 0px 0px'}).observe(home);
const overlays = new MutationObserver(syncPlayback);
overlays.observe(header,{attributes:true,attributeFilter:['class']});
$$('dialog').forEach(dialog => overlays.observe(dialog,{attributes:true,attributeFilter:['open']}));
document.addEventListener('visibilitychange',syncPlayback);
for (const type of ['focusin','focusout','pointerenter','pointerleave']) {
  $('.hero-actions').addEventListener(type,()=>requestAnimationFrame(syncPlayback));
}
startTimer();
function changeSlide(step) {
  const previous = slide;
  slide = (slide+step+slides.length)%slides.length;
  scenes.forEach((image,i) => {
    image.classList.toggle('outgoing',i === previous);
    image.classList.toggle('current', i === slide);
    image.setAttribute('aria-hidden',String(i !== slide));
  });
  for (const group of intro.children) {
    const outgoing = group.children[previous], incoming = group.children[slide];
    outgoing.classList.remove('active');
    outgoing.setAttribute('aria-hidden','true');
    incoming.removeAttribute('aria-hidden');
    incoming.classList.add('entering');
    void incoming.offsetWidth;
    incoming.classList.replace('entering','active');
  }
  $('#explore span').textContent = slides[slide][3];
  $('.progress strong').textContent = '0'+(slide+1);
  reveal($('#explore span'));
  startTimer();
}
$('#prev').onclick = () => changeSlide(-1);
$('#next-slide').onclick = () => changeSlide(1);
$('#explore').onclick = () => showMenu(slides[slide][4]);
let touchStart;
$('#home').addEventListener('touchstart',e => { touchStart = e.touches[0]; },{passive:true});
$('#home').addEventListener('touchend',e => {
  if (!touchStart || e.touches.length) return;
  const dx = e.changedTouches[0].clientX-touchStart.clientX;
  const dy = e.changedTouches[0].clientY-touchStart.clientY;
  if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2) changeSlide(dx<0 ? 1 : -1);
  touchStart = null;
},{passive:true});

// Each dish has a name, price, short description, preparation and suggested pairing.
const dishes = {
  burrata:['Blistered Burrata',16,'Cherry tomatoes, basil, extra virgin olive oil','We blister red and gold tomatoes in a hot iron pan. Their warm juices mingle with the cool, creamy center of fresh burrata.','basil'],
  sourdough:['Grilled Sourdough',9,'Cultured butter, wildflower honey, sea salt','Our kitchen bakes this slow-fermented loaf each afternoon. We toast thick slices over oak and serve them with whipped honey butter.','mushrooms'],
  mushrooms:['Wild Mushrooms',15,'Chanterelles, oyster mushrooms, thyme, chives','A cast-iron pan sits directly on the coals until the edges of the mushrooms are crisp. Fresh thyme and chives go in at the last moment.','sourdough'],
  ribeye:['Dry-Aged Ribeye',56,'16 oz prime ribeye, roasted garlic, rosemary','After 35 days of dry aging, we sear this Texas ribeye over post oak and let it rest with rosemary. Squeeze the sweet roasted garlic over each slice.','bourbon'],
  prawns:['Gulf Prawns',32,'Chili-garlic butter, parsley, charred lemon','We split the prawns and grill them in their shells to keep the meat tender. A spoonful of hot chili butter catches in every curve.','paloma'],
  lamb:['Oak-Grilled Lamb',42,'Mint chimichurri, ember-roasted carrots','We rub the chops with garlic before grilling them over high heat. Tangy mint chimichurri cuts through the richness of the lamb.','mushrooms'],
  cheesecake:['Basque Cheesecake',13,'Caramelized figs, local honey','A fiercely hot oven gives this cheesecake its burnished top while the center stays soft. We finish each slice with figs and a drizzle of honey.','basil'],
  tart:['Chocolate Tart',12,'Dark chocolate ganache, cocoa nibs, sea salt','Silky bittersweet ganache fills a crisp cocoa shell. A spoonful of lighter milk chocolate mousse and toasted nibs finish the plate.','bourbon'],
  peach:['Skillet Cobbler',14,'Hill Country peaches, oat crumble, vanilla ice cream','The peaches cook down in their own juices beneath a buttery oat crumble. We serve it hot in the skillet with vanilla bean ice cream.','basil'],
  bourbon:['Brasa Old Fashioned',16,'Texas bourbon, oak smoke, bitters, orange','A brief wash of oak smoke scents the glass. We stir bourbon with bitters and brown sugar, then finish with an orange twist and a cherry.','ribeye'],
  paloma:['Rosemary Paloma',15,'Blanco tequila, pink grapefruit, rosemary, lime','Fresh grapefruit and lime brighten this long, sparkling tequila drink. A light salt rim and a sprig of rosemary bring out the citrus.','prawns'],
  basil:['Golden Hour',10,'Zero proof · Meyer lemon, basil, honey','A bright alcohol-free sour made with fresh basil and fragrant Meyer lemon, shaken with honey and aquafaba for a soft foam.','burrata']
};
const categories = {
  'Signatures':['ribeye','prawns','bourbon'],
  'Starters':['burrata','sourdough','mushrooms'],
  'From the Grill':['ribeye','prawns','lamb'],
  'Desserts':['cheesecake','tart','peach'],
  'Drinks':['bourbon','paloma','basil']
};
const courses = Object.keys(categories).slice(1);
const picture = key => 'assets/'+key+(categories.Signatures.includes(key)?'-menu':'')+'.webp';
const menu = $('#dishes'), expand = $('#all-menu');
for (const category of Object.keys(categories)) {
  const button = document.createElement('button');
  button.textContent = category;
  button.onclick = () => showMenu(category);
  $('#filters').append(button);
}
let selected = 'Signatures';
function showMenu(category) {
  if (category) selected = category;
  $$('#filters button').forEach(button =>
    button.setAttribute('aria-pressed',String(button.textContent === category)));
  $$('#dishes .dish, #dishes h3').forEach(el=>entrance.unobserve(el));
  menu.replaceChildren();
  for (const name of category ? [category] : courses) {
    if (!category) {
      const heading = document.createElement('h3');
      heading.textContent = name;
      menu.append(heading);
    }
    const grid = document.createElement('div');
    grid.className = 'dish-grid';
    for (const key of categories[name]) {
      const [title,price,desc] = dishes[key];
      const item = document.createElement('button');
      item.className = 'dish';
      item.setAttribute('aria-haspopup','dialog');
      item.innerHTML = `<span class="photo"><img src="${picture(key)}" alt="" loading="lazy"></span>
        <span class="dish-heading"><span class="dish-name">${title}</span><span class="price">$${price}</span></span>
        <span class="desc">${desc}</span>`;
      item.onclick = () => showDetail(key);
      grid.append(item);
    }
    menu.append(grid);
  }
  expand.textContent = category ? 'View Full Menu' : 'Show Less';
  expand.setAttribute('aria-expanded',String(!category));
  watchEntrance('#dishes .dish, #dishes h3');
  trackSections();
}
showMenu(selected);
expand.onclick = () => {
  showMenu(expand.getAttribute('aria-expanded') === 'false' ? null : selected);
  $('#menu').scrollIntoView();
  $('#filters button').focus({preventScroll:true});
};

const detail = $('#detail');
function showDetail(key) {
  const [name,price,desc,story,pairing] = dishes[key];
  $('#dish-title').textContent = name;
  $('#dish-kind').textContent = courses.find(c => categories[c].includes(key))+' · $'+price;
  $('#dish-image').src = picture(key);
  $('#dish-image').alt = name;
  $('#dish-text').textContent = story;
  $('#pair').textContent = dishes[pairing][0];
  $('#pair').onclick = () => showDetail(pairing);
  if (!detail.open) detail.showModal();
  else reveal($('#detail .panel'));
  detail.scrollTop = 0;
}
for (const dialog of $$('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
}

// Sample reservation, entirely in memory. Last seating is an hour before closing.
const booking = $('#booking'), form = $('#reservation'), date = $('#date'), time = $('#time');
for(let count = 1;count <= 8;count++) $('#guests').add(new Option(count+(count===1?' guest':' guests'),count));
function austinNow() {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const {year,month,day,hour,minute} = Object.fromEntries(parts.map(p=>[p.type,p.value]));
  return {day:year+'-'+month+'-'+day, minutes:hour*60+Number(minute)};
}
const dayOfWeek = value => new Date(value+'T12:00:00Z').getUTCDay();
function shift(value,days) {
  const stamp = Date.parse(value+'T12:00:00Z')+days*86400000;
  return new Date(stamp).toISOString().slice(0,10);
}
function loadTimes() {
  const now = austinNow(), day = dayOfWeek(date.value);
  const previous = time.value;
  date.min = now.day;
  time.replaceChildren();
  let message = '';
  if (!date.value || !date.validity.valid) message = 'Please select today or a future date.';
  else if (day===1) message = 'We’re closed on Mondays. Please choose another day.';
  else {
    const last = (day===0 ? 20 : [5,6].includes(day) ? 22 : 21)*60;
    for (let t=17*60;t<=last;t+=30) {
      if (date.value === now.day && t<=now.minutes) continue;
      const label = Math.floor(t/60-12)+(t%60 ? ':30' : ':00')+' PM';
      time.add(new Option(label,label));
    }
    if (!time.length) message = 'Dinner service is fully seated for today. Please choose another date.';
  }
  $('#alert').textContent = message;
  time.disabled = !!message;
  form.querySelector('button').disabled = !!message;
  if (message) time.add(new Option('Unavailable',''));
  else if ([...time.options].some(option=>option.value===previous)) time.value = previous;
}
date.oninput = loadTimes;
for (const button of $$('[data-book]')) {
  button.onclick = () => {
    showNav(false);
    form.reset();
    form.hidden = false;
    $('#result').hidden = true;
    $('#book-title').innerHTML = 'Reserve a <em>Table</em>';
    $('#guests').value = '2';
    date.value = austinNow().day;
    time.replaceChildren();
    loadTimes();
    while (time.disabled) {
      date.value = shift(date.value,1);
      loadTimes();
    }
    booking.showModal();
    booking.scrollTop = 0;
  };
}
form.onsubmit = e => {
  e.preventDefault();
  const requested = time.value;
  loadTimes();
  if (time.disabled) return;
  if (time.value !== requested) {
    $('#alert').textContent = 'That time has passed. Please select a new time.';
    return;
  }
  const when = new Date(date.value+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
  $('#summary').textContent = $('#name').value.trim()+', your sample reservation is for '+$('#guests').selectedOptions[0].text+' on '+when+' at '+time.value+' in East Austin.';
  form.hidden = true;
  $('#result').hidden = false;
  $('#book-title').innerHTML = 'Demo <em>confirmed.</em>';
  $('#done').focus();
};
booking.onclose = () => form.reset();
$('#done').onclick = () => booking.close();
