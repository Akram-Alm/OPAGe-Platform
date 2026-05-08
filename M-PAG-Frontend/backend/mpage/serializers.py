from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    KeyPillar, Dimension, Factor, Item,
    RiskMitigationMechanism, RMMKeyPillarWeight,
    Campaign, ItemResponse,
    ReadinessLevel, RMMCResult, RMCResult, GPMResult,
)


# ── User ─────────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role']

    def get_role(self, obj):
        if obj.is_superuser:
            return 'administrateur'
        groups = obj.groups.values_list('name', flat=True)
        if 'administrateur' in groups:
            return 'administrateur'
        if 'responsable_risques' in groups:
            return 'responsable_risques'
        if 'responsable_org' in groups:
            return 'responsable_org'
        if 'auditeur' in groups:
            return 'auditeur'
        if 'decideur' in groups:
            return 'decideur'
        if 'observateur' in groups:
            return 'observateur'
        return 'observateur'  # default


# ── Hierarchy ────────────────────────────────────────────────

class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ['id', 'factor', 'label', 'code']


class FactorSerializer(serializers.ModelSerializer):
    items = ItemSerializer(many=True, read_only=True)

    class Meta:
        model = Factor
        fields = ['id', 'dimension', 'name', 'code', 'items']


class DimensionSerializer(serializers.ModelSerializer):
    factors = FactorSerializer(many=True, read_only=True)

    class Meta:
        model = Dimension
        fields = ['id', 'pillar', 'name', 'code', 'factors']


class KeyPillarSerializer(serializers.ModelSerializer):
    dimensions = DimensionSerializer(many=True, read_only=True)

    class Meta:
        model = KeyPillar
        fields = ['id', 'name', 'code', 'pillar_type', 'icon', 'dimensions']


class KeyPillarListSerializer(serializers.ModelSerializer):
    """Lightweight pillar serializer without nested dimensions"""
    class Meta:
        model = KeyPillar
        fields = ['id', 'name', 'code', 'pillar_type', 'icon']


# ── RMM ──────────────────────────────────────────────────────

class RMMKeyPillarWeightSerializer(serializers.ModelSerializer):
    key_pillar_name = serializers.CharField(source='key_pillar.name', read_only=True)
    key_pillar_code = serializers.CharField(source='key_pillar.code', read_only=True)

    class Meta:
        model = RMMKeyPillarWeight
        fields = ['id', 'rmm', 'key_pillar', 'key_pillar_name', 'key_pillar_code', 'weight']


class RMMSerializer(serializers.ModelSerializer):
    kp_weights = RMMKeyPillarWeightSerializer(many=True, read_only=True)

    class Meta:
        model = RiskMitigationMechanism
        fields = ['id', 'name', 'description', 'associated_risk_id', 'associated_risk_name', 'kp_weights']


class RMMCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RiskMitigationMechanism
        fields = ['id', 'name', 'description', 'associated_risk_id', 'associated_risk_name']


# ── Campaign ─────────────────────────────────────────────────

class ItemResponseSerializer(serializers.ModelSerializer):
    item_code = serializers.CharField(source='item.code', read_only=True)
    item_label = serializers.CharField(source='item.label', read_only=True)

    class Meta:
        model = ItemResponse
        fields = ['id', 'campaign', 'item', 'item_code', 'item_label', 'response', 'comment']


class ItemResponseBatchSerializer(serializers.Serializer):
    """For submitting multiple item responses at once"""
    campaign_id = serializers.IntegerField()
    responses = serializers.ListField(
        child=serializers.DictField()
    )


class CampaignSerializer(serializers.ModelSerializer):
    progress = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()
    answered_items = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = [
            'id', 'name', 'organization', 'status', 'launch_date',
            'progress', 'total_items', 'answered_items',
        ]

    def get_total_items(self, obj):
        return Item.objects.count()

    def get_answered_items(self, obj):
        return obj.responses.count()

    def get_progress(self, obj):
        total = Item.objects.count()
        if total == 0:
            return 0
        answered = obj.responses.count()
        return round((answered / total) * 100, 1)


# ── Results ──────────────────────────────────────────────────

class ReadinessLevelSerializer(serializers.ModelSerializer):
    pillar_name = serializers.CharField(source='key_pillar.name', read_only=True)
    pillar_code = serializers.CharField(source='key_pillar.code', read_only=True)

    class Meta:
        model = ReadinessLevel
        fields = ['id', 'campaign', 'key_pillar', 'pillar_name', 'pillar_code', 'rmm', 'score']


class RMMCResultSerializer(serializers.ModelSerializer):
    rmm_name = serializers.CharField(source='rmm.name', read_only=True)
    associated_risk_name = serializers.CharField(source='rmm.associated_risk_name', read_only=True)

    class Meta:
        model = RMMCResult
        fields = ['id', 'campaign', 'rmm', 'rmm_name', 'associated_risk_name', 'score']


class RMCResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = RMCResult
        fields = ['id', 'campaign', 'risk_id', 'risk_name', 'score']


class GPMResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = GPMResult
        fields = ['id', 'campaign', 'score']
