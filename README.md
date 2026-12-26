# AI-Based Car Damage Detection & Accessories Recommendation System

An AI-powered web application that detects visible car damage from uploaded images using YOLOv8 and recommends relevant car accessories based on the detected damage category.

This is an MCA final-year academic project developed to demonstrate the practical use of computer vision, machine learning, and full-stack web development.

## Project Preview

![AI Car Damage Detection System](docs/images/ai-car-accessories-preview.png)

## Features

- **AI-Based Damage Detection:** Detects dents, scratches, cracks, broken glass, broken lamps, and flat tyres using a custom-trained YOLOv8 model.
- **Visual Detection Results:** Displays detected damage with bounding boxes and confidence scores.
- **Damage Assessment:** Provides estimated damage severity, repair costs, and vehicle health indicators using application-defined rules.
- **Accessories Recommendations:** Suggests relevant car accessories based on detected damage.
- **Reports and History:** Generates reports and maintains users' previous scan records.
- **User Management:** Includes registration, login, and profile management.
- **Admin Dashboard:** Supports user, scan, order, and accessory management.
- **Shopping Features:** Includes an accessories catalogue, cart, checkout, and Razorpay payment integration.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| HTTP Requests | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python, Flask |
| AI / Computer Vision | YOLOv8, Ultralytics, OpenCV, Pillow |
| Database | MongoDB |
| Authentication | bcrypt |
| Payments | Razorpay |
| PDF Reports | ReportLab |

## Project Structure

```text
car-ai-project/
│
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── seed_db.py
│   ├── requirements.txt
│   ├── best.pt
│   ├── .env.example
│   └── ...
│
├── frontend/
│   └── frontend/
│       ├── src/
│       ├── public/
│       ├── package.json
│       └── .env.example
│
├── docs/
│   └── images/
│       └── ai-car-accessories-preview.png
│
├── .gitignore
└── README.md
```

## Running the Project Locally

### Prerequisites

Install the following before running the application:

- Python
- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/pratik-pd/AI-Based-Car-Accessories-Recommendation-System-Using-Image-Detetction.git
cd AI-Based-Car-Accessories-Recommendation-System-Using-Image-Detetction
```

### 2. Set Up the Backend

Open a terminal in the project root and run:

```powershell
cd backend

python -m venv venv

.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create a `.env` file by copying `.env.example`:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables in `backend/.env`, including:

- MongoDB connection URI
- Razorpay credentials
- Email configuration
- Admin email and a strong admin password (at least 12 characters)

Start MongoDB before running the backend.

Initialize the database and start Flask:

```powershell
python seed_db.py

python app.py
```

The backend runs at:

`http://127.0.0.1:5000`

### 3. Set Up the Frontend

Open a second terminal from the project root:

```powershell
cd frontend/frontend

npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Configure the Razorpay public key in `frontend/frontend/.env`:

```env
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Start the development server:

```powershell
npm run dev
```

Open the local URL displayed by Vite in your browser.

**Keep both backend and frontend terminals running while using the application.**

## AI Model Information

The application uses a YOLOv8 model trained to recognize six vehicle damage categories:

1. Dent
2. Scratch
3. Crack
4. Glass Shatter
5. Broken Lamp
6. Flat Tyre

The model processes uploaded vehicle images and returns detected damage categories with confidence scores.

## Important Notes and Limitations

- This is an academic project intended for local demonstration and educational purposes.
- The application is not currently deployed as a public live service.
- Damage severity, repair cost estimates, and vehicle health indicators are based on application-defined rules. They are not direct predictions from the YOLO model.
- AI detection results depend on image quality and model performance; accuracy is not guaranteed.
- Payment and email functionality require valid credentials and configuration.
- The training dataset and some training artifacts are not included in the repository.

## Future Improvements

- Improve model accuracy using a larger and more diverse dataset.
- Expand vehicle damage categories.
- Improve repair cost estimation.
- Deploy the application to a cloud platform.
- Add more advanced vehicle analytics and reporting.

## Author

**Pratik Dipakkumar Parekh**

MCA Final-Year Project

GitHub: [pratik-pd](https://github.com/pratik-pd)

---

*Developed as an academic project exploring AI-based vehicle damage detection and accessories recommendation.*