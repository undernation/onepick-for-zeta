// 대화방은 제타 페이지 안에 끼워진 화면(iframe)이다.
// 바깥의 빈 곳을 누르면 숫자키가 대화방에 닿지 않으므로, 커서를 대화방으로 돌려보낸다.
(() => {
  const isRoom = (el) => el?.matches?.('iframe[src^="https://frame.pingpong.ai/v2/"]');
  function focusRoom() {
    const now = document.activeElement;
    if (now && now !== document.body) return; // 바깥의 검색창 등을 쓰는 중이면 그대로 둔다
    [...document.querySelectorAll("iframe")].find(isRoom)?.focus({ preventScroll: true });
  }
  document.addEventListener("click", focusRoom);
  document.addEventListener("load", (e) => isRoom(e.target) && focusRoom(), true); // 대화방이 열렸을 때
  focusRoom();
})();
