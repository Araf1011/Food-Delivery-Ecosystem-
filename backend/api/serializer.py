from rest_framework import serializers
from .models import sample


class sampleSerializer(serializers.ModelSerializer):
    class Meta:
        model = sample
        fields = '__all__'