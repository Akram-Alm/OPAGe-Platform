from rest_framework import serializers
from .models import Risk, Indicator, RiskScore, RMM, KeyPillar, RMMKeyPillarWeight

class RiskScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model  = RiskScore
        fields = ['id', 'risk', 'score', 'category', 'calculated_date']

class IndicatorSerializer(serializers.ModelSerializer):
    normalized_value = serializers.FloatField(read_only=True)

    class Meta:
        model  = Indicator
        fields = ['id', 'risk', 'label', 'weight', 'status',
                  'val_min', 'val_max', 'raw_value', 'normalized_value']

class KeyPillarSerializer(serializers.ModelSerializer):
    class Meta:
        model  = KeyPillar
        fields = ['id', 'name', 'type']

class RMMKeyPillarWeightSerializer(serializers.ModelSerializer):
    key_pillar_name = serializers.CharField(source='key_pillar.name', read_only=True)

    class Meta:
        model  = RMMKeyPillarWeight
        fields = ['id', 'rmm', 'key_pillar', 'key_pillar_name', 'weight']

class RMMSerializer(serializers.ModelSerializer):
    kp_weights = RMMKeyPillarWeightSerializer(many=True, read_only=True)

    class Meta:
        model  = RMM
        fields = ['id', 'risk', 'name', 'description', 'kp_weights']

class RiskSerializer(serializers.ModelSerializer):
    indicators = IndicatorSerializer(many=True, read_only=True)
    scores     = RiskScoreSerializer(many=True, read_only=True)
    rmms       = RMMSerializer(many=True, read_only=True)

    class Meta:
        model  = Risk
        fields = ['id', 'name', 'description', 'indicators', 'scores', 'rmms']