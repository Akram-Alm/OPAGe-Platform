from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Risk, Indicator, IndicatorValues, RiskScore
from .serializers import *

class RiskViewSet(viewsets.ModelViewSet):
    queryset = Risk.objects.all()
    serializer_class = RiskSerializer

    @action(detail=True, methods=['post'], url_path='compute-score')
    def compute_score(self, request, pk=None):
        risk = self.get_object()
        score_value = risk.ComputeScore()   # ✅ "ComputeScore" avec majuscule

        risk_score = RiskScore(risk=risk, score=score_value)
        risk_score.category = risk_score.categorize()  # ✅ "category"
        risk_score.save()

        return Response({
            'score':            score_value,
            'category':         risk_score.category,      # ✅ "category"
            'calculated_date':  str(risk_score.calculated_date),  # ✅ "calculated_date"
        }, status=status.HTTP_201_CREATED)


class IndicatorViewSet(viewsets.ModelViewSet):
    queryset = Indicator.objects.all()
    serializer_class = IndicatorSerializer


class IndicatorValueViewSet(viewsets.ModelViewSet):
    queryset = IndicatorValues.objects.all()
    #serializer_class = IndicatorValueSerializer


class RiskScoreViewSet(viewsets.ModelViewSet):
    queryset = RiskScore.objects.all()
    serializer_class = RiskScoreSerializer
