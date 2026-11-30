from django.urls import path
from . import views

urlpatterns = [
    path('roteiros/', views.api_roteiros),
    path('roteiros/<int:roteiro_id>/', views.api_roteiro),
    path('roteiros/<int:roteiro_id>/locais/', views.api_locais),
    path('roteiros/<int:roteiro_id>/locais/<int:local_id>/', views.api_local),
    path('locais/', views.api_busca_locais),
    path('locais/<str:place_id>/', views.api_detalhe_local),
    path('categorias/', views.api_categorias),
    path('emails/', views.api_emailmarketing),
    path('emails/<str:email>/',views.api_desativaremail),
]