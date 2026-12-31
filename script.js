/* ===== المان‌ها ===== */
const text = document.getElementById("text");
const image = document.getElementById("image");
const preview = document.getElementById("imagePreview");
const bgColorPicker = document.getElementById("bgColorPicker");
const fontColor = document.getElementById("fontColor");
const fontFamily = document.getElementById("fontFamily");
let diaries = JSON.parse(localStorage.getItem("diaries")||"[]");
let editIndex = localStorage.getItem("editIndex")!==null?Number(localStorage.getItem("editIndex")):null;
let audioData=null;
let mediaRecorder=null,audioChunks=[],audioStream=null;
let imagesData=[];

/* ===== ستاره‌ها ===== */
function createStars(count=50){
  const container=document.getElementById("stars");
  for(let i=0;i<count;i++){
    const star=document.createElement("div");
    star.className="star";
    star.style.top=Math.random()*100+"%";
    star.style.left=Math.random()*100+"%";
    const size=Math.random()*6+3;
    star.style.width=star.style.height=size+"px";
    container.appendChild(star);
  }
}
createStars();

/* ===== هدایت صفحات ===== */
function openMemories() { 
  window.location.href = "memories.html"; 
}

// دکمه موسیقی: باز کردن پوشه music-player/index.html
function goMusic() {
  window.location.href = "music-player/index.html";
}

// دکمه خروج: باز کردن فایل لاگین کنار index.html
function logout() { 
  window.location.href = "login.html"; 
}

/* ===== پیش‌نمایش تصویر ===== */
image.addEventListener("change",()=>{
  preview.innerHTML="";
  imagesData=[];
  [...image.files].forEach(f=>{
    const r=new FileReader();
    r.onload=e=>{
      imagesData.push(e.target.result);
      const img=document.createElement("img");
      img.src=e.target.result; img.style.width="80px"; img.style.borderRadius="10px";
      preview.appendChild(img);
    };
    r.readAsDataURL(f);
  });
});

/* ===== ضبط صدا ===== */
function startRecording(){
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    audioStream=stream; audioChunks=[];
    mediaRecorder=new MediaRecorder(stream,{mimeType:"audio/webm"});
    mediaRecorder.ondataavailable=e=>audioChunks.push(e.data);
    mediaRecorder.onstop=()=>{
      const blob=new Blob(audioChunks,{type:"audio/webm"});
      const reader=new FileReader();
      reader.onloadend=()=>audioData=reader.result;
      reader.readAsDataURL(blob);
      audioStream.getTracks().forEach(t=>t.stop()); audioStream=null;
    };
    mediaRecorder.start();
  });
}
function stopRecording(){ if(mediaRecorder && mediaRecorder.state!=="inactive") mediaRecorder.stop(); }

/* ===== استیکر ===== */
function addSticker(s){ text.value+=" "+s; }

/* ===== ذخیره خاطره ===== */
function saveDiary(){
  if(!text.value.trim()){ alert("خاطره نمی‌تونه خالی باشه 😅"); return; }
  const diary={
    text:text.value,
    bgColor:bgColorPicker.value,
    fontColor:fontColor.value,
    fontFamily:fontFamily.value,
    images:imagesData,
    audio:audioData,
    date:new Date().toISOString()
  };
  if(editIndex!==null){ diaries[editIndex]=diary; localStorage.removeItem("editIndex"); editIndex=null; }
  else diaries.push(diary);
  localStorage.setItem("diaries",JSON.stringify(diaries));
  alert("خاطره ذخیره شد 💖"); location.reload();
}

/* ===== ستایل و پیش‌بارگذاری ویرایش ===== */
if(editIndex!==null){
  const d=diaries[editIndex];
  text.value=d.text;
  bgColorPicker.value=d.bgColor;
  fontColor.value=d.fontColor;
  fontFamily.value=d.fontFamily;
  imagesData=d.images||[];
  imagesData.forEach(img=>{
    const el=document.createElement("img");
    el.src=img; el.style.width="80px"; el.style.borderRadius="10px";
    preview.appendChild(el);
  });
  audioData=d.audio||null;
  document.getElementById("editBadge").style.display="block";
}

/* ===== انتخاب بک‌گراند از سیستم ===== */
document.getElementById("chooseBgBtn").addEventListener("click", ()=>{
  const input=document.createElement("input");
  input.type="file"; input.accept="image/*"; input.click();
  input.onchange=()=>{ const f=input.files[0]; const reader=new FileReader();
    reader.onload=e=>{
      document.body.style.background=`url('${e.target.result}') no-repeat center center fixed`;
      document.body.style.backgroundSize="cover";
      localStorage.setItem("customBackground",e.target.result);
    };
    reader.readAsDataURL(f);
  };
});

/* ===== بارگذاری بک‌گراند ذخیره‌شده ===== */
window.onload=()=>{
  const bg=localStorage.getItem("customBackground");
  if(bg){ document.body.style.background=`url('${bg}') no-repeat center center fixed`; document.body.style.backgroundSize="cover"; }
};
