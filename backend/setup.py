import subprocess
import sys
import os
import platform

def print_header():
    """Affiche l'en-tête du script d'installation"""
    print("=" * 70)
    print("🚔 INSTALLATION - SYSTÈME D'ENQUÊTE POLICIÈRE")
    print("=" * 70)

def check_python_version():
    """Vérifie que la version de Python est compatible"""
    print("🐍 Vérification de la version Python...")
    
    if sys.version_info < (3, 7):
        print(f"❌ Python 3.7+ requis. Version actuelle: {sys.version}")
        return False
    
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} détecté")
    return True

def install_package(package_name):
    """Installe un package Python via pip"""
    try:
        print(f"📦 Installation de {package_name}...")
        result = subprocess.run([
            sys.executable, "-m", "pip", "install", package_name
        ], capture_output=True, text=True)
        
        if result.returncode == 0:
            print(f"✅ {package_name} installé avec succès")
            return True
        else:
            print(f"❌ Erreur lors de l'installation de {package_name}:")
            print(result.stderr)
            return False
            
    except Exception as e:
        print(f"❌ Erreur lors de l'installation de {package_name}: {e}")
        return False

def check_and_install_dependencies():
    """Vérifie et installe les dépendances requises"""
    print("\n📋 Vérification des dépendances...")
    
    dependencies = [
        "flask",
        "flask-cors",
        "pyswip"
    ]
    
    all_installed = True
    
    for dep in dependencies:
        try:
            __import__(dep.replace("-", "_"))
            print(f"✅ {dep} déjà installé")
        except ImportError:
            print(f"⚠️ {dep} non trouvé, installation en cours...")
            if not install_package(dep):
                all_installed = False
    
    return all_installed

def check_prolog_installation():
    """Vérifie que SWI-Prolog est installé sur le système"""
    print("\n🧠 Vérification de SWI-Prolog...")
    
    try:
        # Test de la commande swipl
        result = subprocess.run(["swipl", "--version"], 
                              capture_output=True, text=True, timeout=10)
        
        if result.returncode == 0:
            version_info = result.stdout.strip()
            print(f"✅ SWI-Prolog détecté: {version_info}")
            return True
        else:
            print("❌ SWI-Prolog non détecté")
            return False
            
    except (subprocess.TimeoutExpired, FileNotFoundError):
        print("❌ SWI-Prolog non installé ou non accessible")
        return False

def provide_prolog_installation_instructions():
    """Fournit les instructions d'installation pour SWI-Prolog"""
    print("\n📖 Instructions d'installation SWI-Prolog:")
    
    system = platform.system().lower()
    
    if system == "windows":
        print("Windows:")
        print("1. Téléchargez SWI-Prolog depuis: https://www.swi-prolog.org/download/stable")
        print("2. Exécutez l'installateur et suivez les instructions")
        print("3. Assurez-vous que swipl est dans votre PATH")
        
    elif system == "darwin":  # macOS
        print("macOS:")
        print("Option 1 - Homebrew:")
        print("  brew install swi-prolog")
        print("Option 2 - MacPorts:")
        print("  sudo port install swi-prolog")
        print("Option 3 - Téléchargement direct:")
        print("  https://www.swi-prolog.org/download/stable")
        
    elif system == "linux":
        print("Linux:")
        print("Ubuntu/Debian:")
        print("  sudo apt-get update")
        print("  sudo apt-get install swi-prolog")
        print("CentOS/RHEL/Fedora:")
        print("  sudo yum install pl (ou sudo dnf install pl)")
        print("Arch Linux:")
        print("  sudo pacman -S swi-prolog")
    
    else:
        print("Système non reconnu. Consultez: https://www.swi-prolog.org/download/stable")

def check_files():
    """Vérifie la présence des fichiers nécessaires"""
    print("\n📁 Vérification des fichiers...")
    
    required_files = {
        "server.py": "Serveur Python principal",
        "enquete.pl": "Base de connaissances Prolog"
    }
    
    all_files_present = True
    
    for filename, description in required_files.items():
        if os.path.exists(filename):
            print(f"✅ {filename} - {description}")
        else:
            print(f"❌ {filename} manquant - {description}")
            all_files_present = False
    
    return all_files_present

def test_prolog_integration():
    """Teste l'intégration entre Python et Prolog"""
    print("\n🧪 Test de l'intégration Python-Prolog...")
    
    try:
        from pyswip import Prolog
        
        # Test basique de pyswip
        prolog = Prolog()
        
        # Test avec une requête simple
        results = list(prolog.query("X = 1"))
        if results and results[0]['X'] == 1:
            print("✅ pyswip fonctionne correctement")
            
            # Test avec le fichier enquete.pl s'il existe
            if os.path.exists("enquete.pl"):
                prolog_path = os.path.abspath("enquete.pl")
                prolog.consult(prolog_path)
                
                # Test d'une requête sur notre base de connaissances
                suspects = list(prolog.query("suspect(john)"))
                if suspects:
                    print("✅ Base de connaissances enquete.pl chargée avec succès")
                    return True
                else:
                    print("⚠️ enquete.pl chargé mais aucun suspect trouvé")
                    return False
            else:
                print("⚠️ enquete.pl non trouvé pour le test complet")
                return True
        else:
            print("❌ pyswip ne répond pas correctement")
            return False
            
    except ImportError:
        print("❌ pyswip non installé")
        return False
    except Exception as e:
        print(f"❌ Erreur lors du test d'intégration: {e}")
        return False

def create_run_script():
    """Crée un script de lancement simplifié"""
    print("\n📝 Création du script de lancement...")
    
    script_content = """#!/usr/bin/env python3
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
"""
    
    try:
        with open("run_server.py", "w", encoding="utf-8") as f:
            f.write(script_content)
        
        # Rendre le script exécutable sur Unix
        if os.name != "nt":
            os.chmod("run_server.py", 0o755)
        
        print("✅ Script de lancement créé: run_server.py")
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors de la création du script: {e}")
        return False

def main():
    """Fonction principale d'installation"""
    print_header()
    
    success = True
    
    # 1. Vérification de Python
    if not check_python_version():
        success = False
    
    # 2. Installation des dépendances Python
    if not check_and_install_dependencies():
        success = False
    
    # 3. Vérification de SWI-Prolog
    if not check_prolog_installation():
        provide_prolog_installation_instructions()
        success = False
    
    # 4. Vérification des fichiers
    if not check_files():
        success = False
    
    # 5. Test d'intégration (seulement si tout le reste fonctionne)
    if success:
        if not test_prolog_integration():
            success = False
        
        # 6. Création du script de lancement
        create_run_script()
    
    # Résumé final
    print("\n" + "=" * 70)
    if success:
        print("🎉 INSTALLATION TERMINÉE AVEC SUCCÈS!")
        print("✅ Tous les prérequis sont satisfaits")
        print("\n🚀 Pour démarrer le serveur:")
        print("   python server.py")
        print("   ou")
        print("   python run_server.py")
        print("\n🌐 Le serveur sera accessible sur http://localhost:5000")
    else:
        print("❌ INSTALLATION INCOMPLÈTE")
        print("⚠️ Veuillez résoudre les problèmes ci-dessus avant de continuer")
        print("\n📖 Consultez la documentation pour plus d'aide")
    
    print("=" * 70)
    
    return success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)