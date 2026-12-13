// 세로 고정: 휴대폰을 가로로 돌려도 가로 화면으로 쓰지 않게 한다.
// 1) 홈 화면에 설치해 앱처럼 열었으면 화면 방향을 세로로 잠가 달라고 요청한다(안드로이드 크롬. manifest 에도 portrait).
// 2) 잠글 수 없는 곳(브라우저 탭, 아이폰)에서는 가로로 돌렸을 때 '세로로 돌려 주세요' 화면으로 덮는다.
//    방향은 화면 크기가 아니라 기기 방향(screen.orientation)으로 본다. 글자판이 올라와 화면이 낮아져도 가로로 잘못 알지 않게.
(function () {
  var root = document.documentElement;

  function isPhone() {
    var touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
    // 태블릿(짧은 변 600px 이상)은 가로로 써도 되게 둔다
    return touch && Math.min(screen.width, screen.height) < 600;
  }

  function isLandscape() {
    var type = screen.orientation && screen.orientation.type;
    if (type) return type.indexOf('landscape') === 0;
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90;
    return false;
  }

  function update() {
    root.classList.toggle('landscape-phone', isPhone() && isLandscape());
  }

  function lock() {
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (!standalone || !screen.orientation || !screen.orientation.lock) return;
    try {
      screen.orientation.lock('portrait').catch(function () {});
    } catch (e) {}
  }

  update();
  lock();
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', update);
  window.addEventListener('orientationchange', update);
  window.addEventListener('resize', update);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      update();
      lock();
    }
  });
})();
