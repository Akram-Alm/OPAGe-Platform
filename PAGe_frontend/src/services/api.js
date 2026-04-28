import axios from 'axios';

const API = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
});

// Récupérer tous les risques
export const getRisks = () => API.get('/risks/');

// Récupérer les indicateurs d'un risque
export const getIndicators = (riskId) => API.get(`/indicators/?risk=${riskId}`);

// Envoyer une valeur d'indicateur
export const postIndicatorValue = (data) => API.post('/indicator-values/', data);

// Calculer le score d'un risque
export const computeScore = (riskId) => API.post(`/risks/${riskId}/compute-score/`);