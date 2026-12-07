(() => {
  const site = document.getElementById("fz-site");
  if (!site || site.dataset.ready) return;
  site.dataset.ready = "true";

  const languageButton = site.querySelector("#fz3-language");
  const bilingual = Array.from(site.querySelectorAll("[data-en]"), node => ({
    node, chinese: node.textContent, english: node.dataset.en,
    chineseHTML: node.hasAttribute("data-rich-en") ? node.innerHTML : null, englishHTML: node.dataset.richEn
  }));
  const photoLabels = Array.from(site.querySelectorAll("img[data-alt-en]"), image => ({
    image, chinese: image.alt, english: image.dataset.altEn
  }));
  const iconLabels = Array.from(site.querySelectorAll("[data-label-en]"), icon => ({
    icon, chinese: icon.getAttribute("aria-label"), english: icon.dataset.labelEn
  }));
  let english = false;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const header = site.querySelector(".fz-head");
  const schools = Array.from(site.querySelectorAll("[data-education]"));
  function onSelect(button, select) {
    button.addEventListener("pointerenter", event => {
      if (event.pointerType !== "touch") select();
    });
    button.addEventListener("focus", select);
    button.addEventListener("click", select);
  }

  schools.forEach(button => onSelect(button, () => {
    schools.forEach(choice => {
      const selected = choice === button;
      choice.setAttribute("aria-pressed", String(selected));
      site.querySelector("#" + choice.getAttribute("aria-controls")).hidden = !selected;
    });
  }));

  const map = site.querySelector("#fz3-research-map");
  const researchButtons = Array.from(site.querySelectorAll("[data-research]"));
  researchButtons.forEach(button => onSelect(button, () => {
    const branch = button.dataset.research;
    if (map.dataset.highlight === branch) return;
    map.dataset.highlight = branch;
    if (!reduced.matches) {
      map.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      map.querySelector('[data-signal="' + branch + '"]').animate([
        {strokeDashoffset:100,opacity:0},
        {strokeDashoffset:92,opacity:1,offset:.12},
        {strokeDashoffset:8,opacity:1,offset:.86},
        {strokeDashoffset:0,opacity:0}
      ],{duration:820,easing:"ease-in-out"});
    }
    researchButtons.forEach(control => control.setAttribute("aria-pressed", String(control.dataset.research === branch)));
  }));

  const navigation = Array.from(site.querySelectorAll(".fz-nav a"));
  const darkBands = Array.from(site.querySelectorAll(".fz-research-band,.fz-works-band"));
  const chapters = navigation.map(link => site.querySelector(link.getAttribute("href")));
  const markNavigation = current => navigation.forEach(link => {
    if (link.getAttribute("href") === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  let scrollFrame = 0;
  const updateNavigation = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      header.toggleAttribute("data-scrolled", window.scrollY > 20);
      const dock = header.getBoundingClientRect();
      const dockMiddle = dock.top + dock.height / 2;
      header.toggleAttribute("data-dark", darkBands.some(band => {
        const bounds = band.getBoundingClientRect();
        return bounds.top <= dockMiddle && bounds.bottom > dockMiddle;
      }));
      const boundary = 92;
      const current = chapters.filter(chapter => chapter.getBoundingClientRect().top <= boundary).at(-1);
      markNavigation(current ? "#" + current.id : "#fz3-home");
      scrollFrame = 0;
    });
  };
  window.addEventListener("scroll", updateNavigation, {passive: true});
  window.addEventListener("resize", updateNavigation, {passive: true});
  site.querySelectorAll('a[href^="#"]').forEach(anchor => anchor.addEventListener("click", () => {
    markNavigation(anchor.getAttribute("href"));
  }));
  updateNavigation();

  const stage = site.querySelector(".fz-hero-portrait");
  const canvas = stage.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const cat = stage.querySelector(".fz-cat");
  const catSheet = cat.querySelector(".fz-cat-sheet");
  const catCanvas = cat.querySelector(".fz-cat-sprite");
  const catContext = catCanvas.getContext("2d");
  const catStart = performance.now();
  let catTexture = null;
  let runningBounds = null;
  const catFrames = new Map();
  let greetingUntil = 0;
  let startledUntil = 0;

  catSheet.decode().then(() => {
    const texture = document.createElement("canvas");
    texture.width = catSheet.naturalWidth;
    texture.height = catSheet.naturalHeight;
    const textureContext = texture.getContext("2d",{willReadFrequently:true});
    textureContext.drawImage(catSheet,0,0);
    const pixels = textureContext.getImageData(0,0,texture.width,texture.height);
    // The original pet sheet has a few chroma-key pixels around its silhouette.
    for (let index=0;index<pixels.data.length;index+=4) {
      const red=pixels.data[index], green=pixels.data[index+1], blue=pixels.data[index+2];
      if (green > 90 && green > red * 1.25 && green > blue * 1.25) pixels.data[index+3]=0;
    }
    textureContext.putImageData(pixels,0,0);
    for (let row=0;row<9;row++) {
      for (let column=0;column<8;column++) {
        let left=192,top=208,right=0,bottom=0;
        for (let y=0;y<208;y++) {
          for (let x=0;x<192;x++) {
            const index=((row*208+y)*texture.width+column*192+x)*4;
            if (pixels.data[index+3] < 70) continue;
            left=Math.min(left,x);top=Math.min(top,y);
            right=Math.max(right,x);bottom=Math.max(bottom,y);
          }
        }
        if (right>left && bottom>top) catFrames.set(row+":"+column,{left,top,width:right-left+1,height:bottom-top+1});
      }
    }
    const runningFrames = Array.from({length:8}, (_,column) => catFrames.get("1:"+column)).filter(Boolean);
    const left = Math.min(...runningFrames.map(bounds => bounds.left));
    const top = Math.min(...runningFrames.map(bounds => bounds.top));
    const right = Math.max(...runningFrames.map(bounds => bounds.left+bounds.width));
    const bottom = Math.max(...runningFrames.map(bounds => bounds.top+bounds.height));
    runningBounds = {left,top,width:right-left,height:bottom-top};
    catTexture=texture;
    paintCat(performance.now());
  }).catch(() => { catCanvas.hidden=true; catSheet.hidden=false; });

  function paintCat(time) {
    if (!catContext || !catTexture) return;
    const elapsed = Math.max(0,(time-catStart)/1000);
    const phase = reduced.matches ? 0 : elapsed % 20;
    let row=0, column=0, x=8;
    let state="idle";
    if (!reduced.matches && time < greetingUntil) {
      state="waving";row=3;column=Math.min(3,Math.floor((time-(greetingUntil-900))/225));
    } else if (!reduced.matches && time < startledUntil) {
      state="jumping";row=4;column=Math.min(4,Math.floor((time-(startledUntil-900))/180));
    } else if (phase >= 5 && phase < 9) {
      state="running-left";row=1;column=Math.floor(elapsed*12)%8;x=8-(phase-5)*20;
    } else if (phase >= 9 && phase < 12) {
      x=-72;column=Math.floor((phase-9)*2)%6;
    } else if (phase >= 12 && phase < 16) {
      state="running-right";row=1;column=Math.floor(elapsed*12)%8;x=-72+(phase-12)*20;
    } else if (phase >= 16 && phase < 17.2) {
      state="jumping";row=4;column=Math.min(4,Math.floor((phase-16)/.24));
    } else if (!reduced.matches) {
      column = [0,0,0,0,1,2,3,4,5,0][Math.floor(elapsed*2)%10];
    }
    catContext.clearRect(0,0,192,208);
    const bounds=state.startsWith("running") ? runningBounds : catFrames.get(row+":"+column);
    if (bounds) {
      const targetHeight=state.startsWith("running") ? 110 : 124;
      const scale=Math.min(targetHeight/bounds.height,180/bounds.width);
      const renderWidth=bounds.width*scale;
      const renderHeight=bounds.height*scale;
      const jumpLift=state==="jumping" ? Math.sin(column/4*Math.PI)*22 : 0;
      catContext.save();
      if (state === "running-left") {
        catContext.translate(192,0);
        catContext.scale(-1,1);
      }
      catContext.drawImage(catTexture,column*192+bounds.left,row*208+bounds.top,bounds.width,bounds.height,
        (192-renderWidth)/2,202-renderHeight-jumpLift,renderWidth,renderHeight);
      catContext.restore();
    }
    cat.dataset.state=state;
    cat.style.setProperty("--cat-x",x.toFixed(2)+"px");
    cat.style.setProperty("--cat-y","0px");
  }

  let greeting = 0;
  let lastStartle = -Infinity;
  cat.addEventListener("click", () => {
    greetingUntil=performance.now()+900;
    paintCat(performance.now());
    cat.classList.remove("is-greeting");
    void cat.offsetWidth;
    cat.classList.add("is-greeting");
    clearTimeout(greeting);
    greeting = setTimeout(() => cat.classList.remove("is-greeting"), 740);
  });
  const dots = Array.from({length:244}, () => ({
    x:Math.random(),y:Math.random(),r:.7 + Math.random()*1.75,phase:Math.random()*Math.PI*2,speed:.65+Math.random()*.75,tint:Math.random()
  }));

  if (ctx) {
    let width = 0;
    let height = 0;
    let pointer = null;
    let frame = 0;
    let visible = true;
    function paint(time = performance.now()) {
      frame = 0;
      ctx.clearRect(0,0,width,height);
      for (const dot of dots) {
        const seconds = reduced.matches ? 0 : time / 1000;
        let x = 18 + dot.x*Math.max(0,width-36) + Math.sin(seconds * dot.speed + dot.phase) * 8;
        let y = 18 + dot.y*Math.max(0,height-36) + Math.cos(seconds * dot.speed * .7 + dot.phase) * 10;
        if (pointer) {
          const dx=x-pointer.x,dy=y-pointer.y;
          const gap=Math.hypot(dx,dy);
          const force=Math.max(0,1-gap/100)*27/Math.max(1,gap);
          x+=dx*force;
          y+=dy*force;
        }
        ctx.globalAlpha = .5 + .35 * (1 + Math.sin(seconds * .8 + dot.phase)) / 2;
        ctx.fillStyle = dot.tint < .62 ? "#ee4295" : dot.tint < .83 ? "#f0a544" : "#8d89d5";
        ctx.beginPath();
        ctx.arc(x,y,dot.r,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      paintCat(time);
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(paint);
    }
    const schedule = () => { if (!frame) frame=requestAnimationFrame(paint); };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else { cancelAnimationFrame(frame); frame = 0; }
    }).observe(stage);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && visible) schedule();
      else { cancelAnimationFrame(frame); frame = 0; }
    });
    reduced.addEventListener("change", schedule);
    new ResizeObserver(([entry]) => {
      width=entry.contentRect.width;
      height=entry.contentRect.height;
      const ratio=Math.min(window.devicePixelRatio || 1,2);
      canvas.width=Math.round(width*ratio);
      canvas.height=Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      schedule();
    }).observe(stage);

    stage.addEventListener("pointermove", event => {
      if (reduced.matches || event.pointerType==="touch") return;
      const bounds=stage.getBoundingClientRect();
      pointer={x:event.clientX-bounds.left,y:event.clientY-bounds.top};
      stage.style.setProperty("--light-x",pointer.x+"px");
      stage.style.setProperty("--light-y",pointer.y+"px");
      if (width && height) {
        stage.style.setProperty("--orbit-x", ((pointer.x/width-.5)*12)+"px");
        stage.style.setProperty("--orbit-y", ((pointer.y/height-.5)*9)+"px");
      }
      const catBounds = cat.getBoundingClientRect();
      const catDistance = Math.hypot(event.clientX - catBounds.left - catBounds.width / 2, event.clientY - catBounds.top - catBounds.height / 2);
      if (catDistance < 47 && performance.now() - lastStartle > 1800 && document.activeElement !== cat) {
        lastStartle = performance.now();
        startledUntil=performance.now()+900;
      }
      schedule();
    });
    stage.addEventListener("pointerleave", () => {
      pointer=null;
      stage.style.removeProperty("--light-x");
      stage.style.removeProperty("--light-y");
      stage.style.removeProperty("--orbit-x");
      stage.style.removeProperty("--orbit-y");
      cat.style.removeProperty("--cat-x");
      cat.style.removeProperty("--cat-y");
      cat.removeAttribute("data-facing-left");
      schedule();
    });
  }

  languageButton.addEventListener("click", () => {
    english = !english;
    site.lang = english ? "en" : "zh-CN";
    bilingual.forEach(translation => {
      if (translation.chineseHTML !== null) {
        translation.node.innerHTML = english ? translation.englishHTML : translation.chineseHTML;
      } else {
        translation.node.textContent = english ? translation.english : translation.chinese;
      }
    });
    photoLabels.forEach(translation => {
      translation.image.alt = english ? translation.english : translation.chinese;
    });
    iconLabels.forEach(translation => {
      const label = english ? translation.english : translation.chinese;
      translation.icon.setAttribute("aria-label", label);
      translation.icon.dataset.tooltip = label;
    });
    languageButton.setAttribute("aria-label", english ? "切换到中文" : "Switch to English");
    site.querySelector(".fz-nav").setAttribute("aria-label", english ? "Navigation" : "导航");
  });
})();
