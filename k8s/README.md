# Kubernetes · 11 - Note Taker

Manifiestos divididos por recurso para que cada archivo sea facil de leer y
modificar. El contenido es equivalente al antiguo `deployment.yaml`.

```
k8s/
├── kustomization.yaml        # agrupa todos los recursos
├── secret.yaml               # credenciales de MongoDB
├── mongodb/
│   ├── pvc.yaml              # volumen persistente (1Gi)
│   ├── deployment.yaml       # MongoDB 9.0 (1 replica)
│   └── service.yaml          # ClusterIP :27017
├── backend/
│   ├── deployment.yaml       # Express + Mongoose (2 replicas)
│   └── service.yaml          # ClusterIP :5000
└── frontend/
    ├── deployment.yaml       # Vite + React (2 replicas)
    └── service.yaml          # NodePort :30080
```

## Desplegar

```bash
# 1. Construir las imagenes (kind: `kind load docker-image ...` despues;
#    minikube: ejecutar los builds tras `eval $(minikube docker-env)`).
docker build -t note-taker-backend:latest ./backend
docker build -t note-taker-frontend:latest ./frontend

# 2. Desplegar todo de una vez
kubectl apply -k k8s/
kubectl get pods,svc -w

# Alternativa sin Kustomize (aplica todos los YAML de forma recursiva)
kubectl apply -f k8s/ -R
```

## Abrir la aplicacion

```bash
minikube service frontend --url              # minikube
kubectl port-forward svc/frontend 8080:80    # cualquier cluster
# Docker Desktop / kind: http://localhost:30080
```

El navegador solo habla con el frontend: Vite reenvia `/api` al Service
`backend` gracias a la variable `API_PROXY_TARGET`.
