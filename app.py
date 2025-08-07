from flask import Flask, render_template, request, jsonify
import pandas as pd
import os
from dotenv import load_dotenv
import google.genai as genai
from datetime import datetime
import json

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
client = genai.Client(api_key=GEMINI_API_KEY)

def load_companies_data():
    """Load and process YC companies data"""
    try:
        # Use the most recent CSV file
        csv_path = "archive(2)/2023-07-13-yc-companies.csv"
        df = pd.read_csv(csv_path)
        
        # Clean and process the data
        companies = []
        for _, row in df.iterrows():
            company = {
                'id': row.get('company_id', ''),
                'name': str(row.get('company_name', '')) if pd.notna(row.get('company_name')) else '',
                'description': str(row.get('short_description', '')) if pd.notna(row.get('short_description')) else '',
                'long_description': str(row.get('long_description', '')) if pd.notna(row.get('long_description')) else '',
                'batch': str(row.get('batch', '')) if pd.notna(row.get('batch')) else '',
                'status': str(row.get('status', '')) if pd.notna(row.get('status')) else '',
                'location': str(row.get('location', '')) if pd.notna(row.get('location')) else '',
                'country': str(row.get('country', '')) if pd.notna(row.get('country')) else '',
                'year_founded': row.get('year_founded', '') if pd.notna(row.get('year_founded')) else '',
                'founders': str(row.get('founders_names', '')) if pd.notna(row.get('founders_names')) else '',
                'team_size': row.get('team_size', '') if pd.notna(row.get('team_size')) else '',
                'website': str(row.get('website', '')) if pd.notna(row.get('website')) else '',
                'linkedin_url': str(row.get('linkedin_url', '')) if pd.notna(row.get('linkedin_url')) else '',
                'tags': str(row.get('tags', '')) if pd.notna(row.get('tags')) else ''
            }
            companies.append(company)
        
        return companies
    except Exception as e:
        print(f"Error loading companies data: {e}")
        return []

def generate_outreach_message(company_info):
    """Generate personalized outreach message using Gemini API"""
    try:
        prompt = f"""
        You are from Replit AI, a company that provides digital outreach solutions. 
        Generate a professional, personalized LinkedIn outreach message for this company:
        
        Company: {company_info['name']}
        Description: {company_info['description']}
        Location: {company_info['location']}
        Founded: {company_info['year_founded']}
        Founders: {company_info['founders']}
        
        The message should:
        1. Be professional and concise (max 200 words)
        2. Mention that you're from Replit AI
        3. Explain that their company needs digital outreach
        4. Be personalized based on their business
        5. Include a clear call-to-action
        6. Be friendly but professional
        
        Format the response as a clean message without any additional formatting.
        """
        
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=prompt
        )
        return response.text
    except Exception as e:
        return f"Error generating message: {e}"

@app.route('/')
def index():
    """Main page"""
    return render_template('index.html')

@app.route('/api/companies')
def get_companies():
    """API endpoint to get companies data"""
    companies = load_companies_data()
    return jsonify(companies)

@app.route('/api/generate-message', methods=['POST'])
def generate_message():
    """API endpoint to generate outreach message"""
    data = request.get_json()
    company_info = data.get('company', {})
    
    message = generate_outreach_message(company_info)
    
    return jsonify({
        'message': message,
        'company': company_info['name'],
        'linkedin_url': company_info.get('linkedin_url', ''),
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/search-companies', methods=['POST'])
def search_companies():
    """API endpoint to search companies"""
    data = request.get_json()
    query = data.get('query', '').lower()
    
    companies = load_companies_data()
    
    if not query:
        return jsonify(companies[:50])  # Return first 50 if no search query
    
    # Filter companies based on search query
    filtered_companies = []
    for company in companies:
        # Handle NaN values safely
        name = str(company.get('name', '')).lower()
        description = str(company.get('description', '')).lower()
        location = str(company.get('location', '')).lower()
        tags = str(company.get('tags', '')).lower()
        
        if (query in name or 
            query in description or
            query in location or
            query in tags):
            filtered_companies.append(company)
    
    return jsonify(filtered_companies[:50])  # Limit to 50 results

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000) 