// === Questionnaire principal (formulaire de retour) ===
        const questionnaireForm = document.getElementById("questionnaire");
        const resultatQuestionnaire = document.getElementById("resultat-questionnaire");

        const users = {
            "user1": {
                email: "leog@gmail.com",
                password: "azerty"
            },
            "user2": {
                email: "cbardin@gmail.com",
                password: "azerty1"
            }
        }; 

        let reponsesQuestionnaire = [];

        questionnaireForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const avis = document.getElementById("ameliorer").value;
            const ageInput = document.querySelector('input[name="age"]:checked');
            const age = ageInput ? ageInput.value : "non précisé";

            const pays = document.getElementById("pays").value;
            const nom = document.getElementById("nom").value;
            const prenom = document.getElementById("prenom").value;
            const email = document.getElementById("email").value;

            const souhaitInput = document.querySelector('input[name="souhait"]:checked');
            const souhait = souhaitInput ? souhaitInput.value : "non précisé";

            const precisions = document.getElementById("precisions").value;

            const nouvelleReponse = {
                avis,
                age,
                pays,
                nom,
                prenom,
                email,
                souhait,
                precisions
            };

            reponsesQuestionnaire.push(nouvelleReponse);
            afficherReponsesQuestionnaire();
            questionnaireForm.reset();
        });

        function afficherReponsesQuestionnaire() {
            resultatQuestionnaire.innerHTML = "";

            reponsesQuestionnaire.forEach(function (rep, index) {
                const div = document.createElement("div");
                div.className = "item";

                div.innerHTML = `
                    <strong>${rep.prenom} ${rep.nom}</strong> (${rep.email})<br>
                    Pays : ${rep.pays} – Âge : ${rep.age}<br>
                    Souhait : ${rep.souhait}<br>
                    Précisions : ${rep.precisions || "Aucune"}<br>
                    Commentaire : ${rep.avis || "Aucun"}<br>
                    <button type="button" onclick="supprimerReponse(${index})">Supprimer cette réponse</button>
                `;

                resultatQuestionnaire.appendChild(div);
            });
        }

        function supprimerReponse(index) {
            reponsesQuestionnaire.splice(index, 1);
            afficherReponsesQuestionnaire();
        }