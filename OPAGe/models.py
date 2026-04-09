from django.db import models

class RiskLevel(models.TextChoices):
    LOW = "LOW", "Low"
    MODERATE = "MODERATE", "Moderate"
    HIGH = "HIGH", "High"
    CRITICAL = "CRITICAL", "Critical"

class IndicatorStatus(models.TextChoices):
    POSITIVE = "POSITIVE", "Positive"
    NEGATIVE = "NEGATIVE", "Negative"
    SPECIAL = "SPECIAL", "Special"

class Risk(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField()
    weight = models.FloatField()
    
    def ComputeScore(self):
        values = self.indicator_values.all()
        total = 0.0
        for iv in values:
            total += iv.indicator.weight * iv.normalized_value
        return total
    
    def __str__(self):
        return self.name

class Indicator(models.Model):
    risk_id = models.ForeignKey(Risk, on_delete=models.CASCADE, related_name='indicators')
    label = models.CharField(max_length=255)
    weight = models.FloatField()
    status = models.CharField(max_length=20, choices=IndicatorStatus.choices)
    val_min = models.FloatField()
    val_max = models.FloatField()

    def normalize(self, raw_value):
        if self.status == IndicatorStatus.POSITIVE:
            return raw_value
        elif self.status == IndicatorStatus.NEGATIVE:
            return 1-raw_value
        else: #SPECIAL
            return raw_value
    
    def __str__(self):
        return self.label
    
class RiskScore(models.Model):
    risk_id = models.ForeignKey(Risk, on_delete=models.CASCADE, related_name='scores')
    score = models.FloatField()
    category = models.CharField(max_length=20, choices=RiskLevel.choices)
    calculated_date = models.DateField(auto_now_add=True)

    def categorize(self):
        s = self.score
        if s < 0.25: return RiskLevel.LOW
        if s < 0.50: return RiskLevel.MODERATE
        if s < 0.75: return RiskLevel.HIGH
        return RiskLevel.CRITICAL
    
class IndicatorValues(models.Model):
    indocator_id = models.ForeignKey(Indicator, on_delete=models.CASCADE, related_name='values')
    raw_value = models.FloatField()
    normalized_value = models.FloatField(blank=True)
    date_saisie = models.DateField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Calcul automatique à la sauvegarde
        self.normalized_value = self.indicator.normalize(self.raw_value)
        super().save(*args, **kwargs)