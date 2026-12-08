/* Aperçu dans un navigateur : la créa joue en boucle.
   Sans effet au rendu (rendre.mjs pose window.__RENDU__ et pilote le temps).
   En mouvement réduit, l'aperçu montre l'affiche fixe et ne bouge pas. */
(function () {
  if (window.__RENDU__) return;
  var corps = document.body;
  var duree = Number(corps.dataset.duree) * 1000;
  var affiche = Number(corps.dataset.affiche) * 1000;
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function placer(ms, jouer) {
    document.getAnimations().forEach(function (a) {
      a.currentTime = ms;
      if (jouer) a.play();
      else a.pause();
    });
  }
  if (reduit) {
    placer(affiche, false);
    return;
  }
  var debut = performance.now();
  function tic(maintenant) {
    // Une seconde de pause sur la dernière image, puis on recommence.
    if (maintenant - debut > duree + 1000) {
      debut = maintenant;
      placer(0, true);
    } else if (maintenant - debut > duree) {
      placer(duree, false);
    }
    requestAnimationFrame(tic);
  }
  requestAnimationFrame(tic);
})();
