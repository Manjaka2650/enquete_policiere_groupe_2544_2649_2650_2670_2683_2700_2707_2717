"use client";

import { useState, useEffect } from "react";

const API_BASE_URL = "http://localhost:5000";

// Composant pour ajouter un nouveau suspect
const AjouterSuspect = ({ onSuspectAdded, isLoading }) => {
  const [nouveauSuspect, setNouveauSuspect] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nouveauSuspect.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/suspects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nouveauSuspect.trim() }),
      });

      const data = await response.json();
      if (data.status === "success") {
        setNouveauSuspect("");
        onSuspectAdded();
      } else {
        alert("Erreur: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du suspect:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-form">
      <div className="input-group">
        <input
          type="text"
          value={nouveauSuspect}
          onChange={(e) => setNouveauSuspect(e.target.value)}
          placeholder="Nom du nouveau suspect..."
          disabled={isSubmitting || isLoading}
          className="add-input"
        />
        <button
          type="submit"
          disabled={isSubmitting || isLoading || !nouveauSuspect.trim()}
          className="add-button"
        >
          {isSubmitting ? (
            <>
              <span className="spinner"></span>
              Ajout...
            </>
          ) : (
            <>
              <span className="plus-icon">+</span>
              Ajouter
            </>
          )}
        </button>
      </div>
    </form>
  );
};

