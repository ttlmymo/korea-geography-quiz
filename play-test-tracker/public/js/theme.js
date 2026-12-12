// 화면 색 정하기: 기본은 어두운 화면이고, 해·달 스위치로 고른 색은 이 기기에 기억한다.
// 화면을 그리기 전에 정해서 밝은 색이 잠깐 비치지 않게 한다.
(function () {
  var theme = 'dark';
  try {
    if (localStorage.getItem('ptt-theme') === 'light') theme = 'light';
  } catch (e) {}
  document.documentElement.dataset.theme = theme;
})();
