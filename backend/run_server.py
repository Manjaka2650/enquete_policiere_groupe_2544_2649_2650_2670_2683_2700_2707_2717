#!/usr/bin/env python3
# Script de lancement automatique généré par setup.py

import os
import sys

def main():
    print("🚔 Démarrage du serveur d'enquête policière...")
    
    # Vérification des fichiers
    if not os.path.exists("server.py"):
        print("❌ server.py non trouvé")
        sys.exit(1)
        
    if not os.path.exists("enquete.pl"):
        print("❌ enquete.pl non trouvé")
        sys.exit(1)
    
    # Import et démarrage du serveur
    try:
        import server
    except ImportError as e:
        print(f"❌ Erreur d'import: {e}")
        print("Assurez-vous que toutes les dépendances sont installées")
        sys.exit(1)

if __name__ == "__main__":
    main()
