// ===================================
// FORMULAIRE CLIENT (CABINET)
// ===================================
document.addEventListener('DOMContentLoaded', function () {
    if (!checkSupabaseConfig()) {
        showMessage('formMessage', '⚠️ Erreur de configuration. Veuillez contacter l\'administrateur.', 'error');
        toggleSubmitButton('submitBtn', true, 'Configuration requise');
        return;
    }

    const form = document.getElementById('clientForm');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        hideMessage('formMessage');

        const formData = {
            nom_cabinet: document.getElementById('nomCabinet').value.trim(),
            poste: document.getElementById('poste').value.trim(),
            specialite: document.getElementById('specialite').value,
            localisation: document.getElementById('localisation').value.trim(),
            rgpdConsent: document.getElementById('rgpdConsent').checked,
            created_at: new Date().toISOString()
        };

        if (!validateClientForm(formData)) return;

        toggleSubmitButton('submitBtn', true, 'Publication en cours...');

        try {
            const { error } = await supabase.from('offres').insert([formData]);
            if (error) throw error;

            showMessage('formMessage', '✅ Votre offre a été publiée avec succès ! Elle est maintenant visible par les candidats.', 'success');
            form.reset();
            toggleSubmitButton('submitBtn', false, 'Publier l\'offre');

        } catch (error) {
            console.error('Erreur:', error);
            showMessage('formMessage', `❌ Une erreur est survenue : ${error.message}. Veuillez réessayer.`, 'error');
            toggleSubmitButton('submitBtn', false, 'Publier l\'offre');
        }
    });
});

function validateClientForm(formData) {
    if (!formData.nom_cabinet) {
        showMessage('formMessage', '❌ Veuillez renseigner le nom de votre cabinet.', 'error'); return false;
    }
    if (!formData.poste) {
        showMessage('formMessage', '❌ Veuillez indiquer le poste à pourvoir.', 'error'); return false;
    }
    if (!formData.specialite) {
        showMessage('formMessage', '❌ Veuillez sélectionner une spécialité juridique.', 'error'); return false;
    }
    if (!formData.localisation) {
        showMessage('formMessage', '❌ Veuillez indiquer la localisation du poste.', 'error'); return false;
    }
    if (!formData.rgpdConsent) {
        showMessage('formMessage', '❌ Vous devez accepter la politique de confidentialité pour continuer.', 'error'); return false;
    }
    return true;
}
