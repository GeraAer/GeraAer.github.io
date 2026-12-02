(() => {
  const board = new URL('/dev/', window.location.origin);
  board.search = window.location.search;
  board.hash = window.location.hash;
  window.location.replace(board.href);
})();
