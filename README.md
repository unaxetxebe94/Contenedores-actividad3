# 11 - Full Stack Note Taker

In this project, you'll build a complete Note Taking application. It reinforces full-stack concepts and introduces a more complex React layout utilizing CSS Grid and Flexbox alongside form management.

## Learning Objectives
- Managing a complex form state with a single state object.
- Handling `<textarea>` and `<select>` inputs in React.
- Basic CSS Grid for responsive layouts.

## Setup Instructions

This is a full-stack app, so you need to run TWO servers simultaneously.

### 1. Start the Backend (Express + MongoDB)
1. Open a terminal and navigate to the backend folder: `cd 11-Note-Taker/backend`
2. Install dependencies: `npm install`
3. Ensure MongoDB is running (or add `.env` with `MONGO_URI`).
4. Start the backend server: `node index.js`
   *(Runs on http://localhost:5000)*

### 2. Start the Frontend (React)
1. Open a **SECOND, NEW** terminal window.
2. Navigate to the frontend folder: `cd 11-Note-Taker/frontend`
3. Install dependencies: `npm install`
4. Start the React app: `npm run dev`
   *(Runs on http://localhost:5173)*

### 3. Run with Docker Compose
`docker compose up -d --build` and open http://localhost.

### 4. Run with Kubernetes
The manifests live in `k8s/`, split into one file per resource (see
`k8s/README.md`). They deploy the whole stack: MongoDB (Secret + Deployment
with an `emptyDir` volume), the backend and the frontend (both with 2
replicas), plus their Services. Only the frontend is exposed outside the cluster through a
`LoadBalancer` on port 80 (EKS creates an ELB); Vite forwards `/api` requests to
the `backend` Service, so there is no hardcoded API URL and no CORS.

```bash
# 1. Build and publish the images (they are already available on Docker Hub).
docker build -t unaxetxebe94/11-note-taker-backend:latest ./backend
docker build -t unaxetxebe94/11-note-taker-frontend:latest ./frontend
docker push unaxetxebe94/11-note-taker-backend:latest
docker push unaxetxebe94/11-note-taker-frontend:latest

# 2. Deploy (the manifests pull from Docker Hub)
kubectl apply -f k8s/
kubectl get pods,svc -w

# 3. Open the app
kubectl get svc frontend -w                  # wait for the ELB DNS (EKS)
minikube service frontend --url              # minikube (needs `minikube tunnel`)
kubectl port-forward svc/frontend 8080:80    # fallback without a cloud provider
```

For a local cluster, the same images can be pulled from Docker Hub or loaded
with `kind load docker-image unaxetxebe94/11-note-taker-backend:latest` (and
the frontend equivalent).

## Code Explanation

- **Form State Object**: Instead of having three `useState` hooks (`title`, `content`, `category`), we used a single object: `useState({ title: '', content: '', category: 'General' })`.
- **`handleInputChange`**: We gave every input a `name` attribute matching the state object's keys. When the user types, we dynamically update the correct field using `[e.target.name]: e.target.value`.

## 📝 Assignments

1. **Filtering by Category:** Add three buttons at the top of the note list ("All", "Work", "Personal"). Create a new state variable called `activeCategory`. Modify the `notes.map` function to only render notes that match the selected category (or all of them if "All" is selected).
2. **Sort by Date:** Modify the backend `index.js` `GET /api/notes` route. Currently, it uses `.sort({ updatedAt: -1 })`. Change it to `-1` or `1` and see how the order changes on the frontend. Then, add a toggle button on the frontend to switch between Oldest First and Newest First.
