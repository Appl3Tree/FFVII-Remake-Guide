(function () {
  try {
    if (localStorage.getItem('ff7RemakeGuide.theme') === 'light') {
      document.documentElement.classList.remove('dark');
    }
  } catch (_) {}
})();
