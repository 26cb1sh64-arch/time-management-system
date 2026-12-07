// Cover page: press Enter to open the website
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') location.href = document.getElementById('enterBtn').href;
});
