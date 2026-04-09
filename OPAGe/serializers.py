from rest_framework import serializers
from .models import Risk, Indicator, IndicatorValues, RiskScore

class IndicatorValueSerializer(serializers.ModelSerializer):
    class Meta:
        model  = IndicatorValues
        fields = ['id', 'indicator_id', 'raw_value', 'normalized_value', 'date_saisie']
        read_only_fields = ['normalized_value', 'date_saisie']

class IndicatorSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Indicator
        fields = ['id', 'label', 'weight', 'status', 'val_min', 'val_max', 'risk']

class RiskScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model  = RiskScore
        fields = ['id', 'risk_id', 'score', 'category', 'calculated_date']
        read_only_fields = ['score', 'category', 'calculated_date']

class RiskSerializer(serializers.ModelSerializer):
    indicators = IndicatorSerializer(many=True, read_only=True)
    scores     = RiskScoreSerializer(many=True, read_only=True)

    class Meta:
        model  = Risk
        fields = ['id', 'name', 'description', 'weight', 'indicators', 'scores']