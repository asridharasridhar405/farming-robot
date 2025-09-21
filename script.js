// --- Header Year ---
document.getElementById('year').textContent = new Date().getFullYear();

// --- Menu Toggle ---
const menuToggle = document.getElementById('menuToggle');
menuToggle?.addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  if(!nav) return;
  nav.style.display = (nav.style.display === 'flex') ? 'none' : 'flex';
});

// --- Smooth Scrolling ---
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const href = a.getAttribute('href');
    if(href && href.startsWith('#')){
      e.preventDefault();
      const el = document.querySelector(href);
      if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

// --- Sensor Simulator ---
let simInterval = null;
const startBtn = document.getElementById('startSim');
const stopBtn = document.getElementById('stopSim');
const resetBtn = document.getElementById('resetSim');

const moistureEl = document.getElementById('moistureVal');
const tempEl = document.getElementById('tempVal');
const phEl = document.getElementById('phVal');
const ecEl = document.getElementById('ecVal');

const ctx = document.getElementById('sensorChart').getContext('2d');
const sensorData = {
  labels: [],
  datasets: [
    { label:'Moisture (%)', data:[], tension:0.3, borderWidth:2, fill:false },
    { label:'Temp (°C)', data:[], tension:0.3, borderWidth:2, fill:false },
    { label:'pH', data:[], tension:0.3, borderWidth:2, fill:false },
    { label:'EC (dS/m)', data:[], tension:0.3, borderWidth:2, fill:false }
  ]
};
const sensorChart = new Chart(ctx, {
  type:'line',
  data: sensorData,
  options:{
    responsive:true,
    plugins:{legend:{position:'bottom'}},
    scales:{ y:{beginAtZero:false}}
  }
});

function randBetween(min,max,dec=0){
  const val = Math.random()*(max-min)+min;
  return Number(val.toFixed(dec));
}
function pushSample(){
  const now = new Date();
  const label = now.toLocaleTimeString();
  if(sensorData.labels.length>20){
    sensorData.labels.shift();
    sensorData.datasets.forEach(ds=>ds.data.shift());
  }
  const moisture = randBetween(18,72,1);
  const temp = randBetween(12,36,1);
  const ph = randBetween(5.2,7.8,2);
  const ec = randBetween(0.2,2.5,2);

  sensorData.labels.push(label);
  sensorData.datasets[0].data.push(moisture);
  sensorData.datasets[1].data.push(temp);
  sensorData.datasets[2].data.push(ph);
  sensorData.datasets[3].data.push(ec);

  moistureEl.textContent = moisture + ' %';
  tempEl.textContent = temp + ' °C';
  phEl.textContent = ph;
  ecEl.textContent = ec + ' dS/m';
  sensorChart.update();
}

startBtn?.addEventListener('click', ()=>{
  if(simInterval) return;
  pushSample();
  simInterval = setInterval(pushSample, 2000);
});
stopBtn?.addEventListener('click', ()=>{
  if(simInterval) clearInterval(simInterval);
  simInterval = null;
});
resetBtn?.addEventListener('click', ()=>{
  sensorData.labels = [];
  sensorData.datasets.forEach(ds=>ds.data = []);
  moistureEl.textContent = '— %';
  tempEl.textContent = '— °C';
  phEl.textContent = '—';
  ecEl.textContent = '— dS/m';
  sensorChart.update();
});

// --- Image Upload + Analysis ---
const imageInput = document.getElementById("imageInput");
const previewImg = document.getElementById("previewImg");
const analyzeBtn = document.getElementById("analyzeBtn");
const resultText = document.getElementById("analysisText");

let uploadedImg = null;

imageInput?.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    previewImg.src = ev.target.result;
    previewImg.style.display = "block";
    uploadedImg = ev.target.result;
  };
  reader.readAsDataURL(file);
});

analyzeBtn?.addEventListener("click", () => {
  if (!uploadedImg) {
    resultText.textContent = "Please upload an image first.";
    return;
  }

  const fname = imageInput.files[0]?.name.toLowerCase() || "";
  if (fname.includes("soil")) {
    resultText.innerHTML = `
      <b>Soil Analysis:</b><br>
      • Texture: Loamy<br>
      • Moisture: ~42%<br>
      • pH: 6.8 (slightly acidic)<br>
      • Nutrients: Balanced (NPK adequate)<br>
      ✅ Suitable for most crops
    `;
  } else if (fname.includes("leaf")) {
    resultText.innerHTML = `
      <b>Leaf Analysis:</b><br>
      • Detected: <span style="color:red">Possible fungal infection</span><br>
      • Symptoms: Yellow patches, dark spots<br>
      • Suggested Action: Apply fungicide, monitor spread<br>
    `;
  } else {
    resultText.innerHTML = `
      <b>General Analysis:</b><br>
      Could not determine automatically.<br>
      Try naming file as "soil_xxx.jpg" or "leaf_xxx.jpg" to simulate detection.
    `;
  }
});