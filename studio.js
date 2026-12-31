const $ = id => document.getElementById(id);
const {mark, presets} = Formpress;
const controls = [
  ['count', 'Repetitions', 3, 48, ''],
  ['hole', 'Opening', 0, 100, '%'],
  ['width', 'Weight', 8, 92, '%'],
  ['twist', 'Twist', -85, 85, '°'],
  ['angle', 'Rotation', -180, 180, '°']
];
let choice = 0;
const start = {ink: '#17142b', paper: '#b6a3ff', transparent: false};
const state = {...start, ...presets[choice]};
let timer;
function notify(text) {
  $('status').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => $('status').textContent = '', 2000);
}

function draw() {
  $('art').innerHTML = mark({...state, transparent: true});
  $('sheet').style.background = state.paper;
  $('sheet').style.color = state.ink;
  $('style').value = state.style;
  for (const [id,,,,unit] of controls) {
    $(id).value = state[id];
    $(id+'Out').value = state[id] + unit;
  }
  for (const id of ['ink', 'paper']) {
    $(id).value = state[id];
    $(id+'Code').value = state[id];
  }
  $('transparent').checked = state.transparent;
  [...$('presets').children].forEach((el, i) => {
    const matches = Object.keys(presets[i]).every(k => state[k] === presets[i][k]);
    el.setAttribute('aria-pressed', matches);
  });
}

for (const name of new Set(presets.map(p => p.style))) $('style').add(new Option(name,name));
$('style').onchange = e => {state.style = e.target.value; draw()};
for (const [id, label, min, max] of controls) {
  const box = document.createElement('label');
  box.htmlFor = id;
  box.innerHTML = '<span class="row">'+label+'<output id="'+id+'Out" for="'+id+'"></output></span>' +
    '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'">';
  $('sliders').append(box);
  $(id).oninput = e => {state[id] = +e.target.value; draw()};
}
presets.forEach((preset, i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', preset.style+' · '+preset.count+' repeats');
  button.innerHTML = mark({...preset, transparent:true});
  button.onclick = () => {choice = i; Object.assign(state, preset); draw()};
  $('presets').append(button);
});
for (const id of ['ink','paper']) $(id).oninput = e => {state[id] = e.target.value; draw()};
$('swap').onclick = () => {[state.paper, state.ink] = [state.ink, state.paper]; draw()};
$('transparent').onchange = e => state.transparent = e.target.checked;
$('reset').onclick = () => {Object.assign(state, start, presets[choice]); draw()};
$('random').onclick = () => {
  const rand = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  Object.assign(state, presets[rand(0, presets.length-1)], {
    count: rand(5, 28), twist: rand(-55, 55), width: rand(20, 66), hole: rand(5, 76)
  });
  draw();
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([mark(state)], {type:'image/svg+xml'}));
  a.download = 'formpress-'+state.style.toLowerCase()+'.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$('copy').onclick = async () => {
  const svg = mark(state);
  try {await navigator.clipboard.writeText(svg); notify('SVG copied')}
  catch {
    const area = $('manual').querySelector('textarea');
    area.value = svg;
    $('manual').showModal();
    area.select();
  }
};
draw();
