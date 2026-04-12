from rest_framework.routers import DefaultRouter
from .views import RiskViewSet, IndicatorViewSet, RiskScoreViewSet

router = DefaultRouter()
router.register(r'risks',       RiskViewSet)
router.register(r'indicators',  IndicatorViewSet)
router.register(r'risk-scores', RiskScoreViewSet)

urlpatterns = router.urls