# Kubernetes · 11 - Note Taker

Manifiestos divididos por recurso para que cada archivo sea facil de leer y
modificar. Se aplican directamente con `kubectl`, sin Kustomize ni Helm.
El contenido es equivalente al antiguo `deployment.yaml`.

```
k8s/
├── 01-secret.yaml               # credenciales de MongoDB
├── 02-mongodb-deployment.yaml   # MongoDB 9.0 (1 replica, emptyDir)
├── 03-mongodb-service.yaml      # ClusterIP :27017
├── 04-backend-deployment.yaml   # Express + Mongoose (2 replicas)
├── 05-backend-service.yaml      # ClusterIP :5000
├── 06-frontend-deployment.yaml  # Vite + React (2 replicas)
└── 07-frontend-service.yaml     # LoadBalancer :80
```

El prefijo numerico solo indica el orden recomendado de aplicacion (primero
el Secret, luego la base de datos, despues la API y por ultimo la web).

MongoDB usa un volumen `emptyDir` en `/data/db` para no depender de una
StorageClass ni de un volumen EBS. Es efimero: los datos se pierden cuando se
borra el pod. En un entorno real se sustituiria por un PVC con un provisionador
CSI.

## Desplegar

```bash
# 1. Construir las imagenes (kind: `kind load docker-image ...` despues;
#    minikube: ejecutar los builds tras `eval $(minikube docker-env)`).
docker build -t note-taker-backend:latest ./backend
docker build -t note-taker-frontend:latest ./frontend

# 2. Desplegar todo
kubectl apply -f k8s/
kubectl get pods,svc -w

# Eliminar todo
kubectl delete -f k8s/
```

## Abrir la aplicacion

```bash
# Esperar a que el cloud provider cree el balanceador y muestre su DNS
kubectl get svc frontend -w

# EKS: abrir http://<EXTERNAL-IP>
minikube service frontend --url              # minikube (requiere `minikube tunnel`)
kubectl port-forward svc/frontend 8080:80    # alternativa si no hay balanceador
```

En EKS, `type: LoadBalancer` crea un Elastic Load Balancer (ELB) delante de los
nodos y le asigna un nombre DNS público; el Security Group lo gestiona AWS. En
kind no hay cloud provider, asi que el Service se queda en `<pending>` y hay que
usar `port-forward`. El navegador solo habla con el frontend: Vite reenvia `/api`
al Service `backend` gracias a la variable `API_PROXY_TARGET`.