// Composant pour ajouter un nouveau type de crime
const AjouterCrime = ({ onCrimeAdded, isLoading }) => {
  const [nouveauCrime, setNouveauCrime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Predefined crime types
  const crimeTypes = [
    { value: "", label: "Sélectionner un type de crime..." },
    { value: "vol", label: "Vol" },
    { value: "assassinat", label: "Assassinat" },
    { value: "escroquerie", label: "Escroquerie" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nouveauCrime.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/crimes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: nouveauCrime.trim() }),
      });

      const data = await response.json();
      if (data.status === "success") {
        setNouveauCrime("");
        onCrimeAdded();
      } else {
        alert("Erreur: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du crime:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-form">
      <div className="input-group">
        <select
          value={nouveauCrime}
          onChange={(e) => setNouveauCrime(e.target.value)}
          disabled={isSubmitting || isLoading}
          className="add-input"
        >
          {crimeTypes.map((crime) => (
            <option
              key={crime.value}
              value={crime.value}
              disabled={crime.value === ""}
            >
              {crime.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isSubmitting || isLoading || !nouveauCrime.trim()}
          className="add-button"
        >
          {isSubmitting ? (
            <>
              <span className="spinner"></span>
              Ajout...
            </>
          ) : (
            <>
              <span className="plus-icon">+</span>
              Ajouter
            </>
          )}
        </button>
      </div>
    </form>
  );
};

// Composant pour gérer les indices
const GestionIndices = ({
  suspect,
  crime,
  onEvidenceAdded,
  availableEvidenceTypes,
  isLoading,
}) => {
  const [selectedEvidenceType, setSelectedEvidenceType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddEvidence = async () => {
    if (!selectedEvidenceType || !suspect || !crime) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          suspect,
          crime,
          evidence_type: selectedEvidenceType,
        }),
      });

      const data = await response.json();
      if (data.status === "success") {
        setSelectedEvidenceType("");
        onEvidenceAdded();
      } else {
        alert("Erreur: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'indice:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!suspect || !crime) {
    return (
      <div className="evidence-manager disabled">
        <div className="section-header">
          <div className="section-icon">🔍</div>
          <h3>Ajouter des Indices</h3>
        </div>
        <div className="disabled-message">
          <div className="info-icon">ℹ️</div>
          <p>Sélectionnez d'abord un suspect et un crime</p>
        </div>
      </div>
    );
  }

  return (
    <div className="evidence-manager">
      <div className="section-header">
        <div className="section-icon">🔍</div>
        <h3>Ajouter un Indice</h3>
      </div>
      <div className="selected-case">
        <span className="case-info">
          <strong>{suspect}</strong> - <em>{crime}</em>
        </span>
      </div>
      <div className="evidence-form">
        <select
          value={selectedEvidenceType}
          onChange={(e) => setSelectedEvidenceType(e.target.value)}
          disabled={isSubmitting || isLoading}
          className="evidence-select"
        >
          <option value="">Choisir un type d'indice...</option>
          {availableEvidenceTypes.map((evidence) => (
            <option key={evidence.type} value={evidence.type}>
              {evidence.description}
            </option>
          ))}
        </select>
        <button
          onClick={handleAddEvidence}
          disabled={isSubmitting || isLoading || !selectedEvidenceType}
          className="add-evidence-button"
        >
          {isSubmitting ? (
            <>
              <span className="spinner"></span>
              Ajout...
            </>
          ) : (
            <>
              <span className="plus-icon">+</span>
              Ajouter Indice
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// Composant pour les cas pré-définis (exemples rapides)
const CasPredefinis = ({ onCaseAdded }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const exemplesCas = [
    {
      suspect: "paul",
      crime: "escroquerie",
      evidence_list: ["bank_transaction"],
      description: "Paul - Escroquerie",
      details: "Transaction bancaire suspecte",
    },
    {
      suspect: "marie",
      crime: "assassinat",
      evidence_list: ["motive", "scene_presence", "fingerprint"],
      description: "Marie - Assassinat",
      details: "Mobile + Présence + Empreintes",
    },
    {
      suspect: "alex",
      crime: "vol",
      evidence_list: ["motive", "scene_presence"],
      description: "Alex - Vol",
      details: "Mobile + Présence (non coupable)",
    },
  ];

  const handleAddCase = async (cas) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/case/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cas),
      });

      const data = await response.json();
      if (data.status === "success" || data.status === "partial") {
        onCaseAdded();
        alert(`Cas "${cas.description}" ajouté avec succès!`);
      } else {
        alert("Erreur lors de l'ajout du cas");
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du cas:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="predefined-cases">
      <div className="section-header">
        <div className="section-icon">⚡</div>
        <h3>Exemple de suspect avec leurs crimes</h3>
        <span className="section-subtitle">Ajout rapide pour tester</span>
      </div>
      <div className="cases-grid">
        {exemplesCas.map((cas, index) => (
          <div key={index} className="case-card">
            <div className="case-header">
              <h4>{cas.description}</h4>
            </div>
            <div className="case-details">
              <p>{cas.details}</p>
              <div className="evidence-tags">
                {cas.evidence_list.map((evidence, idx) => (
                  <span key={idx} className="evidence-tag">
                    {evidence}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => handleAddCase(cas)}
              disabled={isSubmitting}
              className="case-add-button"
            >
              {isSubmitting ? (
                <span className="spinner"></span>
              ) : (
                <span className="plus-icon">+</span>
              )}
              Ajouter
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Composant pour gérer la base de données
const GestionBase = ({ onDataCleared, onDataRefreshed }) => {
  const [isClearing, setIsClearing] = useState(false);

  const handleClearAll = async () => {
    if (!confirm("Êtes-vous sûr de vouloir vider toute la base de données ?")) {
      return;
    }

    setIsClearing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/clear-all`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();
      if (data.status === "success") {
        onDataCleared();
        alert("Base de données vidée avec succès");
      } else {
        alert("Erreur lors du vidage: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors du vidage:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="database-management">
      <div className="section-header">
        <div className="section-icon">🗄️</div>
        <h3>Gestion des données</h3>
      </div>
      <div className="management-buttons">
        <button onClick={onDataRefreshed} className="refresh-button">
          <span className="button-icon">🔄</span>
          Actualiser
        </button>
        <button
          onClick={handleClearAll}
          disabled={isClearing}
          className="clear-button"
        >
          {isClearing ? (
            <>
              <span className="spinner"></span>
              Suppression...
            </>
          ) : (
            <>
              <span className="button-icon">🗑️</span>
              Vider la Base
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// Composant principal modifié pour inclure la gestion dynamique
const ListeSuspects = ({
  suspects,
  selectedSuspect,
  onSelectSuspect,
  onSuspectAdded,
  onSuspectRemoved,
  isLoading,
}) => {
  const handleRemoveSuspect = async (suspect, e) => {
    e.stopPropagation();
    if (!confirm(`Supprimer le suspect "${suspect}" et tous ses indices ?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/suspects/${suspect}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.status === "success") {
        onSuspectRemoved();
      } else {
        alert("Erreur lors de la suppression: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      alert("Erreur de connexion au serveur");
    }
  };

  return (
    <div className="suspects-container">
      <div className="section-header">
        <div className="section-icon">👥</div>
        <h3>Suspects</h3>
        <span className="count-badge">{suspects.length}</span>
      </div>

      <AjouterSuspect onSuspectAdded={onSuspectAdded} isLoading={isLoading} />

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Chargement des suspects...</p>
        </div>
      ) : (
        <div className="suspects-grid">
          {suspects.map((suspect) => (
            <div
              key={suspect}
              className={`suspect-card ${
                selectedSuspect === suspect ? "selected" : ""
              }`}
              onClick={() => onSelectSuspect(suspect)}
            >
              <button
                className="remove-button"
                onClick={(e) => handleRemoveSuspect(suspect, e)}
                title="Supprimer ce suspect"
              >
                ×
              </button>
              <div className="card-content">
                <div className="suspect-avatar">👤</div>
                <div className="suspect-name">
                  {suspect.charAt(0).toUpperCase() + suspect.slice(1)}
                </div>
              </div>
              {selectedSuspect === suspect && (
                <div className="selected-indicator">
                  <span>✓</span>
                </div>
              )}
            </div>
          ))}
          {suspects.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <p>Aucun suspect</p>
              <span>Ajoutez-en un ci-dessus</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Composant des crimes modifié
const DetailsCrime = ({
  crimeTypes,
  selectedCrime,
  onSelectCrime,
  onCrimeAdded,
  onCrimeRemoved,
  isLoading,
}) => {
  const crimeEmojis = {
    assassinat: "🔫",
    vol: "💰",
    escroquerie: "💳",
    vandalisme: "🔨",
    cybercrime: "💻",
    default: "⚖️",
  };

  const handleRemoveCrime = async (crime, e) => {
    e.stopPropagation();
    if (
      !confirm(`Supprimer le crime "${crime}" et tous les indices associés ?`)
    ) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/crimes/${crime}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.status === "success") {
        onCrimeRemoved();
      } else {
        alert("Erreur lors de la suppression: " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      alert("Erreur de connexion au serveur");
    }
  };

  return (
    <div className="crimes-container">
      <div className="section-header">
        <div className="section-icon">🛡️</div>
        <h3>Types de Crimes</h3>
        <span className="count-badge">{crimeTypes.length}</span>
      </div>

      <AjouterCrime onCrimeAdded={onCrimeAdded} isLoading={isLoading} />

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Chargement des crimes...</p>
        </div>
      ) : (
        <div className="crimes-grid">
          {crimeTypes.map((crime) => (
            <div
              key={crime}
              className={`crime-card ${
                selectedCrime === crime ? "selected" : ""
              }`}
              onClick={() => onSelectCrime(crime)}
            >
              <button
                className="remove-button"
                onClick={(e) => handleRemoveCrime(crime, e)}
                title="Supprimer ce crime"
              >
                ×
              </button>
              <div className="card-content">
                <div className="crime-icon">
                  {crimeEmojis[crime] || crimeEmojis.default}
                </div>
                <div className="crime-name">
                  {crime.charAt(0).toUpperCase() + crime.slice(1)}
                </div>
              </div>
              {selectedCrime === crime && (
                <div className="selected-indicator">
                  <span>✓</span>
                </div>
              )}
            </div>
          ))}
          {crimeTypes.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">⚖️</div>
              <p>Aucun crime défini</p>
              <span>Ajoutez-en un ci-dessus</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Composant pour afficher les indices
const IndicesDisplay = ({ suspect, crime, evidence, isLoadingEvidence }) => {
  if (!suspect || !crime) {
    return (
      <div className="evidence-container">
        <div className="section-header">
          <div className="section-icon">🔬</div>
          <h3>Indices</h3>
        </div>
        <div className="no-selection">
          <div className="info-icon">ℹ️</div>
          <p>Sélectionnez un suspect et un crime pour voir les indices</p>
        </div>
      </div>
    );
  }

  return (
    <div className="evidence-container">
      <div className="section-header">
        <div className="section-icon">🔬</div>
        <h3>Indices</h3>
      </div>
      <div className="case-info">
        <span className="suspect-name">
          {suspect.charAt(0).toUpperCase() + suspect.slice(1)}
        </span>
        <span className="separator">-</span>
        <span className="crime-name">{crime}</span>
      </div>

      {isLoadingEvidence ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Analyse des indices...</p>
        </div>
      ) : evidence && evidence.length > 0 ? (
        <div className="evidence-list">
          {evidence.map((ev, index) => (
            <div key={index} className="evidence-item">
              <div className="evidence-icon">🔍</div>
              <span className="evidence-text">{ev.description || ev.type}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-evidence">
          <div className="warning-icon">⚠️</div>
          <p>Aucun indice disponible</p>
          <span>Ajoutez des indices pour ce cas</span>
        </div>
      )}
    </div>
  );
};

// Composant pour afficher le résultat
const Resultat = ({
  suspect,
  crime,
  isLoading,
  result,
  reason,
  errorMessage,
}) => {
  if (!suspect || !crime) {
    return (
      <div className="result-container">
        <div className="section-header">
          <div className="section-icon">⚖️</div>
          <h3>Verdict</h3>
        </div>
        <div className="no-selection">
          <div className="info-icon">ℹ️</div>
          <p>Sélectionnez un suspect et un crime pour commencer l'enquête</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="result-container">
        <div className="section-header">
          <div className="section-icon">⚖️</div>
          <h3>Verdict</h3>
        </div>
        <div className="loading-analysis">
          <div className="analysis-spinner"></div>
          <h4>Analyse Prolog en cours...</h4>
          <p>Évaluation des preuves et indices</p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="result-container">
        <div className="section-header">
          <div className="section-icon">⚖️</div>
          <h3>Verdict</h3>
        </div>
        <div className="error-result">
          <div className="error-icon">⚠️</div>
          <div className="error-content">
            <h4>Erreur d'analyse</h4>
            <p>{errorMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="result-container">
      <div className="section-header">
        <div className="section-icon">⚖️</div>
        <h3>Verdict</h3>
      </div>
      <div
        className={`verdict ${result === "guilty" ? "guilty" : "not-guilty"}`}
      >
        <div className="verdict-icon">{result === "guilty" ? "⚖️" : "✅"}</div>
        <div className="verdict-content">
          <h4>
            {suspect.charAt(0).toUpperCase() + suspect.slice(1)} est{" "}
            <span className="verdict-status">
              {result === "guilty" ? "COUPABLE" : "NON COUPABLE"}
            </span>
          </h4>
          <p className="crime-details">
            du crime de <em>{crime}</em>
          </p>
          {reason && (
            <div className="reason-section">
              <h5>Justification :</h5>
              <p className="reason-text">{reason}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Composant de statut de connexion au serveur
const ServerStatus = ({ isConnected, isChecking }) => {
  if (isChecking) {
    return (
      <div className="server-status checking">
        <div className="status-indicator">
          <div className="checking-spinner"></div>
        </div>
        <span>Vérification du serveur...</span>
      </div>
    );
  }

  return (
    <div
      className={`server-status ${isConnected ? "connected" : "disconnected"}`}
    >
      <div className="status-indicator">
        <div
          className={`status-dot ${isConnected ? "online" : "offline"}`}
        ></div>
      </div>
      <span>
        {isConnected
          ? "Serveur Prolog connecté (DYNAMIQUE)"
          : "Serveur Prolog déconnecté"}
      </span>
    </div>
  );
};

// Composant principal de l'application
const PoliceInvestigationApp = () => {
  // États pour les données
  const [suspects, setSuspects] = useState([]);
  const [crimeTypes, setCrimeTypes] = useState([]);
  const [availableEvidenceTypes, setAvailableEvidenceTypes] = useState([]);

  // États pour les sélections
  const [selectedSuspect, setSelectedSuspect] = useState("");
  const [selectedCrime, setSelectedCrime] = useState("");

  // États pour les résultats
  const [result, setResult] = useState(null);
  const [reason, setReason] = useState("");
  const [evidence, setEvidence] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  // États pour le chargement
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isLoadingEvidence, setIsLoadingEvidence] = useState(false);

  // État de connexion au serveur
  const [isServerConnected, setIsServerConnected] = useState(false);
  const [isCheckingServer, setIsCheckingServer] = useState(true);

  // Fonction pour vérifier l'état du serveur
  const checkServerHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      const data = await response.json();
      setIsServerConnected(data.status === "healthy");
      return data.status === "healthy";
    } catch (error) {
      console.error("Erreur de connexion au serveur:", error);
      setIsServerConnected(false);
      return false;
    }
  };

  // Fonction pour charger les suspects depuis l'API
  const loadSuspects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/suspects`);
      const data = await response.json();

      if (data.status === "success") {
        setSuspects(data.suspects || []);
      } else {
        console.error("Erreur lors du chargement des suspects:", data.error);
        setErrorMessage("Impossible de charger les suspects");
      }
    } catch (error) {
      console.error("Erreur de connexion pour les suspects:", error);
      setErrorMessage("Erreur de connexion au serveur");
    }
  };

  // Fonction pour charger les types de crimes depuis l'API
  const loadCrimes = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/crimes`);
      const data = await response.json();

      if (data.status === "success") {
        setCrimeTypes(data.crimes || []);
      } else {
        console.error("Erreur lors du chargement des crimes:", data.error);
        setErrorMessage("Impossible de charger les types de crimes");
      }
    } catch (error) {
      console.error("Erreur de connexion pour les crimes:", error);
      setErrorMessage("Erreur de connexion au serveur");
    }
  };

  // Fonction pour charger les types d'indices disponibles
  const loadEvidenceTypes = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/evidence-types`);
      const data = await response.json();

      if (data.status === "success") {
        setAvailableEvidenceTypes(data.evidence_types || []);
      } else {
        console.error(
          "Erreur lors du chargement des types d'indices:",
          data.error
        );
      }
    } catch (error) {
      console.error("Erreur de connexion pour les types d'indices:", error);
    }
  };

  // Fonction pour charger les indices depuis l'API
  const loadEvidence = async (suspect, crime) => {
    if (!suspect || !crime) return;

    setIsLoadingEvidence(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/evidence/${suspect}/${crime}`
      );
      const data = await response.json();

      if (data.status === "success") {
        setEvidence(data.evidence || []);
      } else {
        console.error("Erreur lors du chargement des indices:", data.error);
        setEvidence([]);
      }
    } catch (error) {
      console.error("Erreur de connexion pour les indices:", error);
      setEvidence([]);
    } finally {
      setIsLoadingEvidence(false);
    }
  };

  // Fonction principale pour l'appel au backend Prolog
  const investigateCase = async (suspect, crime) => {
    setIsLoading(true);
    setErrorMessage("");
    setResult(null);
    setReason("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/investigate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ suspect, crime }),
      });

      const data = await response.json();

      if (data.status === "success") {
        setResult(data.verdict);
        setReason(data.reason || "");
      } else {
        setErrorMessage(data.error || "Erreur lors de l'analyse");
        console.error("Erreur API:", data.error);
      }
    } catch (error) {
      setErrorMessage("Impossible de se connecter au serveur Prolog");
      console.error("Erreur lors de l'investigation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour recharger toutes les données
  const refreshAllData = async () => {
    setIsLoadingData(true);
    await Promise.all([loadSuspects(), loadCrimes(), loadEvidenceTypes()]);
    setIsLoadingData(false);
  };

  // Chargement initial des données
  useEffect(() => {
    const initializeApp = async () => {
      setIsCheckingServer(true);

      // Vérification du serveur
      const serverOk = await checkServerHealth();
      setIsCheckingServer(false);

      if (serverOk) {
        // Chargement des données initiales
        await refreshAllData();
      }
    };

    initializeApp();
  }, []);

  // Gestionnaire de sélection de suspect
  const handleSuspectSelect = (suspect) => {
    setSelectedSuspect(suspect);

    // Réinitialiser les résultats
    setResult(null);
    setReason("");
    setErrorMessage("");

    // Charger les indices et analyser si un crime est sélectionné
    if (selectedCrime) {
      loadEvidence(suspect, selectedCrime);
      investigateCase(suspect, selectedCrime);
    }
  };

  // Gestionnaire de sélection de crime
  const handleCrimeSelect = (crime) => {
    setSelectedCrime(crime);

    // Réinitialiser les résultats
    setResult(null);
    setReason("");
    setErrorMessage("");

    // Charger les indices et analyser si un suspect est sélectionné
    if (selectedSuspect) {
      loadEvidence(selectedSuspect, crime);
      investigateCase(selectedSuspect, crime);
    }
  };

  // Gestionnaires d'événements pour les modifications de données
  const handleDataChange = () => {
    refreshAllData();
    // Recharger l'analyse si un cas est sélectionné
    if (selectedSuspect && selectedCrime) {
      loadEvidence(selectedSuspect, selectedCrime);
      investigateCase(selectedSuspect, selectedCrime);
    }
  };

  const handleDataCleared = () => {
    // Réinitialiser toutes les sélections et résultats
    setSelectedSuspect("");
    setSelectedCrime("");
    setResult(null);
    setReason("");
    setEvidence([]);
    setErrorMessage("");
    refreshAllData();
  };

  // Fonction pour reconnecter au serveur
  const reconnectToServer = async () => {
    setIsCheckingServer(true);
    const serverOk = await checkServerHealth();
    setIsCheckingServer(false);

    if (serverOk) {
      await refreshAllData();
      setErrorMessage("");
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-main">
            <h1>🚔 Système d'Enquête Policière</h1>
            <p className="header-subtitle">
              Interface React avec gestion dynamique des données - Python-Prolog
            </p>
          </div>
          <ServerStatus
            isConnected={isServerConnected}
            isChecking={isCheckingServer}
          />
          {!isServerConnected && !isCheckingServer && (
            <button className="reconnect-button" onClick={reconnectToServer}>
              <span className="button-icon">🔄</span>
              Reconnecter au serveur
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {!isServerConnected ? (
          <div className="server-error">
            <div className="error-icon">⚠️</div>
            <h3>Serveur non disponible</h3>
            <p>
              Assurez-vous que le serveur Python dynamique est démarré sur le
              port 5000:
            </p>
            <code>python server_dynamique.py</code>
            <button className="retry-button" onClick={reconnectToServer}>
              <span className="button-icon">🔄</span>
              Réessayer
            </button>
          </div>
        ) : (
          <div className="app-content">
            {/* Section de gestion rapide */}
            <div className="quick-actions">
              <CasPredefinis onCaseAdded={handleDataChange} />
              <GestionBase
                onDataCleared={handleDataCleared}
                onDataRefreshed={refreshAllData}
              />
            </div>

            {/* Section de sélection */}
            <div className="selection-section">
              <ListeSuspects
                suspects={suspects}
                selectedSuspect={selectedSuspect}
                onSelectSuspect={handleSuspectSelect}
                onSuspectAdded={handleDataChange}
                onSuspectRemoved={handleDataChange}
                isLoading={isLoadingData}
              />

              <DetailsCrime
                crimeTypes={crimeTypes}
                selectedCrime={selectedCrime}
                onSelectCrime={handleCrimeSelect}
                onCrimeAdded={handleDataChange}
                onCrimeRemoved={handleDataChange}
                isLoading={isLoadingData}
              />
            </div>

            {/* Section d'ajout d'indices */}
            <div className="evidence-management">
              <GestionIndices
                suspect={selectedSuspect}
                crime={selectedCrime}
                onEvidenceAdded={handleDataChange}
                availableEvidenceTypes={availableEvidenceTypes}
                isLoading={isLoadingData}
              />
            </div>

            {/* Section d'analyse */}
            <div className="analysis-section">
              <IndicesDisplay
                suspect={selectedSuspect}
                crime={selectedCrime}
                evidence={evidence}
                isLoadingEvidence={isLoadingEvidence}
              />

              <Resultat
                suspect={selectedSuspect}
                crime={selectedCrime}
                isLoading={isLoading}
                result={result}
                reason={reason}
                errorMessage={errorMessage}
              />
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .app {
          min-height: 100vh;
          background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          color: #333;
          padding: 20px;
        }

        .app-header {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 30px;
          margin-bottom: 30px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .header-main h1 {
          margin: 0 0 10px 0;
          color: #1e3c72;
          font-size: 2.5rem;
          font-weight: 700;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .header-subtitle {
          margin: 0 0 20px 0;
          color: #64748b;
          font-size: 1.1rem;
          font-weight: 400;
        }

        .server-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 25px;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 15px;
          transition: all 0.3s ease;
        }

        .server-status.connected {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .server-status.disconnected {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .server-status.checking {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
        }

        .status-indicator {
          display: flex;
          align-items: center;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .status-dot.online {
          background: #10b981;
        }

        .status-dot.offline {
          background: #ef4444;
        }

        .checking-spinner {
          width: 12px;
          height: 12px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .reconnect-button, .retry-button {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .reconnect-button:hover, .retry-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .server-error {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 60px 40px;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          max-width: 600px;
          margin: 0 auto;
        }

        .server-error .error-icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }

        .server-error h3 {
          color: #dc2626;
          margin-bottom: 15px;
          font-size: 1.5rem;
        }

        .server-error code {
          background: #f1f5f9;
          padding: 12px 16px;
          border-radius: 8px;
          font-family: 'Monaco', 'Courier New', monospace;
          color: #1e293b;
          display: inline-block;
          margin: 20px 0;
          border: 1px solid #e2e8f0;
        }

        .app-main {
          max-width: 1400px;
          margin: 0 auto;
        }

        .app-content {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .quick-actions {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 30px;
        }

        .selection-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
        }

        .evidence-management {
          display: flex;
          justify-content: center;
        }

        .analysis-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
        }

        /* Styles communs pour les conteneurs */
        .suspects-container,
        .crimes-container,
        .evidence-container,
        .result-container,
        .evidence-manager,
        .predefined-cases,
        .database-management {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 25px;
          padding-bottom: 15px;
          border-bottom: 2px solid #f1f5f9;
        }

        .section-icon {
          font-size: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          border-radius: 12px;
          color: white;
        }

        .section-header h3 {
          margin: 0;
          color: #1e293b;
          font-size: 1.3rem;
          font-weight: 600;
          flex: 1;
        }

        .section-subtitle {
          color: #64748b;
          font-size: 0.85rem;
          font-weight: 400;
        }

        .count-badge {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          min-width: 24px;
          text-align: center;
        }

        /* Formulaires d'ajout */
        .add-form {
          margin-bottom: 25px;
        }

        .input-group {
          display: flex;
          gap: 12px;
          align-items: stretch;
        }

        .add-input {
          flex: 1;
          padding: 14px 18px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          background: white;
          color:black;
        }

        .add-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .add-input:disabled {
          background: #f8fafc;
          color: #94a3b8;
        }

        .add-button, .add-evidence-button {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          padding: 14px 20px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .add-button:hover, .add-evidence-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
        }

        .add-button:disabled, .add-evidence-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .plus-icon {
          font-weight: bold;
          font-size: 1.1rem;
        }

        /* Grilles de cartes */
        .suspects-grid,
        .crimes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 16px;
        }

        .suspect-card,
        .crime-card {
          position: relative;
          background: #f8fafc;
          border: 2px solid transparent;
          border-radius: 16px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
          overflow: hidden;
        }

        .suspect-card:hover,
        .crime-card:hover {
          background: #f1f5f9;
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
        }

        .suspect-card.selected,
        .crime-card.selected {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          border-color: #1d4ed8;
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 24px rgba(59, 130, 246, 0.3);
        }

        .card-content {
          position: relative;
          z-index: 1;
        }

        .suspect-avatar,
        .crime-icon {
          font-size: 2.5rem;
          margin-bottom: 12px;
          display: block;
        }

        .suspect-name,
        .crime-name {
          font-weight: 600;
          font-size: 0.95rem;
          line-height: 1.3;
        }

        .remove-button {
          position: absolute;
          top: 8px;
          right: 8px;
          background: rgba(239, 68, 68, 0.9);
          color: white;
          border: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: all 0.3s ease;
          z-index: 2;
        }

        .suspect-card:hover .remove-button,
        .crime-card:hover .remove-button {
          opacity: 1;
        }

        .remove-button:hover {
          background: #dc2626;
          transform: scale(1.1);
        }

        .selected-indicator {
          position: absolute;
          bottom: 8px;
          right: 8px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
        }

        /* États vides et de chargement */
        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #64748b;
          grid-column: 1 / -1;
        }

        .empty-icon {
          font-size: 3rem;
          margin-bottom: 15px;
          opacity: 0.5;
        }

        .empty-state p {
          margin: 0 0 5px 0;
          font-weight: 500;
          font-size: 1.1rem;
        }

        .empty-state span {
          font-size: 0.9rem;
          opacity: 0.8;
        }

        .loading-state {
          text-align: center;
          padding: 40px 20px;
          color: #3b82f6;
        }

        .loading-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid #e2e8f0;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }

        .loading-state p {
          margin: 0;
          font-weight: 500;
        }

        /* Gestion des indices */
        .evidence-manager.disabled {
          opacity: 0.6;
        }

        .disabled-message,
        .no-selection {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 12px;
          color: #64748b;
        }

        .info-icon {
          font-size: 1.2rem;
          color: #3b82f6;
        }

        .selected-case {
          background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
          padding: 15px 20px;
          border-radius: 12px;
          margin-bottom: 20px;
          border-left: 4px solid #3b82f6;
        }

        .case-info {
          font-size: 0.95rem;
          color: #1e293b;
        }

        .evidence-form {
          display: flex;
          gap: 12px;
          align-items: stretch;
        }

        .evidence-select {
          flex: 1;
          padding: 14px 18px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.95rem;
          background: white;
          transition: all 0.3s ease;
        }

        .evidence-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        /* Cas prédéfinis */
        .cases-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .case-card {
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 20px;
          transition: all 0.3s ease;
        }

        .case-card:hover {
          border-color: #3b82f6;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
        }

        .case-header h4 {
          margin: 0 0 10px 0;
          color: #1e293b;
          font-size: 1.1rem;
          font-weight: 600;
        }

        .case-details p {
          margin: 0 0 15px 0;
          color: #64748b;
          font-size: 0.9rem;
        }

        .evidence-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 15px;
        }

        .evidence-tag {
          background: #e0f2fe;
          color: #0369a1;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .case-add-button {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.3s ease;
          width: 100%;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
        }

        .case-add-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }

        .case-add-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* Gestion de base */
        .management-buttons {
          display: flex;
          gap: 12px;
        }

        .refresh-button {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          flex: 1;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .refresh-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
        }

        .clear-button {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          flex: 1;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .clear-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
        }

        .clear-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .button-icon {
          font-size: 1rem;
        }

        /* Affichage des indices */
        .case-info {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
          padding: 15px 20px;
          background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
          border-radius: 12px;
          border-left: 4px solid #3b82f6;
        }

        .suspect-name {
          font-weight: 600;
          color: #1e293b;
        }

        .separator {
          color: #64748b;
          font-weight: 500;
        }

        .crime-name {
          font-style: italic;
          color: #1e293b;
        }

        .evidence-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .evidence-item {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #f8fafc;
          padding: 15px 18px;
          border-radius: 12px;
          border-left: 4px solid #10b981;
          transition: all 0.3s ease;
        }

        .evidence-item:hover {
          background: #f1f5f9;
          transform: translateX(4px);
        }

        .evidence-icon {
          font-size: 1.1rem;
          color: #10b981;
        }

        .evidence-text {
          color: #1e293b;
          font-weight: 500;
        }

        .no-evidence {
          text-align: center;
          padding: 30px 20px;
          color: #64748b;
        }

        .warning-icon {
          font-size: 2rem;
          margin-bottom: 10px;
          color: #f59e0b;
        }

        .no-evidence p {
          margin: 0 0 5px 0;
          font-weight: 500;
        }

        .no-evidence span {
          font-size: 0.9rem;
          opacity: 0.8;
        }

        /* Résultats */
        .loading-analysis {
          text-align: center;
          padding: 40px 20px;
          color: #3b82f6;
        }

        .analysis-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e2e8f0;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }

        .loading-analysis h4 {
          margin: 0 0 8px 0;
          font-size: 1.2rem;
          font-weight: 600;
        }

        .loading-analysis p {
          margin: 0;
          font-size: 0.9rem;
          opacity: 0.8;
        }

        .error-result {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          padding: 20px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 12px;
          color: #991b1b;
        }

        .error-icon {
          font-size: 1.5rem;
          color: #dc2626;
          flex-shrink: 0;
        }

        .error-content h4 {
          margin: 0 0 8px 0;
          font-size: 1.1rem;
          font-weight: 600;
        }

        .error-content p {
          margin: 0;
          font-size: 0.9rem;
        }

        .verdict {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          padding: 25px;
          border-radius: 16px;
          position: relative;
          overflow: hidden;
        }

        .verdict.guilty {
          background: linear-gradient(135deg, #dc2626, #991b1b);
          color: white;
          box-shadow: 0 8px 24px rgba(220, 38, 38, 0.3);
        }

        .verdict.not-guilty {
          background: linear-gradient(135deg, #059669, #047857);
          color: white;
          box-shadow: 0 8px 24px rgba(5, 150, 105, 0.3);
        }

        .verdict-icon {
          font-size: 2.5rem;
          flex-shrink: 0;
        }

        .verdict-content {
          flex: 1;
        }

        .verdict-content h4 {
          margin: 0 0 8px 0;
          font-size: 1.3rem;
          font-weight: 700;
          line-height: 1.3;
        }

        .verdict-status {
          font-size: 1.4rem;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .crime-details {
          margin: 0 0 15px 0;
          font-size: 1rem;
          opacity: 0.9;
        }

        .reason-section {
          background: rgba(255, 255, 255, 0.1);
          padding: 15px;
          border-radius: 8px;
          margin-top: 15px;
        }

        .reason-section h5 {
          margin: 0 0 8px 0;
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          opacity: 0.9;
        }

        .reason-text {
          margin: 0;
          font-size: 0.95rem;
          line-height: 1.4;
          opacity: 0.95;
        }

        /* Animations */
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .quick-actions {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .app {
            padding: 15px;
          }

          .header-main h1 {
            font-size: 2rem;
          }

          .selection-section,
          .analysis-section {
            grid-template-columns: 1fr;
          }

          .quick-actions {
            grid-template-columns: 1fr;
          }

          .suspects-grid,
          .crimes-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .cases-grid {
            grid-template-columns: 1fr;
          }

          .input-group {
            flex-direction: column;
          }

          .evidence-form {
            flex-direction: column;
          }

          .management-buttons {
            flex-direction: column;
          }

          .verdict {
            flex-direction: column;
            text-align: center;
          }

          .verdict-icon {
            align-self: center;
          }
        }


          }

          .verdict-icon {
            align-self: center;
          }
        }
      `}</style>
    </div>
  );
};

export default PoliceInvestigationApp;
