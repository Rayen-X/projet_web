// AutoLoc - projet web ISET Béja - Mohamed Morzek Grami et Mohammed Rayen Boulehmi
var voitureChoisie = null;

function filtrer() {
  var cat = document.getElementById("filtreCat").value;
  var max = parseFloat(document.getElementById("filtrePrix").value);
  var visibles = 0;
  document.querySelectorAll(".voiture").forEach(function (carte) {
    var prix = Number(carte.dataset.prix);
    var ok = (!cat || carte.dataset.cat === cat) && (!max || prix <= max);
    carte.classList.toggle("d-none", !ok);
    if (ok) visibles++;
  });
  document.getElementById("aucun").classList.toggle("d-none", visibles > 0);
}

function reserver(carte) {
  if (!localStorage.getItem("connecte")) {
    alert("Connectez-vous pour réserver.");
    location.href = "connexion.html";
    return;
  }
  voitureChoisie = {nom: carte.dataset.nom, prix: Number(carte.dataset.prix)};
  document.getElementById("resaTitre").textContent = voitureChoisie.nom;
  document.getElementById("totalResa").textContent = "";
  document.getElementById("erreurResa").textContent = "";
  new bootstrap.Modal(document.getElementById("modalResa")).show();
}

function calculer() {
  var d1 = new Date(document.getElementById("dateDebut").value);
  var d2 = new Date(document.getElementById("dateFin").value);
  var aujourdhui = new Date(); aujourdhui.setHours(0, 0, 0, 0);
  var erreur = document.getElementById("erreurResa");
  var total = document.getElementById("totalResa");
  erreur.textContent = ""; total.textContent = "";
  if (isNaN(d1) || isNaN(d2)) { erreur.textContent = "Choisissez les deux dates."; return 0; }
  if (d1 < aujourdhui) { erreur.textContent = "La date de départ est déjà passée."; return 0; }
  if (d2 <= d1) { erreur.textContent = "Le retour doit être après le départ."; return 0; }
  var jours = Math.round((d2 - d1) / 86400000);
  var montant = jours * voitureChoisie.prix;
  total.textContent = jours + " jour(s) - Total : " + montant + " DT";
  return montant;
}

var filtreCat = document.getElementById("filtreCat");
if (filtreCat) {
  filtreCat.addEventListener("change", filtrer);
  document.getElementById("filtrePrix").addEventListener("input", filtrer);
  document.querySelectorAll(".btn-resa").forEach(function (btn) {
    btn.addEventListener("click", function () { reserver(btn.closest(".voiture")); });
  });
  document.getElementById("dateDebut").addEventListener("change", calculer);
  document.getElementById("dateFin").addEventListener("change", calculer);
  document.getElementById("formResa").addEventListener("submit", function (e) {
    e.preventDefault();
    var montant = calculer();
    if (montant > 0) {
      alert("Réservation confirmée : " + voitureChoisie.nom + ", " + montant + " DT.");
      bootstrap.Modal.getInstance(document.getElementById("modalResa")).hide();
    }
  });
}

// Inscription
var formInsc = document.getElementById("formInscription");
if (formInsc) {
  formInsc.addEventListener("submit", function (e) {
    e.preventDefault();
    var nom = document.getElementById("nom").value.trim();
    var email = document.getElementById("email").value.trim();
    var tel = document.getElementById("tel").value.trim();
    var mdp = document.getElementById("mdp").value;
    var mdp2 = document.getElementById("mdp2").value;
    var err = [];
    if (nom.length < 3) err.push("Nom trop court.");
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) err.push("Email invalide.");
    if (!/^[0-9]{8}$/.test(tel)) err.push("Le téléphone doit contenir 8 chiffres.");
    if (mdp.length < 6) err.push("Mot de passe : 6 caractères minimum.");
    if (mdp !== mdp2) err.push("Les mots de passe sont différents.");
    document.getElementById("erreurs").innerHTML = err.join("<br>");
    if (err.length) return;
    
    var users = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.some(function (u) { return u.email === email; })) {
      document.getElementById("erreurs").textContent = "Cet email est déjà utilisé.";
      return;
    }
    users.push({nom: nom, email: email, tel: tel, mdp: mdp});
    localStorage.setItem("users", JSON.stringify(users));
    alert("Compte créé. Vous pouvez vous connecter.");
    location.href = "connexion.html";
  });
}

// Connexion
var formConn = document.getElementById("formConnexion");
if (formConn) {
  formConn.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("email").value.trim();
    var mdp = document.getElementById("mdp").value;
    var users = JSON.parse(localStorage.getItem("users") || "[]");
    var u = users.filter(function (x) { return x.email === email && x.mdp === mdp; })[0];
    if (!u) { document.getElementById("erreurs").textContent = "Email ou mot de passe incorrect."; return; }
    localStorage.setItem("connecte", u.nom);
    location.href = "voitures.html";
  });
}
