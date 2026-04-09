from rest_framework import serializers
from .models import Risk, Indicator, IndicatorValues, RiskScore

class IndicatorValuesSerializer(serializers.ModelSerializer):
    class Meta:
        model  = IndicatorValues      # ✅ "IndicatorValues" avec S
        fields = ['id', 'indicator', 'raw_value', 'normalized_value', 'date_saisie']
        read_only_fields = ['normalized_value', 'date_saisie']

class IndicatorSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Indicator
        fields = ['id', 'risk', 'label', 'weight', 'status', 'val_min', 'val_max']
        #                        ✅ label   ✅ status

class RiskScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model  = RiskScore
        fields = ['id', 'risk', 'score', 'category', 'calculated_date']
        #                               ✅ category  ✅ calculated_date
        read_only_fields = ['score', 'category', 'calculated_date']

class RiskSerializer(serializers.ModelSerializer):
    indicators = IndicatorSerializer(many=True, read_only=True)
    scores     = RiskScoreSerializer(many=True, read_only=True)

    class Meta:
        model  = Risk
        fields = ['id', 'name', 'description', 'weight', 'indicators', 'scores']
        #               ✅ name