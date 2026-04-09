from django.contrib import admin
from .models import Risk, Indicator, IndicatorValues, RiskScore

admin.site.register(Risk)
admin.site.register(Indicator)
admin.site.register(IndicatorValues)
admin.site.register(RiskScore)