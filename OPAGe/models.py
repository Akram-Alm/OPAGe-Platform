from django.db import models

class RiskLevel(models.TextChoices):
    LOW      = "LOW",      "Low"
    MODERATE = "MODERATE", "Moderate"
    HIGH     = "HIGH",     "High"
    CRITICAL = "CRITICAL", "Critical"

class IndicatorStatus(models.TextChoices):
    POSITIVE = "POSITIVE", "Positive"
    NEGATIVE = "NEGATIVE", "Negative"
    SPECIAL  = "SPECIAL",  "Special"


class Risk(models.Model):
    name        = models.CharField(max_length=255)
    description = models.TextField()

    def compute_score(self):
        """Agrégation pondérée de tous les indicateurs du risque"""
        indicators = self.indicators.all()
        total = 0.0
        for ind in indicators:
            total += ind.weight * ind.normalized_value
        return round(total, 4)

    def __str__(self):
        return self.name


class Indicator(models.Model):
    risk             = models.ForeignKey(Risk, on_delete=models.CASCADE, related_name='indicators')
    label            = models.CharField(max_length=255)
    weight           = models.FloatField()
    status           = models.CharField(max_length=20, choices=IndicatorStatus.choices)
    val_min          = models.FloatField()
    val_max          = models.FloatField()
    raw_value        = models.FloatField()
    normalized_value = models.FloatField(blank=True, default=0.0)

    def normalize(self):
        """Normalisation selon le statut — appelée automatiquement au save()"""
        if self.status == IndicatorStatus.POSITIVE:
            return self.raw_value
        elif self.status == IndicatorStatus.NEGATIVE:
            return 1 - self.raw_value
        else:  # SPECIAL
            return self.raw_value

    def save(self, *args, **kwargs):
        # 1. Calcul automatique de normalized_value
        self.normalized_value = self.normalize()
        super().save(*args, **kwargs)

        # 2. Recalcul automatique du RiskScore après chaque Indicator sauvegardé
        score_value = self.risk.compute_score()
        category    = self._categorize(score_value)

        # Créer ou mettre à jour le RiskScore du risque
        RiskScore.objects.update_or_create(
            risk=self.risk,
            defaults={
                'score':    score_value,
                'category': category,
            }
        )

    def _categorize(self, score):
        if score < 0.25: return RiskLevel.LOW
        if score < 0.50: return RiskLevel.MODERATE
        if score < 0.75: return RiskLevel.HIGH
        return RiskLevel.CRITICAL

    def __str__(self):
        return self.label


class RiskScore(models.Model):
    risk            = models.ForeignKey(Risk, on_delete=models.CASCADE, related_name='scores')
    score           = models.FloatField()
    category        = models.CharField(max_length=20, choices=RiskLevel.choices)
    calculated_date = models.DateTimeField(auto_now=True)  # mis à jour à chaque recalcul

    def __str__(self):
        return f"{self.risk.name} → {self.score} ({self.category})"

class KeyPillar(models.Model):
    name = models.CharField(max_length=255)
    type = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.name


class RMM(models.Model):
    risk        = models.ForeignKey(Risk, on_delete=models.CASCADE, related_name='rmms')
    name        = models.CharField(max_length=255)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.risk.name} — {self.name}"


class RMMKeyPillarWeight(models.Model):
    """Table de liaison RMM ↔ KeyPillar avec le poids"""
    rmm        = models.ForeignKey(RMM, on_delete=models.CASCADE, related_name='kp_weights')
    key_pillar = models.ForeignKey(KeyPillar, on_delete=models.CASCADE, related_name='rmm_weights')
    weight     = models.FloatField()

    class Meta:
        unique_together = ('rmm', 'key_pillar')

    def __str__(self):
        return f"{self.rmm.name} × {self.key_pillar.name} = {self.weight}"