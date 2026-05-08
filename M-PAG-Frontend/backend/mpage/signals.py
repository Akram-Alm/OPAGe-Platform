"""
Signals pour l'initialisation automatique des données M-PAGe legacy.
"""
import os
import sqlite3
from pathlib import Path
from django.db.models.signals import post_migrate
from django.dispatch import receiver
from django.conf import settings

def init_legacy_data():
    """Initialise les données legacy si le script SQL existe"""
    # Chemin vers la base de données
    db_path = Path(settings.BASE_DIR) / 'db.sqlite3'
    sql_script_path = Path(settings.BASE_DIR) / 'init_legacy_data.sql'

    if not sql_script_path.exists():
        print("Script SQL init_legacy_data.sql non trouvé - données legacy non initialisées")
        return

    if not db_path.exists():
        print("Base de données non trouvée - création des données legacy ignorée")
        return

    try:
        # Connexion à la base de données
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()

        # Lecture et exécution du script SQL
        with open(sql_script_path, 'r', encoding='utf-8') as f:
            sql_script = f.read()

        # Exécution du script
        cursor.executescript(sql_script)
        conn.commit()

        print(f"Données legacy M-PAGe initialisées avec succès depuis {sql_script_path.name}")

    except Exception as e:
        print(f"Erreur lors de l'initialisation des données legacy: {e}")
    finally:
        if 'conn' in locals():
            conn.close()

@receiver(post_migrate)
def init_legacy_data_on_startup(sender, **kwargs):
    """
    Signal handler qui s'exécute après les migrations.
    Initialise les données legacy M-PAGe si le script SQL existe.
    """
    # Ne s'exécute que pour l'app mpage
    if sender.name == 'mpage':
        init_legacy_data()