from django.db import models

# Create your models here.
class Roteiro(models.Model):
    nome = models.CharField(max_length=100)
    destino = models.CharField(max_length=100)
    data_inicio = models.DateField()
    data_fim = models.DateField()
    criado_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nome


class LocalRoteiro(models.Model):
    roteiro = models.ForeignKey(Roteiro, on_delete=models.CASCADE, related_name="locais")
    place_id = models.CharField(max_length=255)
    nome = models.CharField(max_length=200)
    categoria = models.CharField(max_length=100, blank=True)
    endereco = models.CharField(max_length=255, blank=True)
    lat = models.FloatField()
    lon = models.FloatField()
    visitado = models.BooleanField(default=False)
    anotacao = models.TextField(blank=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["roteiro", "place_id"], name="um_local_por_roteiro")
        ]

    def __str__(self):
        return self.nome

class EmailMarketing(models.Model):
    nome = models.CharField(max_length=300)
    email = models.EmailField()
    ativo = models.BooleanField(default=True)
    