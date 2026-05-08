import React, { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { factorsApi } from '../../services/api';
import { toast } from 'sonner';

interface AddEditFactorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  factor?: { id: number; name: string; code: string };
  dimensionName: string;
  dimensionId?: number;
}

export function AddEditFactorModal({
  isOpen,
  onClose,
  onSuccess,
  factor,
  dimensionName,
  dimensionId,
}: AddEditFactorModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(factor?.name || '');
      setCode(factor?.code || '');
    }
  }, [isOpen, factor]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dimensionId && !factor) return;

    setIsSubmitting(true);
    try {
      if (factor) {
        await factorsApi.update(factor.id, { name, code });
        toast.success('Facteur modifié avec succès');
      } else {
        await factorsApi.create({ dimension: dimensionId!, name, code });
        toast.success('Facteur ajouté avec succès');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la sauvegarde du facteur');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full m-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {factor ? 'Modifier' : 'Ajouter'} un facteur
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dimension
            </label>
            <input
              type="text"
              value={dimensionName}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
            />
          </div>

          <div>
            <label
              htmlFor="factor-code"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="factor-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: G-F1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="factor-name"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Nom du facteur <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="factor-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Comité de supervision IA"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
