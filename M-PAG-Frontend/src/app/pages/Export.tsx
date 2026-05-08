import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { opageApi, campaignsApi, rmmsApi, dimensionsApi, pillarsApi, resultsApi } from '../services/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as xlsx from 'xlsx';

export function Export() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const generatePDF = async () => {
    setLoading(true);
    try {
      const doc = new jsPDF();
      doc.setFontSize(22);
      
      if (user?.role === 'risk_manager') {
        doc.text("Rapport du Tableau de Bord - Risques O-PAGe", 14, 22);
        
        // Fetch dashboard data
        const risksData = await opageApi.risks();
        const rmms = await rmmsApi.list();
        const dimensions = await dimensionsApi.list();
        const pillars = await pillarsApi.list();
        const rmmcResults = await resultsApi.rmmcResults();
        
        const risks = Array.isArray(risksData) ? risksData : (risksData as any).results || [];
        const avgRmmc = rmmcResults.length > 0 
          ? (rmmcResults.reduce((acc, curr) => acc + curr.score, 0) / rmmcResults.length) * 100 
          : 0;

        doc.setFontSize(14);
        doc.text("Résumé Global du Système :", 14, 35);
        
        doc.setFontSize(11);
        doc.text(`• Mécanismes de Mitigation (RMM) actifs : ${rmms.length}`, 14, 45);
        doc.text(`• Piliers du Référentiel : ${pillars.length}`, 14, 52);
        doc.text(`• Dimensions Évaluées : ${dimensions.length}`, 14, 59);
        doc.text(`• Score M-PAGe Moyen (RMMC) : ${avgRmmc.toFixed(1)}%`, 14, 66);
        
        doc.setFontSize(14);
        doc.text("Détail des Risques Actuels (Remontés de O-PAGe) :", 14, 80);

        const tableData = risks.map((r: any) => {
          const score = r.scores && r.scores.length > 0 ? r.scores[r.scores.length - 1] : null;
          return [
            r.name,
            score ? `${(score.score * 100).toFixed(1)}%` : 'Non calculé',
            score ? score.category : '-',
            r.indicators?.length || 0
          ];
        });

        autoTable(doc, {
          startY: 85,
          head: [['Nom du Risque', 'Score de Fragilité', 'Catégorie', 'Nb Indicateurs']],
          body: tableData,
          styles: { font: 'helvetica', fontSize: 10 },
          headStyles: { fillColor: [41, 128, 185] },
          alternateRowStyles: { fillColor: [245, 245, 245] }
        });
        
        doc.save(`Rapport_Risques_${new Date().getTime()}.pdf`);
      } 
      else {
        // Manager or Auditor
        doc.text("Résumé des Résultats - Campagnes M-PAGe", 14, 22);
        
        const campaigns = await campaignsApi.list();
        const rmcResults = await resultsApi.rmcResults();
        const gpmResults = await resultsApi.gpmResults();
        
        doc.setFontSize(14);
        doc.text("Aperçu des Questionnaires et Campagnes :", 14, 35);
        
        doc.setFontSize(11);
        const completed = campaigns.filter(c => c.status === 'completed').length;
        doc.text(`• Total Campagnes : ${campaigns.length}`, 14, 45);
        doc.text(`• Campagnes Terminées : ${completed}`, 14, 52);
        
        doc.setFontSize(14);
        doc.text("Tableau des Campagnes :", 14, 66);

        const campaignTable = campaigns.map((c: any) => {
          const cGpm = gpmResults.find(g => g.campaign === c.id);
          return [
            c.name,
            c.organization,
            c.status === 'completed' ? 'Terminé' : 'En cours',
            `${c.progress.toFixed(0)}%`,
            cGpm ? `${(cGpm.score * 100).toFixed(1)}%` : 'En attente'
          ];
        });

        autoTable(doc, {
          startY: 72,
          head: [['Campagne', 'Organisation', 'Statut', 'Complétion', 'Score Global (GPM)']],
          body: campaignTable,
          styles: { font: 'helvetica', fontSize: 10 },
          headStyles: { fillColor: [39, 174, 96] },
        });

        doc.save(`Résultats_Questionnaires_${new Date().getTime()}.pdf`);
      }
    } catch (e) {
      console.error("Erreur PDF:", e);
      alert('Erreur lors de la génération du PDF. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  const generateExcel = async () => {
    setLoading(true);
    try {
      const wb = xlsx.utils.book_new();

      if (user?.role === 'risk_manager') {
        const data = await opageApi.risks();
        const rmms = await rmmsApi.list();
        
        const risks = Array.isArray(data) ? data : (data as any).results || [];
        
        // Sheet 1: Risks
        const risksExport = risks.map((r: any) => {
          const score = r.scores && r.scores.length > 0 ? r.scores[r.scores.length - 1] : null;
          return {
            "Nom du Risque": r.name,
            "Description": r.description,
            "Score Brut (%)": score ? parseFloat((score.score * 100).toFixed(1)) : null,
            "Niveau d'Alerte": score ? score.category : 'N/A',
            "Nombre d'indicateurs O-PAGe": r.indicators?.length || 0
          };
        });
        
        // Sheet 2: Mechanisms
        const rmmExport = rmms.map(m => ({
          "Nom du Mécanisme": m.name,
          "Description": m.description,
          "Poids configurés (Nb)": m.kp_weights.length,
          "Risque Associé": m.associated_risk_name
        }));

        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(risksExport), "Tableau de bord Risques");
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(rmmExport), "Mécanismes (RMM)");
        
        xlsx.writeFile(wb, `Export_M-PAGe_Risques_${new Date().getTime()}.xlsx`);
      } 
      else {
        // Manager / Auditor: Campaigns and results
        const campaigns = await campaignsApi.list();
        const rl = await resultsApi.readinessLevels();
        
        // Sheet 1: Campaigns
        const campExport = campaigns.map((c: any) => ({
          "Nom Campagne": c.name,
          "Organisation": c.organization,
          "Statut": c.status,
          "Questions Répondues": c.answered_items,
          "Progression Totale (%)": c.progress,
          "Date Initiale": c.launch_date
        }));
        
        // Sheet 2: Readiness Levels (Scores par pilier)
        const rlExport = rl.map(r => ({
          "Campagne ID": r.campaign,
          "Pilier M-PAGe": r.pillar_name,
          "Mécanisme RMM appliqué": r.rmm || 'Global',
          "Score de Maturité (%)": parseFloat((r.score * 100).toFixed(1))
        }));

        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(campExport), "Suivi Campagnes");
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(rlExport), "Scores Questionnaires (RL)");
        
        xlsx.writeFile(wb, `Export_M-PAGe_Resultats_${new Date().getTime()}.xlsx`);
      }
    } catch (e) {
      console.error("Erreur Excel:", e);
      alert('Erreur lors de la génération Excel. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">Module d'Exportation Intégré</h1>
        <p className="text-gray-600 mt-2">
          Générez des rapports réels (PDF et Excel) basés sur la vue complète de votre tableau de bord :
          <strong className="text-blue-700 ml-1">
            {user?.role === 'risk_manager' && "Résumés O-PAGe, Statistiques et Mécanismes RMM"}
            {(user?.role === 'manager' || user?.role === 'auditor') && "Résumés de Campagnes et Résultats des Questionnaires"}
          </strong>
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        <button 
          onClick={generatePDF} 
          disabled={loading}
          className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow text-left group disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center mb-4 group-hover:bg-red-500 transition-colors">
            {loading ? <Loader2 className="w-6 h-6 text-red-600 animate-spin" /> : <FileText className="w-6 h-6 text-red-600 group-hover:text-white transition-colors" />}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Rapport Synthétique PDF
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Génère un rapport complet structuré listant toutes les métriques de votre vue (Scores globaux, totaux, et listes d'éléments).
          </p>
          <div className="flex items-center gap-2 text-blue-600 font-medium">
            <Download className="w-4 h-4" />
            Télécharger le rapport PDF
          </div>
        </button>

        <button 
          onClick={generateExcel}
          disabled={loading}
          className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow text-left group disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4 group-hover:bg-green-500 transition-colors">
            {loading ? <Loader2 className="w-6 h-6 text-green-600 animate-spin" /> : <FileSpreadsheet className="w-6 h-6 text-green-600 group-hover:text-white transition-colors" />}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Classeur analytique Excel (.xlsx)
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Crée un fichier Excel composé de multiples onglets, contenant les données brutes de vos référentiels et résultats.
          </p>
          <div className="flex items-center gap-2 text-blue-600 font-medium">
            <Download className="w-4 h-4" />
            Télécharger le classeur Excel
          </div>
        </button>
      </div>
    </div>
  );
}
