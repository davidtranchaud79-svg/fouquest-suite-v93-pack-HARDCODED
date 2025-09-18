/* Fouquet's Suite v9.3 - app.js (sans clé API) */
const DEFAULT_CONFIG = {
  apiBaseUrl: localStorage.getItem('fs_api') || '',
};
function appState(){
  return {
    tab:'home',
    whoami:{}, kpi:{ pertes7j:0, valeurStock:0, topPerdu:'-', progressMensuel:0, pertes7jSeries:[] },
    templates:[], zones:[], recettes:{ query:'', mult:1, items:[] },
    perte:{ produit:'', qte:null, unite:'', motif:'', zone:'' }, perteStatus:'',
    journalier:{ selection:'', qte:null }, journalierStatus:'',
    mensuel:{ zone:'', action:'brouillon' }, mensuelStatus:'',
    rapports:{ periode:'', type:'pdf_mensuel' }, rapportsStatus:'', rapportUrl:'',
    config:{ apiBaseUrl: localStorage.getItem('fs_api') || '' },

    saveConfig(){ localStorage.setItem('fs_api', this.config.apiBaseUrl||''); },
    async init(){ if(this.config.apiBaseUrl) await this.refreshAll(); },
    async apiGet(path, params={}){ const url=this.config.apiBaseUrl+'?path='+path+'&'+new URLSearchParams(params); const r=await fetch(url); return r.json(); },
    async apiPostCompat(path, body){ return this.apiGet(path, body); },
    async refreshAll(){ await this.loadWhoAmI(); await this.refreshKPI(); await this.loadTemplates(); await this.loadZones(); await this.loadRecettes(); },
    async loadWhoAmI(){ try{const j=await this.apiGet('whoami'); if(j.ok) this.whoami=j.data;}catch(_){}},
    async refreshKPI(){ try{const j=await this.apiGet('kpi'); if(j.ok) this.kpi=j.data;}catch(_){}},
    async loadTemplates(){ try{const j=await this.apiGet('templates'); if(j.ok) this.templates=j.data;}catch(_){}},
    async loadZones(){ this.zones=['Economat','CF Légumes','CF Viande','CF Poisson','Pâtisserie','Bar','Congélateur 1','Congélateur 2','Congélateur 3','Garde-manger','Cuisson','Entremet','CF MEP','Petit-déjeuner']; },
    async loadRecettes(){ try{const j=await this.apiGet('recettes'); if(j.ok) this.recettes.items=j.data;}catch(_){}},
    filteredRecettes(){const q=(this.recettes.query||'').toLowerCase();return this.recettes.items.filter(r=>(r.nom||'').toLowerCase().includes(q));},
    scaleIngredients(ings){const m=this.recettes.mult||1;return (ings||[]).map(it=>({...it,qte:Math.round((it.qte*m)*1000)/1000}));},
    async submitPerte(){this.perteStatus='…';try{const j=await this.apiPostCompat('mouvement',{type:'PERTE',...this.perte});if(!j.ok)throw new Error(j.error);this.perte={produit:'',qte:null,unite:'',motif:'',zone:''};this.perteStatus='✅ OK';this.refreshKPI();}catch(e){this.perteStatus='❌ '+e.message;}},
    async submitMouvement(){this.journalierStatus='…';try{const t=this.templates.find(x=>x.code===this.journalier.selection);if(!t)throw new Error('Invalide');const j=await this.apiPostCompat('mouvement',{type:t.flux,produit:t.produit,qte:this.journalier.qte,unite:t.unite,motif:t.flux,zone:t.zone});if(!j.ok)throw new Error(j.error);this.journalier={selection:'',qte:null};this.journalierStatus='✅ OK';this.refreshKPI();}catch(e){this.journalierStatus='❌ '+e.message;}},
    async doMensuelAction(){this.mensuelStatus='…';try{const j=await this.apiPostCompat('inventaire-mensuel',this.mensuel);if(!j.ok)throw new Error(j.error);this.mensuelStatus='✅ OK';this.refreshKPI();}catch(e){this.mensuelStatus='❌ '+e.message;}},
    async produire(recette){await this.apiPostCompat('produire',{recetteId:recette.id,mult:this.recettes.mult});this.refreshKPI();},
    async genererRapport(){this.rapportsStatus='…';try{const j=await this.apiPostCompat('rapport',this.rapports);if(!j.ok)throw new Error(j.error);this.rapportsStatus='✅ Généré';this.rapportUrl=j.data.url;}catch(e){this.rapportsStatus='❌ '+e.message;}},
    formatCurrency(v){return (v||0)+' €';},
    drawCharts(){}
  };
}
