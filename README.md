# YC Companies LinkedIn Outreach Tool

A modern web application for browsing Y Combinator (YC) companies and generating personalized LinkedIn outreach messages using Gemini 2.5 AI.

## Features

- **Browse YC Companies**: View and search through thousands of YC companies with detailed information
- **Smart Search**: Search by company name, description, location, or tags
- **Status Filtering**: Filter companies by Active/Inactive status
- **AI-Powered Outreach**: Generate personalized LinkedIn outreach messages using Gemini 2.5
- **Modern UI**: Clean, responsive design with Bootstrap 5
- **Direct Links**: Quick access to company websites and LinkedIn profiles
- **Copy to Clipboard**: Easy message copying for quick outreach

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd LinkedinBot\ OutReach
```

### 2. Create and Activate a Virtual Environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root with your Gemini API key:

```
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

To get a Gemini API key:
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into the `.env` file

### 5. Run the Application

```bash
source .venv/bin/activate
python app.py
```

The application will start on `http://localhost:5000`

## Usage

1. **Open your browser** and go to `http://localhost:5000`
2. **Browse companies** in the left panel
3. **Search** for specific companies using the search bar
4. **Click on a company** to view detailed information
5. **Generate outreach message** using the AI button
6. **Copy the message** and use the LinkedIn link to connect

## System Prompt

The AI is configured with the following system prompt:
- You are from Replit AI, a company that provides digital outreach solutions
- Generate professional, personalized LinkedIn outreach messages
- Messages should be concise (max 200 words)
- Include clear call-to-action
- Be friendly but professional
- Mention that their company needs digital outreach

## Data Source

The application uses YC companies data from CSV files in the `archive(2)/` directory:
- `2023-07-13-yc-companies.csv` (primary source)
- `2023-02-27-yc-companies.csv` (backup)

## File Structure

```
LinkedinBot OutReach/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── README.md              # This file
├── .env                   # Environment variables (not committed)
├── templates/
│   └── index.html         # Main HTML template
├── static/
│   ├── css/
│   │   └── style.css     # Custom styles
│   └── js/
│       └── app.js        # Frontend JavaScript
└── archive(2)/
    ├── 2023-07-13-yc-companies.csv
    └── 2023-02-27-yc-companies.csv
```

## Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Bootstrap 5
- **Icons**: Font Awesome 6
- **AI**: Google Gemini 2.5 API
- **Data Processing**: Pandas
- **Environment Management**: python-dotenv

## Troubleshooting

- **API Key Error**: Make sure you've replaced the placeholder API key with your actual Gemini API key in `.env`
- **Data Loading Issues**: Ensure the CSV files are in the correct location (`archive(2)/` directory)
- **Port Already in Use**: Change the port in `app.py` if port 5000 is already in use
- **Error generating message**: Ensure your Gemini API key is valid and has sufficient quota

## License

This project is for educational and business outreach purposes. 