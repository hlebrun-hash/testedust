// ===================================
// FORMULAIRE CANDIDAT
// ===================================
document.addEventListener('DOMContentLoaded', function () {
    if (!checkSupabaseConfig()) {
        showMessage('formMessage', '⚠️ Erreur de configuration. Veuillez contacter l\'administrateur.', 'error');
        toggleSubmitButton('submitBtn', true, 'Configuration requise');
        return;
    }

    const form = document.getElementById('candidatForm');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        hideMessage('formMessage');

        const formData = {
            nom: document.getElementById('nom').value.trim(),
            prenom: document.getElementById('prenom').value.trim(),
            email: document.getElementById('email').value.trim(),
            telephone: document.getElementById('telephone').value.trim(),
            specialite: document.getElementById('specialite').value,
            experience: parseInt(document.getElementById('experience').value),
            localisation: document.getElementById('localisation').value.trim(),
            typePoste: document.getElementById('typePoste').value,
            rgpdConsent: document.getElementById('rgpdConsent').checked
        };

        const cvFile = document.getElementById('cv').files[0];

        if (!validateCandidatForm(formData, cvFile)) return;

        toggleSubmitButton('submitBtn', true, 'Envoi en cours...');

        try {
            const cvUrl = await uploadCV(cvFile, formData.email);
            if (!cvUrl) throw new Error('Échec de l\'upload du CV');

            formData.cv_url = cvUrl;
            formData.created_at = new Date().toISOString();

            const { error } = await supabase.from('candidats').insert([formData]);
            if (error) throw error;

            showMessage('formMessage', '✅ Votre profil a été enregistré avec succès ! Nous vous contacterons prochainement.', 'success');
            form.reset();
            toggleSubmitButton('submitBtn', false, 'Envoyer mon profil');

        } catch (error) {
            console.error('Erreur:', error);
            showMessage('formMessage', `❌ Une erreur est survenue : ${error.message}. Veuillez réessayer.`, 'error');
            toggleSubmitButton('submitBtn', false, 'Envoyer mon profil');
        }
    });
});

function validateCandidatForm(formData, cvFile) {
    if (!formData.nom || !formData.prenom) {
        showMessage('formMessage', '❌ Veuillez renseigner votre nom et prénom.', 'error'); return false;
    }
    if (!isValidEmail(formData.email)) {
        showMessage('formMessage', '❌ Veuillez saisir une adresse email valide.', 'error'); return false;
    }
    if (!isValidPhone(formData.telephone)) {
        showMessage('formMessage', '❌ Veuillez saisir un numéro de téléphone valide.', 'error'); return false;
    }
    if (!formData.specialite) {
        showMessage('formMessage', '❌ Veuillez sélectionner une spécialité juridique.', 'error'); return false;
    }
    if (isNaN(formData.experience) || formData.experience < 0) {
        showMessage('formMessage', '❌ Veuillez saisir un nombre d\'années d\'expérience valide.', 'error'); return false;
    }
    if (!formData.localisation) {
        showMessage('formMessage', '❌ Veuillez indiquer votre localisation souhaitée.', 'error'); return false;
    }
    if (!formData.typePoste) {
        showMessage('formMessage', '❌ Veuillez sélectionner un type de poste.', 'error'); return false;
    }
    if (!cvFile) {
        showMessage('formMessage', '❌ Veuillez joindre votre CV au format PDF.', 'error'); return false;
    }
    if (cvFile.type !== 'application/pdf') {
        showMessage('formMessage', '❌ Le CV doit être au format PDF uniquement.', 'error'); return false;
    }
    if (cvFile.size > 5 * 1024 * 1024) {
        showMessage('formMessage', '❌ Le CV ne doit pas dépasser 5 Mo.', 'error'); return false;
    }
    if (!formData.rgpdConsent) {
        showMessage('formMessage', '❌ Vous devez accepter la politique de confidentialité pour continuer.', 'error'); return false;
    }
    return true;
}

async function uploadCV(file, userEmail) {
    try {
        const timestamp = Date.now();
        const sanitizedEmail = userEmail.replace(/[^a-zA-Z0-9]/g, '_');
        const fileName = `${sanitizedEmail}_${timestamp}.pdf`;

        const { error } = await supabase.storage.from('cvs').upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
        });
        if (error) throw error;

        const { data: urlData } = supabase.storage.from('cvs').getPublicUrl(fileName);
        return urlData.publicUrl;

    } catch (error) {
        console.error('Erreur upload CV:', error);
        return null;
    }
}
