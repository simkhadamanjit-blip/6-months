const startDate = new Date(2026, 5, 28, 21, 17, 0);
const counter = document.getElementById('togetherCounter');
function updateCounter() {
  const diff = Math.max(0, Date.now() - startDate.getTime());
  const seconds = Math.floor(diff / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  counter.textContent = `${days} days · ${hours} hours · ${minutes} min · ${secs} sec`;
}
updateCounter(); setInterval(updateCounter, 1000);

const song = document.getElementById('ourSong');
const musicToggle = document.getElementById('musicToggle');
musicToggle.addEventListener('click', async () => {
  if (song.paused) {
    try { await song.play(); musicToggle.classList.add('playing'); musicToggle.innerHTML = '♫ <span>Pause our song</span>'; }
    catch { musicToggle.innerHTML = '♫ <span>Tap to play</span>'; }
  } else {
    song.pause(); musicToggle.classList.remove('playing'); musicToggle.innerHTML = '♫ <span>Play our song</span>';
  }
});

const photos = [
  {src:'images/photo1.webp', caption:'Our city, our night'},
  {src:'images/photo2.webp', caption:'A little bit of silly, a lot of us'},
  {src:'images/photo3.webp', caption:'Dressed up, side by side'},
  {src:'images/photo4.webp', caption:'Where it all began — our first photo'}
];
let photoIndex = 0;
const galleryPhoto = document.getElementById('galleryPhoto');
const photoCaption = document.getElementById('photoCaption');
const photoCount = document.getElementById('photoCount');
const photoDots = document.getElementById('photoDots');
function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  galleryPhoto.style.opacity = '0';
  setTimeout(() => {
    galleryPhoto.src = photos[photoIndex].src;
    photoCaption.textContent = photos[photoIndex].caption;
    photoCount.textContent = `${String(photoIndex+1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;
    galleryPhoto.style.opacity = '1';
  }, 130);
  [...photoDots.children].forEach((dot,i)=>dot.classList.toggle('active',i===photoIndex));
}
photos.forEach((_,i)=>{
  const dot=document.createElement('button'); dot.setAttribute('aria-label',`Show photo ${i+1}`);
  dot.addEventListener('click',()=>showPhoto(i)); photoDots.appendChild(dot);
});
document.getElementById('prevPhoto').addEventListener('click',()=>showPhoto(photoIndex-1));
document.getElementById('nextPhoto').addEventListener('click',()=>showPhoto(photoIndex+1));
let touchStart=0;
galleryPhoto.addEventListener('touchstart',e=>touchStart=e.changedTouches[0].screenX,{passive:true});
galleryPhoto.addEventListener('touchend',e=>{const delta=e.changedTouches[0].screenX-touchStart;if(Math.abs(delta)>40)showPhoto(photoIndex+(delta<0?1:-1));},{passive:true});
galleryPhoto.style.transition='opacity .25s ease';
showPhoto(0);

document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('nav').classList.toggle('open'));
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav').classList.remove('open')));

const quiz = [
  {q:'Where did our story start becoming ours?',a:['Kamal Pokhari','A movie theatre','A coffee shop'],correct:0,why:'Kamal Pokhari and that first dance. A little fate, maybe? ♡'},
  {q:'Which day do our college breaks line up?',a:['Monday','Thursday','Saturday'],correct:1,why:'Thursdays became a little more special. ♡'},
  {q:'What flower is your favourite?',a:['Rose','Tulip','Sunflower'],correct:2,why:'A sunflower for my sunshine. 🌻'}
];
let qIndex=0, answered=false;
const qTitle=document.getElementById('quizQuestion'), qAnswers=document.getElementById('quizAnswers');
const qProgress=document.getElementById('quizProgress'), qFeedback=document.getElementById('quizFeedback'), qNext=document.getElementById('quizNext');
function renderQuiz(){
  answered=false; const q=quiz[qIndex]; qProgress.textContent=`QUESTION ${qIndex+1} OF ${quiz.length}`;
  qTitle.textContent=q.q; qFeedback.textContent=''; qNext.hidden=true; qNext.textContent=qIndex===quiz.length-1?'Play again ↻':'Next question →'; qAnswers.innerHTML='';
  q.a.forEach((answer,i)=>{const b=document.createElement('button');b.textContent=answer;b.addEventListener('click',()=>{
    if(answered)return;answered=true;[...qAnswers.children].forEach((btn,j)=>{btn.disabled=true;if(j===q.correct)btn.classList.add('correct');});
    if(i!==q.correct)b.classList.add('wrong');
    qFeedback.textContent=i===q.correct?q.why:'Not quite — but you still get unlimited love points. ♡';
    qNext.hidden=false;
  });qAnswers.appendChild(b);});
}
qNext.addEventListener('click',()=>{if(qIndex===quiz.length-1)qIndex=0;else qIndex++;renderQuiz();});
renderQuiz();

// Gentle reveal as sections enter view.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.section-heading,.story-card,.photo-frame,.letter,.dream-list,.quiz-card,.final-note')
    .forEach(el => { el.classList.add('reveal'); revealObserver.observe(el); });
}


// Little rotating notes
const littleNotes = [
  'You make ordinary moments feel worth remembering. ♡',
  'I hope you always know how appreciated you are.',
  'Some of my favourite memories are the simplest ones with you.',
  "Here's to more walks, more laughs, and more tiny adventures.", 
  'If this page could keep one thing, it would keep all our happy little moments.',
  'You deserve kindness, laughter, and a hundred reasons to smile. ♡'
];
let noteIndex = 0;
const dailyNote = document.getElementById('dailyNote');
document.getElementById('newNote')?.addEventListener('click', () => {
  noteIndex = (noteIndex + 1) % littleNotes.length;
  dailyNote.textContent = littleNotes[noteIndex];
});

// Memory match game
const memoryGrid = document.getElementById('memoryGrid');
const memoryStatus = document.getElementById('memoryStatus');
const memoryFaces = {a:'🌷', b:'🌙', c:'🧸', d:'💌'};
let memoryFirst = null, memoryLock = false, memoryPairs = 0, memoryMoves = 0;
function shuffleMemory() {
  const cards = [...memoryGrid.children];
  const values = ['a','b','c','d','a','b','c','d'];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  memoryFirst = null; memoryLock = false; memoryPairs = 0; memoryMoves = 0;
  cards.forEach((card, i) => {
    card.dataset.pair = values[i];
    card.textContent = '♡';
    card.className = 'memory-card';
    card.disabled = false;
  });
  memoryStatus.textContent = 'Pairs found: 0 / 4 · Moves: 0';
}
memoryGrid?.addEventListener('click', (event) => {
  const card = event.target.closest('.memory-card');
  if (!card || memoryLock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  card.classList.add('flipped');
  card.textContent = memoryFaces[card.dataset.pair];
  if (!memoryFirst) { memoryFirst = card; return; }
  memoryMoves++;
  if (memoryFirst.dataset.pair === card.dataset.pair) {
    memoryFirst.classList.add('matched'); card.classList.add('matched');
    memoryFirst.disabled = true; card.disabled = true;
    memoryPairs++; memoryFirst = null;
    memoryStatus.textContent = `Pairs found: ${memoryPairs} / 4 · Moves: ${memoryMoves}`;
    if (memoryPairs === 4) memoryStatus.textContent = `You found them all in ${memoryMoves} moves! ♡`;
  } else {
    memoryLock = true;
    const first = memoryFirst;
    memoryFirst = null;
    memoryStatus.textContent = `Pairs found: ${memoryPairs} / 4 · Moves: ${memoryMoves}`;
    setTimeout(() => {
      first.classList.remove('flipped'); card.classList.remove('flipped');
      first.textContent = '♡'; card.textContent = '♡'; memoryLock = false;
    }, 750);
  }
});
document.getElementById('resetMemory')?.addEventListener('click', shuffleMemory);
shuffleMemory();

// Timed heart-catching game
const heartArena = document.getElementById('heartArena');
const floatingHeart = document.getElementById('floatingHeart');
const heartTime = document.getElementById('heartTime');
const heartScore = document.getElementById('heartScore');
const heartStatus = document.getElementById('heartStatus');
const startHeartGame = document.getElementById('startHeartGame');
let heartRemaining = 15, caughtHearts = 0, heartInterval = null, heartGameActive = false;
function moveHeart() {
  const maxX = Math.max(0, heartArena.clientWidth - 48);
  const maxY = Math.max(0, heartArena.clientHeight - 52);
  floatingHeart.style.left = `${Math.random() * maxX}px`;
  floatingHeart.style.top = `${Math.random() * maxY}px`;
}
function endHeartGame() {
  heartGameActive = false; clearInterval(heartInterval);
  floatingHeart.hidden = true;
  startHeartGame.textContent = 'Play again ↻';
  heartStatus.textContent = `Time's up! You caught ${caughtHearts} hearts. Sending you a pocketful of them. ♡`;
}
startHeartGame?.addEventListener('click', () => {
  clearInterval(heartInterval);
  heartRemaining = 15; caughtHearts = 0; heartGameActive = true;
  heartTime.textContent = heartRemaining; heartScore.textContent = caughtHearts;
  heartStatus.textContent = ''; startHeartGame.textContent = 'Game in progress…';
  document.getElementById('arenaHint').hidden = true;
  floatingHeart.hidden = false; moveHeart();
  heartInterval = setInterval(() => {
    heartRemaining--; heartTime.textContent = heartRemaining;
    if (heartRemaining <= 0) endHeartGame();
  }, 1000);
});
floatingHeart?.addEventListener('click', () => {
  if (!heartGameActive) return;
  caughtHearts++; heartScore.textContent = caughtHearts; moveHeart();
});
