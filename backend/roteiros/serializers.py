from rest_framework import serializers
from .models import Roteiro, LocalRoteiro, EmailMarketing

class LocalRoteiroSerializer(serializers.ModelSerializer):
    class Meta:
        model = LocalRoteiro
        fields = ['id', 'place_id','nome','categoria','endereco','lat','lon','visitado','anotacao']



class RoteiroSerializer(serializers.ModelSerializer):
    locais = LocalRoteiroSerializer(many=True, read_only=True)
    class Meta:
        model = Roteiro
        fields = ['id', 'nome', 'destino', 'data_inicio', 'data_fim', 'criado_em','locais']
    
    
    def validate(self, data):
        inicio = data.get('data_inicio', self.instance.data_inicio if self.instance else None)
        fim = data.get('data_fim', self.instance.data_fim if self.instance else None)
        if inicio and fim and fim < inicio:
            raise serializers.ValidationError("Data final não pode vir antes da data inicial.")
        return data


class EmailMarketingSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmailMarketing
        fields = ['id', 'nome', 'email','ativo'] 