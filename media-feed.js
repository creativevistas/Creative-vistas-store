/* Reads only media files hosted on this website. */
(function(){
  'use strict';
  const feed=document.querySelector('[data-owned-feed]');
  if(!feed)return;
  const grid=feed.querySelector('.owned-feed-grid');
  const more=feed.querySelector('.owned-feed-more');
  const pageSize=9;
  let posts=[],shown=0;
  const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el;};
  function localURL(value){
    if(typeof value!=='string'||!value.trim())return null;
    try{const url=new URL(value,document.baseURI);return url.origin===location.origin&&['https:','http:'].includes(url.protocol)?url.href:null;}catch(_){return null;}
  }
  function formatDate(value){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return '';
    const date=new Date(value+'T12:00:00Z');
    return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date):'';
  }
  function render(post){
    const card=make('article','owned-feed-card');
    const media=make('div','owned-feed-media');
    let item;
    if(post.type==='video'){
      item=make('video');item.controls=true;item.playsInline=true;item.preload='none';
      item.setAttribute('aria-label',post.alt||post.title||'Video');
      const poster=localURL(post.poster);if(poster)item.poster=poster;
      item.addEventListener('play',()=>{grid.querySelectorAll('video').forEach(v=>{if(v!==item)v.pause();});});
    }else{
      item=make('img');item.alt=post.alt||post.title||'Gallery photo';item.loading='lazy';item.decoding='async';
    }
    item.addEventListener('error',()=>{media.replaceChildren(make('p','owned-feed-error','This media is temporarily unavailable.'));},{once:true});
    item.src=localURL(post.file);media.append(item);card.append(media);
    if(post.date||post.caption||post.title){
      const copy=make('div','owned-feed-card-copy');
      const dateLabel=formatDate(post.date);
      if(dateLabel){const time=make('time','owned-feed-date',dateLabel);time.dateTime=post.date;copy.append(time);}
      if(post.title){const h=make('p','owned-feed-caption');h.append(make('strong','',post.title));copy.append(h);}
      if(post.caption)copy.append(make('p','owned-feed-caption',post.caption));
      card.append(copy);
    }
    return card;
  }
  function appendNext(){
    const next=posts.slice(shown,shown+pageSize);grid.append(...next.map(render));shown+=next.length;more.hidden=shown>=posts.length;
  }
  function featuredAutoplay(){
    if(feed.dataset.autoplay!=='true'||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const video=grid.querySelector('video');if(!video)return;
    video.muted=true;let started=false;
    const observer=new IntersectionObserver(entries=>{
      if(entries[0]?.isIntersecting&&!document.hidden&&!started&&!Array.from(grid.querySelectorAll('video')).some(v=>v!==video&&!v.paused)){started=true;video.play().catch(()=>{});}
      else if(!entries[0]?.isIntersecting&&!video.paused){video.pause();}
    },{threshold:0.45});
    observer.observe(video);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)grid.querySelectorAll('video').forEach(v=>v.pause());});
  }
  more.addEventListener('click',appendNext);
  fetch(feed.dataset.ownedFeed,{cache:'no-cache'})
    .then(r=>{if(!r.ok)throw Error('Media feed unavailable');return r.json();})
    .then(data=>{
      if(!Array.isArray(data.posts))throw Error('Invalid media feed');
      posts=data.posts.filter(post=>post&&['video','image'].includes(post.type)&&localURL(post.file));
      if(!posts.length){grid.replaceChildren(make('p','owned-feed-empty',feed.dataset.empty||'New videos coming soon.'));return;}
      grid.replaceChildren();appendNext();featuredAutoplay();
    })
    .catch(()=>{if(!grid.querySelector('.owned-feed-card'))grid.replaceChildren(make('p','owned-feed-empty','Media feed is temporarily unavailable. Please check back soon.'));});
})();
