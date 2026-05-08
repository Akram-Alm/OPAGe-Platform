"""
M-PAGe Data Models
==================
Hierarchy:  KeyPillar -> Dimension -> Factor -> Item
RMM:        RiskMitigationMechanism linked to KeyPillars via weights
Campaign:   Assessment campaigns with ItemResponses
Results:    ReadinessLevel, RMMCResult, RMCResult, GPMResult
"""
from django.db import models
from django.contrib.auth.models import User


# ──────────────────────────────────────────────────────────────
# Reference data: Pillar hierarchy
# ──────────────────────────────────────────────────────────────

class KeyPillar(models.Model):
    """Key pillars are created from O-PAGe key pillars and stored in M-PAGe."""
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    pillar_type = models.CharField(max_length=255)
    icon = models.CharField(max_length=50, blank=True, default='shield')

    def save(self, *args, **kwargs):
        if self.pillar_type:
            self.pillar_type = self.pillar_type.strip().lower()
        super().save(*args, **kwargs)

    class Meta:
        db_table = 'mpage_keypillar'
        ordering = ['id']

    def __str__(self):
        return self.name


class Dimension(models.Model):
    """Operational dimension within a pillar"""
    pillar = models.ForeignKey(KeyPillar, on_delete=models.CASCADE, related_name='dimensions')
    name   = models.CharField(max_length=255)
    code   = models.CharField(max_length=50)

    class Meta:
        db_table = 'mpage_dimension'
        ordering = ['id']

    def __str__(self):
        return f"{self.pillar.code} / {self.name}"


class Factor(models.Model):
    """Factor within a dimension"""
    dimension = models.ForeignKey(Dimension, on_delete=models.CASCADE, related_name='factors')
    name      = models.CharField(max_length=255)
    code      = models.CharField(max_length=50)

    class Meta:
        db_table = 'mpage_factor'
        ordering = ['id']

    def __str__(self):
        return f"{self.dimension.code} / {self.name}"


class Item(models.Model):
    """Questionnaire item (question). Response is ordinal 1-5."""
    factor = models.ForeignKey(Factor, on_delete=models.CASCADE, related_name='items')
    label  = models.TextField()
    code   = models.CharField(max_length=50)

    class Meta:
        db_table = 'mpage_item'
        ordering = ['id']

    def __str__(self):
        return f"{self.code}: {self.label[:60]}"


# ──────────────────────────────────────────────────────────────
# Risk Mitigation Mechanisms (RMM)
# ──────────────────────────────────────────────────────────────

class RiskMitigationMechanism(models.Model):
    """
    A mechanism that mitigates a specific risk.
    The associated_risk_id references a Risk in the O-PAGe module (same DB).
    """
    name               = models.CharField(max_length=255)
    description        = models.TextField(blank=True)
    associated_risk_id = models.IntegerField(
        help_text="ID of the Risk in O-PAGe (OPAGe_risk table)"
    )
    associated_risk_name = models.CharField(
        max_length=255, blank=True,
        help_text="Cached name of the associated risk from O-PAGe"
    )

    class Meta:
        db_table = 'mpage_rmm'
        ordering = ['id']

    def __str__(self):
        return f"{self.name} (Risk: {self.associated_risk_name})"


class RMMKeyPillarWeight(models.Model):
    """Weight of a KeyPillar for a specific RMM. Sum of weights per RMM = 1.0"""
    rmm        = models.ForeignKey(RiskMitigationMechanism, on_delete=models.CASCADE, related_name='kp_weights')
    key_pillar = models.ForeignKey(KeyPillar, on_delete=models.CASCADE, related_name='rmm_weights')
    weight     = models.FloatField(default=0.0)

    class Meta:
        db_table = 'mpage_rmm_kp_weight'
        unique_together = ('rmm', 'key_pillar')

    def __str__(self):
        return f"{self.rmm.name} x {self.key_pillar.name} = {self.weight}"


# ──────────────────────────────────────────────────────────────
# Assessment Campaigns
# ──────────────────────────────────────────────────────────────

class Campaign(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Brouillon'),
        ('in_progress', 'En cours'),
        ('completed', 'Terminee'),
    ]
    name         = models.CharField(max_length=255)
    organization = models.CharField(max_length=255, blank=True)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    launch_date  = models.DateField(auto_now_add=True)
    created_by   = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        db_table = 'mpage_campaign'
        ordering = ['-launch_date']

    def __str__(self):
        return f"{self.name} ({self.status})"


class ItemResponse(models.Model):
    """Response to an item within a campaign"""
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='responses')
    item     = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='responses')
    response = models.FloatField(
        default=0.0,
        help_text="Calculated average score from 1 to 5"
    )
    raw_data = models.JSONField(
        blank=True, null=True,
        help_text="Raw responses from the Excel import (e.g. Resp1, Resp2...)"
    )
    comment  = models.TextField(blank=True)

    class Meta:
        db_table = 'mpage_item_response'
        unique_together = ('campaign', 'item')

    def __str__(self):
        return f"{self.item.code} = {self.response}"


# ──────────────────────────────────────────────────────────────
# Computed Results
# ──────────────────────────────────────────────────────────────

class ReadinessLevel(models.Model):
    """RL score per pillar, per RMM, per campaign"""
    campaign   = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='readiness_levels')
    key_pillar = models.ForeignKey(KeyPillar, on_delete=models.CASCADE)
    rmm        = models.ForeignKey(RiskMitigationMechanism, on_delete=models.CASCADE, null=True, blank=True)
    score      = models.FloatField(default=0.0)

    class Meta:
        db_table = 'mpage_readiness_level'

    def __str__(self):
        return f"RL({self.key_pillar.code}) = {self.score:.3f}"


class RMMCResult(models.Model):
    """Risk Mitigation Mechanism Capacity per campaign"""
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='rmmc_results')
    rmm      = models.ForeignKey(RiskMitigationMechanism, on_delete=models.CASCADE)
    score    = models.FloatField(default=0.0)

    class Meta:
        db_table = 'mpage_rmmc_result'
        unique_together = ('campaign', 'rmm')

    def __str__(self):
        return f"RMMC({self.rmm.name}) = {self.score:.3f}"


class RMCResult(models.Model):
    """Risk Mitigation Capacity per risk per campaign"""
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='rmc_results')
    risk_id  = models.IntegerField(help_text="O-PAGe Risk ID")
    risk_name = models.CharField(max_length=255, blank=True)
    score    = models.FloatField(default=0.0)

    class Meta:
        db_table = 'mpage_rmc_result'
        unique_together = ('campaign', 'risk_id')

    def __str__(self):
        return f"RMC(Risk {self.risk_id}) = {self.score:.3f}"


class GPMResult(models.Model):
    """Global PAGe Maturity per campaign"""
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='gpm_results')
    score    = models.FloatField(default=0.0)

    class Meta:
        db_table = 'mpage_gpm_result'

    def __str__(self):
        return f"GPM = {self.score:.3f}"
