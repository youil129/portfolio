// 역할: 상단 메뉴에서 지금 보고 있는 구역(프로젝트·소개·연락처)을 표시한다. 없어도 사이트는 동작한다.
// 한계: 구역이 화면 가운데 줄을 지날 때만 바뀌는 단순한 방식이다.
(function () {
  // ✏️ 수정 포인트: 메뉴와 연결할 구역. 키는 메뉴 링크의 #주소, 값은 그 메뉴로 표시할 구역 id 목록
  const groups = {
    "#work": ["work", "chaekin", "feely", "onbam", "naesarang", "milliroom"],
    "#about": ["about"],
    "#contact": ["contact"],
  };
  const links = document.querySelectorAll(".bar nav a");
  if (!("IntersectionObserver" in window) || !links.length) return;

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const key = Object.keys(groups).find((k) => groups[k].includes(e.target.id));
      links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === key)));
    }
  }, { rootMargin: "-50% 0px -50% 0px" });

  Object.values(groups).flat().forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();

// 세로로 긴 전체 캡처(.scrollshot): 마우스를 올리면 맨 아래까지 천천히 내려가고, 손으로 스크롤하면 그 자리에서 멈춘다.
// 한계: 모션 줄이기 설정이면 자동으로 내려가지 않고 손으로만 스크롤한다.
(() => {
  const SPEED = 120; // ✏️ 수정 포인트: 1초에 내려가는 거리(px)
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".scrollshot").forEach((box) => {
    let raf = 0, last = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const step = (t) => {
      const dt = last ? (t - last) / 1000 : 0; last = t;
      box.scrollTop += SPEED * dt;
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 1) return stop();
      raf = requestAnimationFrame(step);
    };
    box.addEventListener("mouseenter", () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } });
    box.addEventListener("mouseleave", stop);
    box.addEventListener("wheel", stop, { passive: true });
    box.addEventListener("pointerdown", stop);
  });
})();

// 스크롤 틀 속 영상: 화면에 보일 때만 재생하고, 벗어나면 멈춘다 (데이터·배터리 절약).
// 한계: 모션 줄이기 설정이면 재생하지 않고 캡처 속 첫 장면만 보여 준다.
(() => {
  const vids = document.querySelectorAll(".scrollshot-video video");
  if (!vids.length || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
  }, { threshold: 0.1 });
  vids.forEach((v) => io.observe(v));
})();

// 스크롤 틀 속 슬라이더: 화살표·점 자리를 누르면 실제 서비스처럼 다음 슬라이드로 넘어간다 (끝에서 처음으로 돈다).
// 한계: 실제 서비스의 옆으로 미는 움직임 대신 짧게 겹쳐 바뀌는(페이드) 방식이다.
document.querySelectorAll(".scrollshot-slider").forEach((box) => {
  const imgs = [...box.querySelectorAll("img")];
  let now = 0;
  const show = (i) => {
    now = (i + imgs.length) % imgs.length;
    imgs.forEach((im, k) => im.classList.toggle("is-hidden", k !== now));
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".ss-btn");
    if (!b) return;
    show(b.dataset.to !== undefined ? Number(b.dataset.to) : now + Number(b.dataset.go));
  });
});

// 누르면 다음 단계로 넘어가는 칸 (온밤 튜토리얼): 마지막 다음은 처음으로 돌아간다.
document.querySelectorAll(".tap-steps").forEach((btn) => {
  const imgs = [...btn.querySelectorAll("img")];
  let now = 0;
  btn.addEventListener("click", () => {
    now = (now + 1) % imgs.length;
    imgs.forEach((im, k) => im.classList.toggle("is-hidden", k !== now));
    btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace(/\(\d+ \/ (\d+)\)/, `(${now + 1} / $1)`));
  });
});

// 데모 칸(.demo-frame): 앱 크기(412px 폭)로 띄운 데모를 칸 너비에 맞춰 줄인다.
document.querySelectorAll(".demo-frame").forEach((box) => {
  const APP_WIDTH = 412; // ✏️ 수정 포인트: 데모를 그리는 앱 화면 폭(px). site.css의 iframe 폭과 같아야 한다
  const fit = () => box.style.setProperty("--demo-scale", String(box.clientWidth / APP_WIDTH));
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);

  // 수면모드 데모에서 소리를 켜 둔 채 칸이 화면 밖으로 나가면 일시정지 버튼을 대신 눌러 소리를 멈춘다
  // 한계: 데모 안 버튼을 aria-label로 찾는다 (온밤 코드의 이름이 바뀌면 맞춰야 한다)
  const frame = box.querySelector("iframe");
  if (frame && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      try { frame.contentDocument?.querySelector('[aria-label="수면 사운드 일시정지"]')?.click(); } catch { /* 다른 주소면 건드리지 않음 */ }
    }).observe(box);
  }
});
