#!/usr/bin/env python
"""
Script d'initialisation automatique des données M-PAGe legacy.
Ce script exécute le fichier SQL init_legacy_data.sql si il existe.
Il est appelé automatiquement lors du setup initial de l'application.
"""
import os
import sqlite3
import sys
from pathlib import Path

# Chemin vers la base de données et le script SQL
BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'db.sqlite3'
SQL_SCRIPT_PATH = BASE_DIR / 'init_legacy_data.sql'

def init_legacy_data():
    """Initialise les données legacy si le script SQL existe"""
    if not SQL_SCRIPT_PATH.exists():
        print("Script SQL init_legacy_data.sql non trouvé - données legacy non initialisées")
        return

    if not DB_PATH.exists():
        print("Base de données non trouvée - création des données legacy ignorée")
        return

    try:
        # Connexion à la base de données
        conn = sqlite3.connect(str(DB_PATH))
        cursor = conn.cursor()

        # Lecture et exécution du script SQL
        with open(SQL_SCRIPT_PATH, 'r', encoding='utf-8') as f:
            sql_script = f.read()

        # Exécution du script
        cursor.executescript(sql_script)
        conn.commit()

        print(f"Données legacy M-PAGe initialisées avec succès depuis {SQL_SCRIPT_PATH.name}")

    except Exception as e:
        print(f"Erreur lors de l'initialisation des données legacy: {e}")
        sys.exit(1)
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == '__main__':
    init_legacy_data()