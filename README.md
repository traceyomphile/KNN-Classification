# KNN Classification Visualizer

The KNN Classification Visualizer is an interactive full-stack application for exploring the K-Nearest Neighbours classification algorithm. It runs experiments on built-in scikit-learn datasets or datasets uploaded by the user, then presents the model's performance and decision behaviour through an accessible visual interface.

The application supports CSV and TSV uploads, train/test splitting, feature standardisation, odd-value K selection through cross-validation, PCA-based visualisation, confusion matrices, classification reports, and custom point classification. It is intended both as a practical ML tool and as an educational demonstration of how distance-based classification and model configuration affect results.

## Demo

https://github.com/user-attachments/assets/c2428806-3701-49cb-be53-0bd804f5612b


## Technologies

- **Backend:** Python, FastAPI, Pydantic, NumPy, scikit-learn
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Visualisation:** Recharts, Framer Motion
- **Development:** npm, Make

## Getting Started

Install both applications and start them with Make:

```bash
make install
make dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API documentation: http://localhost:8000/docs

## Components

- [Backend documentation](backend/README.md)
- [Frontend documentation](frontend/README.md)
