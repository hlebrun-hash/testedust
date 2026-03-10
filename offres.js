// ===================================
// PAGE DES OFFRES
// ===================================
document.addEventListener('DOMContentLoaded', function () {
    if (!checkSupabaseConfig()) {
        showErrorState('⚠️ Erreur de configuration. Veuillez contacter l\'administrateur.');
        return;
    }
    loadOffres();
});

async function loadOffres() {
    showLoadingState();
    try {
        const { data: offres, error } = await supabase
            .from('offres')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        if (!offres || offres.length === 0) { showEmptyState(); return; }
        displayOffres(offres);

    } catch (error) {
        console.error('Erreur chargement offres:', error);
        showErrorState('Une erreur est survenue lors du chargement des offres. Veuillez réessayer ultérieurement.');
    }
}

function displayOffres(offres) {
    const grid = document.getElementById('offresGrid');
    if (!grid) return;
    grid.innerHTML = '';
    offres.forEach(offre => grid.appendChild(createOffreCard(offre)));
    hideLoadingState(); hideErrorState(); hideEmptyState();
    grid.style.display = 'grid';
}

function createOffreCard(offre) {
    const card = document.createElement('div');
    card.className = 'offre-card';

    let dateText = '';
    if (offre.created_at) {
        dateText = new Date(offre.created_at).toLocaleDateString('fr-FR', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    }

    card.innerHTML = `
        <h3>${escapeHtml(offre.poste)}</h3>
        <p class="cabinet-name">${escapeHtml(offre.nom_cabinet)}</p>
        <div class="offre-details">
            <div class="offre-detail"><strong>Spécialité :</strong> ${escapeHtml(offre.specialite)}</div>
            <div class="offre-detail"><strong>Localisation :</strong> ${escapeHtml(offre.localisation)}</div>
            ${dateText ? `<div class="offre-detail" style="margin-top:1rem;font-size:0.85rem;color:#999;">Publié le ${dateText}</div>` : ''}
        </div>
    `;
    return card;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showLoadingState() { document.getElementById('loadingState').style.display = 'block'; }
function hideLoadingState() { document.getElementById('loadingState').style.display = 'none'; }
function showErrorState(msg) { hideLoadingState(); const el = document.getElementById('errorState'); if (el) { el.innerHTML = `<p>${msg}</p>`; el.style.display = 'block'; } }
function hideErrorState() { document.getElementById('errorState').style.display = 'none'; }
function showEmptyState() { hideLoadingState(); document.getElementById('emptyState').style.display = 'block'; }
function hideEmptyState() { document.getElementById('emptyState').style.display = 'none'; }
