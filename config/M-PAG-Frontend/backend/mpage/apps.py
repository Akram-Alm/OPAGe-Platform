from django.apps import AppConfig
from django.db.models.signals import post_migrate

class MpageConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'mpage'
    verbose_name = 'M-PAGe Module'

    def ready(self):
        # Importer et connecter le signal d'initialisation des données legacy
        from .signals import init_legacy_data_on_startup
        post_migrate.connect(init_legacy_data_on_startup, sender=self)
