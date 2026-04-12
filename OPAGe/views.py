from rest_framework import viewsets
from .models import Risk, Indicator, RiskScore
from .serializers import RiskSerializer, IndicatorSerializer, RiskScoreSerializer

class RiskViewSet(viewsets.ModelViewSet):
    queryset         = Risk.objects.all()
    serializer_class = RiskSerializer

class IndicatorViewSet(viewsets.ModelViewSet):
    queryset         = Indicator.objects.all()
    serializer_class = IndicatorSerializer
    # Plus besoin de compute-score — tout est automatique dans save()

class RiskScoreViewSet(viewsets.ModelViewSet):
    queryset         = RiskScore.objects.all()
    serializer_class = RiskScoreSerializer