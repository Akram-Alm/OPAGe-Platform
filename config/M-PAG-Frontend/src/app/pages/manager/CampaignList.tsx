import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { campaignsApi, Campaign } from '../../services/api';
import { Calendar, CheckCircle, Clock, ArrowRight, Download, Upload, Loader2, TrendingUp } from 'lucide-react';

export function CampaignList() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [importingId, setImportingId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const data = await campaignsApi.list();
      setCampaigns(data);
    } catch (error) {
      console.error("Erreur lors du chargement des campagnes", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (id: number) => {
    try {
      const blob = await campaignsApi.exportTemplate(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Template_Campaign_${id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erreur lors de l'export", error);
      alert("Erreur lors de la génération du modèle Excel.");
    }
  };

  const handleImportClick = (id: number) => {
    setSelectedCampaignId(id);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCampaignId) return;

    setImportingId(selectedCampaignId);
    try {
      const res = await campaignsApi.importResponses(selectedCampaignId, file);
      alert(`Import réussi : ${res.message}`);
      fetchCampaigns(); // Refresh to update progress
    } catch (error: any) {
      console.error("Erreur d'importation", error);
      alert(`Erreur d'importation : ${error.message || "Veuillez vérifier le format du fichier."}`);
    } finally {
      setImportingId(null);
      setSelectedCampaignId(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateCampaign = async () => {
    const name = prompt("Nom de la nouvelle campagne :");
    if (!name) return;
    
    try {
      await campaignsApi.create({ name, organization: "ENSIAS" });
      fetchCampaigns();
    } catch (error) {
      console.error("Erreur creation campagne", error);
      alert("Erreur lors de la création de la campagne.");
    }
  };

  const handleCompute = async (id: number) => {
    try {
      setImportingId(id); // Use importingId as a loading state for compute too
      await campaignsApi.compute(id);
      alert("Calculs terminés ! Vous pouvez voir les résultats.");
      fetchCampaigns();
    } catch (error) {
      console.error("Erreur calculs", error);
      alert("Erreur lors du calcul des résultats.");
    } finally {
      setImportingId(null);
    }
  };

  const handleDeleteCampaign = async (id: number) => {
    const confirmed = confirm('Voulez-vous vraiment supprimer cette campagne ?');
    if (!confirmed) return;

    try {
      await campaignsApi.delete(id);
      alert('Campagne supprimée.');
      fetchCampaigns();
    } catch (error) {
      console.error('Erreur suppression campagne', error);
      alert('Erreur lors de la suppression de la campagne.');
    }
  };

  if (loading) return <div className="p-8">Chargement...</div>;

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">
              Mes campagnes d'évaluation
            </h1>
            <p className="text-gray-600 mt-2">
              Gérez vos évaluations de capacité institutionnelle
            </p>
          </div>
          <button
            onClick={handleCreateCampaign}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <ArrowRight className="w-4 h-4 rotate-[-90deg]" />
            Nouvelle Campagne
          </button>
        </div>
      </div>

      <div className="grid gap-6">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {campaign.name}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Lancée le{' '}
                      {new Date(campaign.launch_date || new Date()).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {campaign.status === 'completed' ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-green-600 font-medium">
                          Complétée
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-blue-600 font-medium">
                          En cours
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">Progression</span>
                <span className="font-medium text-gray-900">
                  {campaign.progress}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    campaign.status === 'completed'
                      ? 'bg-green-600'
                      : 'bg-blue-600'
                  }`}
                  style={{ width: `${campaign.progress}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {campaign.status === 'completed' ? (
                campaign.progress > 0 ? (
                  <>
                    <Link
                      to={`/campaigns/${campaign.id}/results`}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Voir les résultats
                    </Link>
                    <button
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      Supprimer
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-200 text-gray-600 rounded-lg"
                      disabled
                    >
                      <Clock className="w-4 h-4" />
                      Pas de réponses
                    </button>
                    <button
                      onClick={() => handleImportClick(campaign.id)}
                      disabled={importingId === campaign.id}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      Importer
                    </button>
                    <button
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      Supprimer
                    </button>
                  </>
                )
              ) : (
                <>
                  <button
                    onClick={() => handleExport(campaign.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Modèle
                  </button>
                  <button
                    onClick={() => handleImportClick(campaign.id)}
                    disabled={importingId === campaign.id}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Importer
                  </button>
                  {campaign.progress > 0 && (
                    <button
                      onClick={() => handleCompute(campaign.id)}
                      disabled={importingId === campaign.id}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {importingId === campaign.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                      Calculer les scores
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteCampaign(campaign.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Supprimer
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Hidden file input for Excel/CSV upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx, .xls, .csv"
        className="hidden"
      />
    </div>
  );
}
