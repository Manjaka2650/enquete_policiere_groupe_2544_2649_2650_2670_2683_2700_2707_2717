from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
import os
import sys
from typing import Dict, List, Any, Optional

# Import de pyswip pour l'intégration Prolog
try:
    from pyswip import Prolog
    PROLOG_AVAILABLE = True
except ImportError as e:
    print("ERREUR: pyswip n'est pas installé!")
    print("Installez-le avec: pip install pyswip")
    print(f"Détails: {e}")
    PROLOG_AVAILABLE = False
    sys.exit(1)

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Création de l'application Flask
app = Flask(__name__)

# Configuration CORS
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"])

class DynamicPrologManager:
    """
    Gestionnaire d'intégration Python-Prolog avec support dynamique
    
    Cette classe permet d'ajouter/supprimer suspects, crimes et indices
    en temps réel dans la base de connaissances Prolog.
    """
    
    def __init__(self, prolog_file: str = "enquete.pl"):
        self.prolog_file = prolog_file
        self.prolog = None
        self.is_loaded = False
        
        # Traductions des indices pour l'affichage
        self.evidence_translations = {
            "has_motive": "🎯 Possède un mobile",
            "was_near_crime_scene": "📍 Présent sur les lieux", 
            "has_fingerprint_on_weapon": "🔍 Empreintes sur l'arme",
            "eyewitness_identification": "👁️ Identifié par témoin",
            "has_bank_transaction": "💸 Transaction bancaire suspecte",
            "owns_fake_identity": "🆔 Fausse identité"
        }
        
        # Types d'indices disponibles
        self.evidence_types = {
            "motive": "add_motive",
            "scene_presence": "add_scene_presence", 
            "fingerprint": "add_fingerprint",
            "eyewitness": "add_eyewitness",
            "bank_transaction": "add_bank_transaction",
            "fake_identity": "add_fake_identity"
        }
        
        # Initialisation de la connexion Prolog
        self._initialize_prolog()
    
    def _initialize_prolog(self):
        """Initialise la connexion Prolog et charge le fichier de connaissances"""
        try:
            # Vérification de l'existence du fichier Prolog
            if not os.path.exists(self.prolog_file):
                raise FileNotFoundError(f"Fichier Prolog non trouvé: {self.prolog_file}")
            
            # Création de l'instance Prolog
            self.prolog = Prolog()
            
            # Chargement du fichier de connaissances
            prolog_path = os.path.abspath(self.prolog_file)
            logger.info(f"Chargement du fichier Prolog dynamique: {prolog_path}")
            
            # Commande Prolog pour charger le fichier
            consult_query = f"consult('{prolog_path}')"
            list(self.prolog.query(consult_query))
            
            self.is_loaded = True
            logger.info("✅ Base de connaissances Prolog dynamique chargée avec succès")
            
            # Test de la connexion
            self._test_prolog_connection()
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'initialisation Prolog: {e}")
            self.is_loaded = False
            raise
    
    def _test_prolog_connection(self):
        """Teste la connexion Prolog avec une requête simple"""
        try:
            # Test avec une requête de base
            test_results = list(self.prolog.query("show_current_state"))
            logger.info("✅ Test de connexion Prolog dynamique réussi")
        except Exception as e:
            logger.error(f"❌ Erreur lors du test de connexion Prolog: {e}")
    
    # =============================================================================
    # GESTION DYNAMIQUE DES SUSPECTS
    # =============================================================================
    
    def add_suspect(self, suspect_name: str) -> Dict[str, Any]:
        """Ajoute un nouveau suspect dans la base Prolog"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            suspect_name = suspect_name.lower().strip()
            
            # Exécution de la requête Prolog pour ajouter le suspect
            query = f"add_suspect({suspect_name})"
            list(self.prolog.query(query))
            
            logger.info(f"✅ Suspect ajouté: {suspect_name}")
            return {
                "success": True,
                "message": f"Suspect '{suspect_name}' ajouté avec succès",
                "suspect": suspect_name
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'ajout du suspect {suspect_name}: {e}")
            return {"error": str(e), "success": False}
    
    def remove_suspect(self, suspect_name: str) -> Dict[str, Any]:
        """Supprime un suspect et tous ses indices de la base Prolog"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            suspect_name = suspect_name.lower().strip()
            
            # Exécution de la requête Prolog pour supprimer le suspect
            query = f"remove_suspect({suspect_name})"
            list(self.prolog.query(query))
            
            logger.info(f"✅ Suspect supprimé: {suspect_name}")
            return {
                "success": True,
                "message": f"Suspect '{suspect_name}' supprimé avec succès",
                "suspect": suspect_name
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la suppression du suspect {suspect_name}: {e}")
            return {"error": str(e), "success": False}
    
    # =============================================================================
    # GESTION DYNAMIQUE DES CRIMES
    # =============================================================================
    
    def add_crime_type(self, crime_type: str) -> Dict[str, Any]:
        """Ajoute un nouveau type de crime dans la base Prolog"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            crime_type = crime_type.lower().strip()
            
            # Exécution de la requête Prolog pour ajouter le type de crime
            query = f"add_crime_type({crime_type})"
            list(self.prolog.query(query))
            
            logger.info(f"✅ Type de crime ajouté: {crime_type}")
            return {
                "success": True,
                "message": f"Type de crime '{crime_type}' ajouté avec succès",
                "crime_type": crime_type
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'ajout du type de crime {crime_type}: {e}")
            return {"error": str(e), "success": False}
    
    def remove_crime_type(self, crime_type: str) -> Dict[str, Any]:
        """Supprime un type de crime et tous les indices associés"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            crime_type = crime_type.lower().strip()
            
            # Exécution de la requête Prolog pour supprimer le type de crime
            query = f"remove_crime_type({crime_type})"
            list(self.prolog.query(query))
            
            logger.info(f"✅ Type de crime supprimé: {crime_type}")
            return {
                "success": True,
                "message": f"Type de crime '{crime_type}' supprimé avec succès",
                "crime_type": crime_type
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la suppression du type de crime {crime_type}: {e}")
            return {"error": str(e), "success": False}
    
    # =============================================================================
    # GESTION DYNAMIQUE DES INDICES
    # =============================================================================
    
    def add_evidence(self, suspect: str, crime: str, evidence_type: str) -> Dict[str, Any]:
        """Ajoute un indice spécifique pour un suspect et un crime"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            suspect = suspect.lower().strip()
            crime = crime.lower().strip()
            evidence_type = evidence_type.lower().strip()
            
            # Vérification que le type d'indice est valide
            if evidence_type not in self.evidence_types:
                return {
                    "error": f"Type d'indice non valide: {evidence_type}",
                    "valid_types": list(self.evidence_types.keys()),
                    "success": False
                }
            
            # Construction de la requête Prolog
            prolog_predicate = self.evidence_types[evidence_type]
            query = f"{prolog_predicate}({suspect}, {crime})"
            
            # Exécution de la requête
            list(self.prolog.query(query))
            
            logger.info(f"✅ Indice ajouté: {suspect}/{crime}/{evidence_type}")
            return {
                "success": True,
                "message": f"Indice '{evidence_type}' ajouté pour {suspect}/{crime}",
                "suspect": suspect,
                "crime": crime,
                "evidence_type": evidence_type
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'ajout de l'indice: {e}")
            return {"error": str(e), "success": False}
    
    def add_multiple_evidence(self, suspect: str, crime: str, evidence_list: List[str]) -> Dict[str, Any]:
        """Ajoute plusieurs indices d'un coup pour un suspect et un crime"""
        try:
            results = []
            errors = []
            
            for evidence_type in evidence_list:
                result = self.add_evidence(suspect, crime, evidence_type)
                if result.get("success"):
                    results.append(evidence_type)
                else:
                    errors.append({"evidence_type": evidence_type, "error": result.get("error")})
            
            return {
                "success": len(errors) == 0,
                "added_evidence": results,
                "errors": errors,
                "total_added": len(results),
                "total_errors": len(errors)
            }
            
        except Exception as e:
            return {"error": str(e), "success": False}
    
    # =============================================================================
    # MÉTHODES EXISTANTES (COMPATIBILITÉ)
    # =============================================================================
    
    def get_all_suspects(self) -> List[str]:
        """Récupère tous les suspects depuis Prolog"""
        try:
            if not self.is_loaded:
                return []
            
            query = "get_all_suspects(Suspects)"
            results = list(self.prolog.query(query))
            
            if results:
                suspects_list = results[0]['Suspects']
                logger.info(f"Suspects récupérés depuis Prolog: {suspects_list}")
                return suspects_list
            
            return []
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des suspects: {e}")
            return []
    
    def get_all_crimes(self) -> List[str]:
        """Récupère tous les types de crimes depuis Prolog"""
        try:
            if not self.is_loaded:
                return []
            
            query = "get_all_crimes(Crimes)"
            results = list(self.prolog.query(query))
            
            if results:
                crimes_list = results[0]['Crimes']
                logger.info(f"Types de crimes récupérés depuis Prolog: {crimes_list}")
                return crimes_list
            
            return []
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des crimes: {e}")
            return []
    
    def get_evidence(self, suspect: str, crime: str) -> Dict[str, Any]:
        """Récupère les indices pour un suspect et un crime depuis Prolog"""
        try:
            if not self.is_loaded:
                return {"error": "Base de connaissances Prolog non chargée"}
            
            query = f"get_evidence({suspect}, {crime}, Evidence)"
            results = list(self.prolog.query(query))
            
            evidence_list = []
            if results:
                raw_evidence = results[0]['Evidence']
                
                for evidence_item in raw_evidence:
                    evidence_list.append({
                        "type": evidence_item,
                        "description": self.evidence_translations.get(
                            evidence_item, 
                            evidence_item
                        )
                    })
            
            return {
                "suspect": suspect,
                "crime": crime,
                "evidence": evidence_list,
                "evidence_count": len(evidence_list)
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des indices: {e}")
            return {"error": f"Erreur Prolog: {str(e)}"}
    
    def is_guilty(self, suspect: str, crime: str) -> Dict[str, Any]:
        """Détermine la culpabilité d'un suspect pour un crime via Prolog"""
        try:
            if not self.is_loaded:
                return {
                    "error": "Base de connaissances Prolog non chargée",
                    "verdict": "error"
                }
            
            # Vérification de l'existence du suspect
            suspect_check = list(self.prolog.query(f"suspect_exists({suspect})"))
            if not suspect_check:
                return {
                    "error": f"Suspect '{suspect}' non trouvé dans la base Prolog",
                    "verdict": "error"
                }
            
            # Vérification de l'existence du type de crime
            crime_check = list(self.prolog.query(f"crime_exists({crime})"))
            if not crime_check:
                return {
                    "error": f"Type de crime '{crime}' non supporté",
                    "verdict": "error"
                }
            
            # Requête principale de culpabilité
            guilt_query = f"is_guilty({suspect}, {crime})"
            guilt_results = list(self.prolog.query(guilt_query))
            
            # Détermination du verdict
            is_suspect_guilty = len(guilt_results) > 0
            verdict = "guilty" if is_suspect_guilty else "not_guilty"
            
            # Récupération de la raison via Prolog
            reason_query = f"analyze_guilt({suspect}, {crime}, Reason)"
            reason_results = list(self.prolog.query(reason_query))
            
            reason = "Analyse non disponible"
            if reason_results:
                reason = reason_results[0]['Reason']
            
            # Récupération des indices
            evidence_data = self.get_evidence(suspect, crime)
            
            logger.info(f"Analyse Prolog: {suspect}/{crime} = {verdict}")
            
            return {
                "suspect": suspect,
                "crime": crime,
                "verdict": verdict,
                "reason": reason,
                "evidence": evidence_data.get("evidence", []),
                "evidence_count": evidence_data.get("evidence_count", 0)
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de l'analyse de culpabilité: {e}")
            return {
                "error": f"Erreur Prolog: {str(e)}",
                "verdict": "error"
            }
    
    def clear_all_data(self) -> Dict[str, Any]:
        """Vide complètement la base de données"""
        try:
            if not self.is_loaded:
                return {"error": "Base Prolog non chargée", "success": False}
            
            query = "clear_all_data"
            list(self.prolog.query(query))
            
            logger.info("✅ Base de données vidée complètement")
            return {
                "success": True,
                "message": "Base de données vidée avec succès"
            }
            
        except Exception as e:
            logger.error(f"❌ Erreur lors du vidage de la base: {e}")
            return {"error": str(e), "success": False}

# Instance globale du gestionnaire Prolog
prolog_manager = None

def initialize_prolog_manager():
    """Initialise le gestionnaire Prolog global"""
    global prolog_manager
    try:
        prolog_manager = DynamicPrologManager("enquete.pl")
        return True
    except Exception as e:
        logger.error(f"Impossible d'initialiser le gestionnaire Prolog: {e}")
        return False

# =============================================================================
# NOUVELLES ROUTES API - GESTION DYNAMIQUE DES DONNÉES
# =============================================================================

@app.route('/api/suspects', methods=['POST'])
def add_suspect():
    """Ajoute un nouveau suspect dans la base Prolog"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        if not data or 'name' not in data:
            return jsonify({
                "error": "Paramètre 'name' requis",
                "status": "error"
            }), 400
        
        suspect_name = data['name'].lower().strip()
        
        if not suspect_name:
            return jsonify({
                "error": "Le nom du suspect ne peut pas être vide",
                "status": "error"
            }), 400
        
        logger.info(f"🏷️ Ajout de suspect demandé: {suspect_name}")
        
        result = prolog_manager.add_suspect(suspect_name)
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans add_suspect: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/suspects/<suspect_name>', methods=['DELETE'])
def remove_suspect(suspect_name: str):
    """Supprime un suspect de la base Prolog"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        suspect_name = suspect_name.lower().strip()
        
        logger.info(f"🗑️ Suppression de suspect demandée: {suspect_name}")
        
        result = prolog_manager.remove_suspect(suspect_name)
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans remove_suspect: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/crimes', methods=['POST'])
def add_crime_type():
    """Ajoute un nouveau type de crime dans la base Prolog"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        if not data or 'type' not in data:
            return jsonify({
                "error": "Paramètre 'type' requis",
                "status": "error"
            }), 400
        
        crime_type = data['type'].lower().strip()
        
        if not crime_type:
            return jsonify({
                "error": "Le type de crime ne peut pas être vide",
                "status": "error"
            }), 400
        
        logger.info(f"🏷️ Ajout de type de crime demandé: {crime_type}")
        
        result = prolog_manager.add_crime_type(crime_type)
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans add_crime_type: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/crimes/<crime_type>', methods=['DELETE'])
def remove_crime_type(crime_type: str):
    """Supprime un type de crime de la base Prolog"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        crime_type = crime_type.lower().strip()
        
        logger.info(f"🗑️ Suppression de type de crime demandée: {crime_type}")
        
        result = prolog_manager.remove_crime_type(crime_type)
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans remove_crime_type: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/evidence', methods=['POST'])
def add_evidence():
    """Ajoute un indice pour un suspect et un crime"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        required_fields = ['suspect', 'crime', 'evidence_type']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                "error": f"Paramètres manquants: {', '.join(missing_fields)}",
                "status": "error"
            }), 400
        
        suspect = data['suspect'].lower().strip()
        crime = data['crime'].lower().strip()
        evidence_type = data['evidence_type'].lower().strip()
        
        logger.info(f"🔍 Ajout d'indice demandé: {suspect}/{crime}/{evidence_type}")
        
        result = prolog_manager.add_evidence(suspect, crime, evidence_type)
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans add_evidence: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/evidence/bulk', methods=['POST'])
def add_bulk_evidence():
    """Ajoute plusieurs indices d'un coup pour un suspect et un crime"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        required_fields = ['suspect', 'crime', 'evidence_list']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                "error": f"Paramètres manquants: {', '.join(missing_fields)}",
                "status": "error"
            }), 400
        
        suspect = data['suspect'].lower().strip()
        crime = data['crime'].lower().strip()
        evidence_list = data['evidence_list']
        
        if not isinstance(evidence_list, list):
            return jsonify({
                "error": "evidence_list doit être une liste",
                "status": "error"
            }), 400
        
        logger.info(f"🔍 Ajout d'indices multiples demandé: {suspect}/{crime}/{evidence_list}")
        
        result = prolog_manager.add_multiple_evidence(suspect, crime, evidence_list)
        
        return jsonify({
            "status": "success" if result.get("success") else "partial",
            **result
        })
            
    except Exception as e:
        logger.error(f"❌ Erreur dans add_bulk_evidence: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/case/complete', methods=['POST'])
def add_complete_case():
    """Ajoute un cas complet: suspect + crime + indices"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        required_fields = ['suspect', 'crime', 'evidence_list']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                "error": f"Paramètres manquants: {', '.join(missing_fields)}",
                "status": "error"
            }), 400
        
        suspect = data['suspect'].lower().strip()
        crime = data['crime'].lower().strip()
        evidence_list = data['evidence_list']
        
        logger.info(f"📋 Ajout de cas complet demandé: {suspect}/{crime}")
        
        results = {}
        
        # 1. Ajouter le suspect
        suspect_result = prolog_manager.add_suspect(suspect)
        results['suspect_added'] = suspect_result.get("success", False)
        
        # 2. Ajouter le type de crime
        crime_result = prolog_manager.add_crime_type(crime)
        results['crime_added'] = crime_result.get("success", False)
        
        # 3. Ajouter les indices
        evidence_result = prolog_manager.add_multiple_evidence(suspect, crime, evidence_list)
        results['evidence_added'] = evidence_result.get("success", False)
        results['evidence_details'] = evidence_result
        
        # 4. Faire l'analyse finale
        analysis_result = prolog_manager.is_guilty(suspect, crime)
        results['analysis'] = analysis_result
        
        overall_success = (
            results['suspect_added'] and 
            results['crime_added'] and 
            results['evidence_added']
        )
        
        return jsonify({
            "status": "success" if overall_success else "partial",
            "message": f"Cas '{suspect}/{crime}' traité",
            "overall_success": overall_success,
            **results
        })
            
    except Exception as e:
        logger.error(f"❌ Erreur dans add_complete_case: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/clear-all', methods=['POST'])
def clear_all_data():
    """Vide complètement la base de données Prolog"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        logger.info("🗑️ Vidage complet de la base demandé")
        
        result = prolog_manager.clear_all_data()
        
        if result.get("success"):
            return jsonify({
                "status": "success",
                **result
            })
        else:
            return jsonify({
                "status": "error",
                **result
            }), 400
            
    except Exception as e:
        logger.error(f"❌ Erreur dans clear_all_data: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/evidence-types', methods=['GET'])
def get_evidence_types():
    """Retourne les types d'indices disponibles"""
    try:
        if not prolog_manager:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        evidence_types = list(prolog_manager.evidence_types.keys())
        evidence_translations = prolog_manager.evidence_translations
        
        formatted_types = []
        for evidence_type in evidence_types:
            # Trouver la traduction correspondante
            prolog_key = None
            for key, prolog_predicate in prolog_manager.evidence_types.items():
                if key == evidence_type:
                    # Mapper vers la clé de traduction
                    translation_key = prolog_predicate.replace("add_", "has_") \
                                       .replace("scene_presence", "near_crime_scene") \
                                       .replace("fingerprint", "fingerprint_on_weapon") \
                                       .replace("eyewitness", "eyewitness_identification") \
                                       .replace("bank_transaction", "bank_transaction") \
                                       .replace("fake_identity", "fake_identity")
                    
                    if translation_key == "has_fake_identity":
                        translation_key = "owns_fake_identity"
                    if translation_key == "has_near_crime_scene":
                        translation_key = "was_near_crime_scene"
                    
                    formatted_types.append({
                        "type": evidence_type,
                        "description": evidence_translations.get(translation_key, evidence_type.title())
                    })
                    break
        
        return jsonify({
            "status": "success",
            "evidence_types": formatted_types,
            "count": len(formatted_types)
        })
        
    except Exception as e:
        logger.error(f"❌ Erreur dans get_evidence_types: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

# =============================================================================
# ROUTES API EXISTANTES (COMPATIBILITÉ)
# =============================================================================

@app.route('/api/investigate', methods=['POST'])
def investigate_case():
    """Route principale pour l'analyse d'un cas via Prolog (compatible)"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        if not request.is_json:
            return jsonify({
                "error": "Content-Type doit être application/json",
                "status": "error"
            }), 400
        
        data = request.get_json()
        
        if not data or 'suspect' not in data or 'crime' not in data:
            return jsonify({
                "error": "Paramètres 'suspect' et 'crime' requis",
                "status": "error"
            }), 400
        
        suspect = data['suspect'].lower().strip()
        crime = data['crime'].lower().strip()
        
        logger.info(f"🔍 Analyse Prolog demandée: suspect={suspect}, crime={crime}")
        
        result = prolog_manager.is_guilty(suspect, crime)
        
        if "error" in result:
            return jsonify({
                "error": result["error"],
                "status": "error"
            }), 400
        
        response = {
            "status": "success",
            "suspect": result["suspect"],
            "crime": result["crime"],
            "verdict": result["verdict"],
            "reason": result["reason"],
            "evidence": result["evidence"],
            "evidence_count": result["evidence_count"]
        }
        
        logger.info(f"✅ Résultat Prolog: {result['verdict']} pour {suspect}/{crime}")
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"❌ Erreur dans investigate_case: {e}")
        return jsonify({
            "error": "Erreur interne du serveur",
            "status": "error"
        }), 500

@app.route('/api/suspects', methods=['GET'])
def get_suspects():
    """Retourne la liste des suspects depuis Prolog (compatible)"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        suspects = prolog_manager.get_all_suspects()
        
        return jsonify({
            "status": "success",
            "suspects": suspects,
            "count": len(suspects)
        })
        
    except Exception as e:
        logger.error(f"❌ Erreur dans get_suspects: {e}")
        return jsonify({
            "error": "Erreur lors de la récupération des suspects",
            "status": "error"
        }), 500

@app.route('/api/crimes', methods=['GET'])
def get_crimes():
    """Retourne la liste des types de crimes depuis Prolog (compatible)"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible", 
                "status": "error"
            }), 503
        
        crimes = prolog_manager.get_all_crimes()
        
        return jsonify({
            "status": "success",
            "crimes": crimes,
            "count": len(crimes)
        })
        
    except Exception as e:
        logger.error(f"❌ Erreur dans get_crimes: {e}")
        return jsonify({
            "error": "Erreur lors de la récupération des crimes",
            "status": "error"
        }), 500

@app.route('/api/evidence/<suspect>/<crime>', methods=['GET'])
def get_evidence_for_case(suspect: str, crime: str):
    """Retourne les indices pour un cas depuis Prolog (compatible)"""
    try:
        if not prolog_manager or not prolog_manager.is_loaded:
            return jsonify({
                "error": "Service Prolog non disponible",
                "status": "error"
            }), 503
        
        suspect = suspect.lower().strip()
        crime = crime.lower().strip()
        
        result = prolog_manager.get_evidence(suspect, crime)
        
        if "error" in result:
            return jsonify({
                "error": result["error"],
                "status": "error"
            }), 400
        
        return jsonify({
            "status": "success",
            **result
        })
        
    except Exception as e:
        logger.error(f"❌ Erreur dans get_evidence_for_case: {e}")
        return jsonify({
            "error": "Erreur lors de la récupération des indices",
            "status": "error"
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Endpoint de vérification de l'état du serveur et de Prolog"""
    prolog_status = "unavailable"
    suspects_count = 0
    crimes_count = 0
    
    if prolog_manager and prolog_manager.is_loaded:
        prolog_status = "loaded"
        try:
            suspects_count = len(prolog_manager.get_all_suspects())
            crimes_count = len(prolog_manager.get_all_crimes())
        except:
            pass
    
    return jsonify({
        "status": "healthy",
        "message": "Serveur d'enquête policière avec Prolog DYNAMIQUE",
        "prolog_status": prolog_status,
        "prolog_file": "enquete.pl",
        "suspects_count": suspects_count,
        "crimes_count": crimes_count,
        "version": "2.0.0-dynamic",
        "features": [
            "Ajout dynamique de suspects",
            "Ajout dynamique de crimes",
            "Ajout dynamique d'indices",
            "Gestion de cas complets",
            "Vidage de base"
        ]
    })

# =============================================================================
# GESTIONNAIRES D'ERREURS
# =============================================================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "error": "Endpoint non trouvé",
        "status": "error"
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Erreur interne du serveur",
        "status": "error"
    }), 500

# =============================================================================
# POINT D'ENTRÉE PRINCIPAL
# =============================================================================

if __name__ == '__main__':
    """
    Démarrage du serveur avec intégration Prolog DYNAMIQUE
    
    Prérequis:
        pip install flask flask-cors pyswip
        
    Fichiers requis:
        - server_dynamique.py (ce fichier)
        - enquete.pl (base de connaissances Prolog dynamique)
    """
    
    print("=" * 70)
    print("🚔 SERVEUR D'ENQUÊTE POLICIÈRE AVEC PROLOG DYNAMIQUE")
    print("=" * 70)
    
    # Vérification des prérequis
    if not PROLOG_AVAILABLE:
        print("❌ pyswip non disponible. Installation requise:")
        print("   pip install pyswip")
        sys.exit(1)
    
    # Vérification du fichier Prolog
    if not os.path.exists("enquete.pl"):
        print("❌ Fichier enquete.pl non trouvé dans le répertoire courant")
        sys.exit(1)
    
    # Initialisation du gestionnaire Prolog
    print("📂 Initialisation de la base de connaissances Prolog dynamique...")
    if not initialize_prolog_manager():
        print("❌ Impossible d'initialiser le gestionnaire Prolog")
        sys.exit(1)
    
    # Affichage des informations de démarrage
    suspects = prolog_manager.get_all_suspects()
    crimes = prolog_manager.get_all_crimes()
    
    print(f"✅ Base Prolog chargée: enquete.pl")
    print(f"👥 Suspects chargés: {len(suspects)} ({suspects})")
    print(f"🔍 Types de crimes: {len(crimes)} ({crimes})")
    print()
    print("🔄 Nouveaux endpoints API dynamiques:")
    print("  POST /api/suspects - Ajouter suspect")
    print("  DELETE /api/suspects/<name> - Supprimer suspect")
    print("  POST /api/crimes - Ajouter type de crime")
    print("  DELETE /api/crimes/<type> - Supprimer crime")
    print("  POST /api/evidence - Ajouter indice")
    print("  POST /api/evidence/bulk - Ajouter indices multiples")
    print("  POST /api/case/complete - Ajouter cas complet")
    print("  POST /api/clear-all - Vider la base")
    print("  GET /api/evidence-types - Types d'indices disponibles")
    print()
    print("📡 Endpoints API existants (compatibles):")
    print("  POST /api/investigate - Analyse de culpabilité")
    print("  GET  /api/suspects - Liste des suspects")
    print("  GET  /api/crimes - Types de crimes")
    print("  GET  /api/evidence/<suspect>/<crime> - Indices détaillés")
    print("  GET  /api/health - État du serveur")
    print()
    print("🌐 Serveur démarré sur http://localhost:5000")
    print("🔗 Compatible avec React sur http://localhost:3000")
    print("=" * 70)
    
    app.run(
        host='0.0.0.0',    
        port=5000,         
        debug=True,          
        threaded=True       
    )
