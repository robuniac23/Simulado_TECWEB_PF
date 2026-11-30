from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.http import Http404
from .models import Roteiro, LocalRoteiro, EmailMarketing
from .serializers import *
from rest_framework import status
import requests
from django.conf import settings

CATEGORIAS = {
    "atracoes": "tourism.sights",
    "museus": "entertainment.museum",
    "restaurantes": "catering.restaurant",
    "parques": "leisure.park",
}

def codigos_para_nome(codigos_do_local):
    for nome, codigo in CATEGORIAS.items():
        if codigo in codigos_do_local:
            return nome
    return ""

@api_view(['GET', 'POST'])
def api_roteiros(request):

    if request.method == 'POST':
        serializer = RoteiroSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    roteiro = Roteiro.objects.all()
    serialized_roteiro = RoteiroSerializer(roteiro, many=True)
    return Response(serialized_roteiro.data)

@api_view(['GET', 'PATCH', 'DELETE'])
def api_roteiro(request, roteiro_id):
    try:
        roteiro = Roteiro.objects.get(id=roteiro_id)
    except Roteiro.DoesNotExist:
        raise Http404()

    if request.method == 'DELETE':
        roteiro.delete()                                          
        return Response(status=status.HTTP_204_NO_CONTENT)

    if request.method == 'PATCH':
        serializer = RoteiroSerializer(roteiro, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)              
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    serialized_roteiro = RoteiroSerializer(roteiro)
    return Response(serialized_roteiro.data)


@api_view(['GET','POST'])
def api_locais(request, roteiro_id):
    try:
        roteiro = Roteiro.objects.get(id=roteiro_id)
    except Roteiro.DoesNotExist:
        raise Http404()

    if request.method == 'POST':
        if roteiro.locais.filter(place_id=request.data.get('place_id')).exists():
            return Response({"erro": "Este local já está no roteiro."}, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = LocalRoteiroSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(roteiro=roteiro)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    locais = roteiro.locais.all()
    serialized_locais = LocalRoteiroSerializer(locais,many=True)
    return Response(serialized_locais.data)

@api_view(['PATCH','DELETE'])
def api_local(request, roteiro_id, local_id):
    try:
        local = LocalRoteiro.objects.get(id=local_id, roteiro_id=roteiro_id)
    except LocalRoteiro.DoesNotExist:
        raise Http404()

    if request.method == 'DELETE':
        local.delete()                                          
        return Response(status=status.HTTP_204_NO_CONTENT)

    if request.method == 'PATCH':
        serializer = LocalRoteiroSerializer(local, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def api_busca_locais(request):
    cidade = request.query_params.get('cidade')
    if not cidade:
        return Response({"erro": "Informe uma cidade."}, status=status.HTTP_400_BAD_REQUEST)

    categoria = request.query_params.get('categoria')
    if categoria:
        if categoria not in CATEGORIAS:
            return Response({"erro": "Categoria inválida."}, status=status.HTTP_400_BAD_REQUEST)
        codigos = CATEGORIAS[categoria]
    else:
        codigos = ",".join(CATEGORIAS.values())

    resposta = requests.get(
        "https://api.geoapify.com/v1/geocode/search",
        params={"text": cidade, "type": "city", "format": "json", "apiKey": settings.GEOAPIFY_KEY},
    )
    if resposta.status_code != 200:
        return Response({"erro": "Falha ao consultar a Geoapify."}, status=status.HTTP_502_BAD_GATEWAY)
    resultados = resposta.json()['results']
    if not resultados:                                
        return Response({"erro":"Cidade não encontrada"}, status=status.HTTP_404_NOT_FOUND)
    id_cidade = resultados[0]['place_id']                          

    resposta = requests.get(
        "https://api.geoapify.com/v2/places",
        params={
            "categories": codigos,
            "filter": f'place:{id_cidade}',                   
            "limit": 20,
            "lang": "pt",
            "apiKey": settings.GEOAPIFY_KEY,
        },
    )
    if resposta.status_code != 200:
        return Response({"erro": "Falha ao consultar a Geoapify."}, status=status.HTTP_502_BAD_GATEWAY)

    locais = []
    for feature in resposta.json()['features']:
        props = feature['properties']
        if not props.get('name'):                              
            continue
        locais.append({
            "place_id": props['place_id'],
            "nome": props.get('name'),
            "categoria": categoria if categoria else codigos_para_nome(props.get('categories', [])),
            "endereco": props.get('formatted', ''),
            "lat": props['lat'],
            "lon": props['lon'],
        })
    return Response(locais)


@api_view(['GET'])
def api_detalhe_local(request, place_id):
    resposta = requests.get(
        "https://api.geoapify.com/v2/place-details",
        params={"id": place_id, "lang": "pt", "apiKey": settings.GEOAPIFY_KEY},
    )
    if resposta.status_code == 400:
        return Response({"erro": "Local não encontrado."}, status=status.HTTP_404_NOT_FOUND)
    if resposta.status_code != 200:
        return Response({"erro": "Falha ao consultar a Geoapify."}, status=status.HTTP_502_BAD_GATEWAY)

    features = resposta.json()['features']
    if not features:
        return Response({"erro": "Local não encontrado."}, status=status.HTTP_404_NOT_FOUND)
    props = features[0]['properties']

    return Response({
        "place_id": place_id,
        "nome": props.get('name'),
        "categoria": codigos_para_nome(props.get('categories', [])),
        "endereco": props.get('formatted', ''),
        "lat": props['lat'],
        "lon": props['lon'],
        "telefone": props.get('contact', {}).get('phone'),
        "site": props.get('website'),
        "horario": props.get('opening_hours'),
        "descricao": props.get('description'),
    })


NOMES_CATEGORIAS = {
    "atracoes": "Atrações",
    "museus": "Museus",
    "restaurantes": "Restaurantes",
    "parques": "Parques",
}

@api_view(['GET'])
def api_categorias(request):
    categorias = []
    for codigo in CATEGORIAS:
        categorias.append({"codigo": codigo, "nome": NOMES_CATEGORIAS[codigo]})
    return Response(categorias)


@api_view(['POST','GET'])
def api_emailmarketing(request):
    if request.method == 'POST':
        nome = request.data.get('nome')
        email = request.data.get('email')
        existente = EmailMarketing.objects.filter(email=email).first()
        if existente is not None: 
            existente.ativo = True
            existente.save()
            return Response(status=200)
        
        EmailMarketing.objects.create(nome=nome, email=email)
        return Response(status=201) 
    ativos = EmailMarketing.objects.filter(ativo=True)
    serializer = EmailMarketingSerializer(ativos, many=True) 
    return Response(serializer.data) 


@api_view(['POST'])
def api_desativaremail(request, email):
    cadastro = EmailMarketing.objects.filter(email=email).first() # procura
    if cadastro is None:
        return Response(status=404) 
    cadastro.ativo = False 
    cadastro.save() 
    return Response(status=200)