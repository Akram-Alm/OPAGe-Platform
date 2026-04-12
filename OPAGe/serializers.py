from rest_framework import serializers
from .models import Risk, Indicator, RiskScore

class RiskScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model  = RiskScore
        fields = ['id', 'score', 'category', 'calculated_date']

class IndicatorSerializer(serializers.ModelSerializer):
    # normalized_value en lecture seule — calculé automatiquement
    normalized_value = serializers.FloatField(read_only=True)

    class Meta:
        model  = Indicator
        fields = [
            'id', 'risk', 'label', 'weight', 'status',
            'val_min', 'val_max', 'raw_value', 'normalized_value'
        ]

class RiskSerializer(serializers.ModelSerializer):
    indicators = IndicatorSerializer(many=True, read_only=True)
    scores     = RiskScoreSerializer(many=True, read_only=True)

    class Meta:
        model  = Risk
        fields = ['id', 'name', 'description', 'indicators', 'scores']