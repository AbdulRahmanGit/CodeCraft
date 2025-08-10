# Optional Google Generative AI import
try:
    import google.generativeai as genai
except ImportError:
    genai = None
import os
from dotenv import load_dotenv
import typing_extensions
import json
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Dict, Any, Optional

# Load environment variables
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY") or "AlzaSyAyO4nGwBkOi3Gidv9z5E7f4oglfRv9Jew"
smtp_email = os.getenv("EMAIL_ADDRESS")
smtp_password = os.getenv("EMAIL_PASSWORD")

#USE_MOCK_CONTENT = not (api_key and genai)
USE_MOCK_EMAIL = not (smtp_email and smtp_password)

# Define the schema for the JSON response
class DomainContent(typing_extensions.TypedDict):
    header_title: str
    introduction_greeting: str
    introduction_message: str
    programming_tip_title: str
    programming_tip_description: str
    programming_tip_code: str
    programming_tip_output: str
    domain_challenge_title: str
    domain_challenge_problem: str
    domain_challenge_solution_steps: str
    domain_challenge_code: str
    domain_resources: str
    footer_message: str

# Initialize the Gemini model (when available)
if api_key and genai:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(
        'gemini-1.5-flash',
        generation_config={
            "temperature": 1,
            "top_p": 0.95,
            "top_k": 64,
            "max_output_tokens": 8192,
            "response_mime_type": "application/json",
        }, 
        system_instruction="You are an automated Email Generator for CodeCraft, providing personalized content about Quality Engineering & Automation (QEA) and Full Stack Development. You generate engaging, practical content tailored to each user's domain and skill level."
    )


def _mock_content(name: str, domain_name: str, difficulty: str) -> Dict[str, Any]:
    return {
        "header_title": f"CodeCraft Daily Digest - Level Up Your {domain_name} Skills!",
        "introduction_greeting": f"Hello {name},",
        "introduction_message": f"Here's a {difficulty} digest to keep your {domain_name} skills sharp.",
        "programming_tip_title": f"Quick {domain_name} Tip ({difficulty.title()})",
        "programming_tip_description": f"Use small, focused functions and write tests first to guide design at the {difficulty} level.",
        "programming_tip_code": "def add(a, b):\n    return a + b\n\n# Example test\nassert add(2, 3) == 5",
        "programming_tip_output": "No output (assertions pass).",
        "domain_challenge_title": f"{domain_name} Challenge ({difficulty.title()})",
        "domain_challenge_problem": f"Implement a small utility and write at least 3 tests.",
        "domain_challenge_solution_steps": [
            "Define the function signature",
            "Write failing tests for 3 cases",
            "Implement, then refactor"
        ],
        "domain_challenge_code": "# Write your solution here",
        "domain_resources": f"1) Official docs\n2) A curated article for {domain_name}",
        "footer_message": f"Keep learning, {name}!"
    }


def generate_domain_content(name: str, domain: str, difficulty: str) -> Optional[Dict[str, Any]]:
    """
    Generate personalized content based on user's domain (QEA or Full Stack)
    """
    # Map domains to more descriptive names
    domain_mapping = {
        'qea': 'Quality Engineering & Automation',
        'fullstack': 'Full Stack Development'
    }
    domain_name = domain_mapping.get(domain.lower(), domain)

    
    prompt = f'''
You are an automated email assistant for CodeCraft, responsible for generating unique and engaging email content for users based on their domain and skill level. Please generate content using the following placeholders:

1. **Recipient Name**: {name}
2. **Domain**: {domain_name}
3. **Difficulty Level**: {difficulty}

The content should be well-structured, educational, non-repetitive, and tailored to the specified domain and difficulty level. 

For QEA (Quality Engineering & Automation) domain, focus on:
- Testing frameworks and methodologies
- Automation tools and practices
- Quality assurance processes
- Performance testing
- API testing
- UI/UX testing
- DevOps practices

For Full Stack Development domain, focus on:
- Frontend frameworks and libraries
- Backend development and APIs
- Database design and management
- Full stack architecture
- Deployment and hosting
- Modern development practices
- Integration patterns

Output the content in JSON format with the following structure:

{{
    "header_title": f"CodeCraft Daily Digest - Level Up Your {domain_name} Skills!",
    "introduction_greeting": f"Hello {name},",
    "introduction_message": f"Ready to enhance your {domain_name} skills? Let's dive into some practical insights and challenges to keep you ahead in your domain!",
    "programming_tip_title": f"Domain Tip: Practical insight for {domain_name} at the {difficulty} level",
    "programming_tip_description": f"Provide a unique and detailed tip tailored to {domain_name} and the {difficulty} level. Ensure this tip is non-repetitive, practical, and immediately applicable.",
    "programming_tip_code": "Include a concise code example that demonstrates the tip in action",
    "programming_tip_output": "Show the expected output or result of the code example",
    "domain_challenge_title": f"Domain Challenge: {domain_name} at the {difficulty} level",
    "domain_challenge_problem": f"Describe a unique practical challenge relevant to {domain_name} at the {difficulty} level. Make it realistic and industry-relevant.",
    "domain_challenge_solution_steps": [
        "Step 1: Describe the first step to solve the challenge",
        "Step 2: Describe the second step to solve the challenge", 
        "Step 3: Describe the third step to solve the challenge"
    ],
    "domain_challenge_code": "Provide the full solution code for the challenge",
    "domain_resources": "Provide 2-3 relevant learning resources, tools, or articles for {domain_name} at the {difficulty} level",
    "footer_message": f"Keep learning and growing in {domain_name}, {name}! See you in the next challenge!"
}}

Please ensure that each field is filled with thoughtful and non-repetitive content, focusing on practical application and real-world relevance in the {domain_name} domain.
'''

    try:
        # Generate the content using the model
        response = model.generate_content(prompt)
        content = json.loads(response.text)
        return content
    except Exception as e:
        # Fallback to mock content
        print(f"❌ Error generating content: {e}")
        return _mock_content(name, domain_name, difficulty)


def create_html_email(content: Dict[str, Any]) -> str:
    """
    Convert the generated content into a beautiful HTML email
    """
    html_template = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>{content.get('header_title', 'CodeCraft Daily Digest')}</title>
        <style>
            body {{
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }}
            .email-container {{
                background-color: white;
                border-radius: 10px;
                padding: 30px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }}
            .header {{
                text-align: center;
                border-bottom: 3px solid #3b82f6;
                padding-bottom: 20px;
                margin-bottom: 30px;
            }}
            .header h1 {{
                color: #3b82f6;
                margin: 0;
                font-size: 24px;
            }}
            .greeting {{
                font-size: 18px;
                color: #374151;
                margin-bottom: 20px;
            }}
            .section {{
                margin-bottom: 30px;
                padding: 20px;
                background-color: #f8fafc;
                border-radius: 8px;
                border-left: 4px solid #3b82f6;
            }}
            .section h2 {{
                color: #1f2937;
                margin-top: 0;
                font-size: 20px;
            }}
            .code-block {{
                background-color: #1f2937;
                color: #f3f4f6;
                padding: 15px;
                border-radius: 6px;
                font-family: 'Courier New', monospace;
                font-size: 14px;
                overflow-x: auto;
                margin: 10px 0;
            }}
            .output-block {{
                background-color: #ecfdf5;
                color: #065f46;
                padding: 10px;
                border-radius: 6px;
                font-family: 'Courier New', monospace;
                font-size: 14px;
                border-left: 4px solid #10b981;
            }}
            .steps {{
                background-color: #fef3c7;
                padding: 15px;
                border-radius: 6px;
                border-left: 4px solid #f59e0b;
            }}
            .steps ol {{
                margin: 0;
                padding-left: 20px;
            }}
            .resources {{
                background-color: #e0e7ff;
                padding: 15px;
                border-radius: 6px;
                border-left: 4px solid #6366f1;
            }}
            .footer {{
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #e5e7eb;
                color: #6b7280;
                font-style: italic;
            }}
            .challenge-section {{
                background-color: #fef2f2;
                border-left: 4px solid #ef4444;
            }}
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <h1>{content.get('header_title', 'CodeCraft Daily Digest')}</h1>
            </div>
            
            <div class="greeting">
                <p><strong>{content.get('introduction_greeting', 'Hello there,')}</strong></p>
                <p>{content.get('introduction_message', '')}</p>
            </div>
            
            <div class="section">
                <h2>{content.get('programming_tip_title', 'Programming Tip')}</h2>
                <p>{content.get('programming_tip_description', '')}</p>
                <div class="code-block">{content.get('programming_tip_code', '')}</div>
                <div class="output-block">Output: {content.get('programming_tip_output', '')}</div>
            </div>
            
            <div class="section challenge-section">
                <h2>{content.get('domain_challenge_title', 'Domain Challenge')}</h2>
                <p>{content.get('domain_challenge_problem', '')}</p>
                <div class="steps">
                    <ol>
                        {''.join([f'<li>{step}</li>' for step in content.get('domain_challenge_solution_steps', [])])}
                    </ol>
                </div>
                <div class="code-block">{content.get('domain_challenge_code', '')}</div>
            </div>
            
            <div class="section resources">
                <h2>Learning Resources</h2>
                <p>{content.get('domain_resources', '')}</p>
            </div>
            
            <div class="footer">
                <p>{content.get('footer_message', 'Keep coding and keep learning!')}</p>
                <p><small>Generated by CodeCraft AI • {datetime.now().strftime('%B %d, %Y')}</small></p>
            </div>
        </div>
    </body>
    </html>
    """
    return html_template


def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """Send email via SMTP or mock if not configured"""
    if USE_MOCK_EMAIL:
        print(f"📧 [MOCK] Email to {to_email}: {subject}")
        return True
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = smtp_email
        msg['To'] = to_email
        html_part = MIMEText(html_content, 'html')
        msg.attach(html_part)
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(smtp_email, smtp_password)
            server.send_message(msg)
        print(f"✅ Email sent successfully to {to_email}")
        return True
    except Exception as e:
        print(f"❌ Failed to send email to {to_email}: {e}")
        return False


def send_daily_digest(user_email: str, user_name: str, domain: str, difficulty: str) -> bool:
    """
    Generate and send daily digest email to a user
    """
    try:
        content = generate_domain_content(user_name, domain, difficulty)
        if not content:
            print(f"❌ Failed to generate content for {user_email}")
            return False
        html_content = create_html_email(content)
        subject = content.get('header_title', 'CodeCraft Daily Digest')
        success = send_email(user_email, subject, html_content)
        return success
    except Exception as e:
        print(f"❌ Error sending daily digest to {user_email}: {e}")
        return False

def map_progress_to_difficulty(progress_pct: int) -> str:
    try:
        p = int(progress_pct)
    except Exception:
        return 'beginner'
    if p < 25:
        return 'beginner'
    if p < 50:
        return 'intermediate'
    if p < 75:
        return 'advanced'
    return 'expert'

# Test function
def test_content_generation():
    """
    Test the content generation functionality
    """
    print("🧪 Testing content generation...")
    
    # Test QEA content
    qea_content = generate_domain_content("John", "qea", "intermediate")
    print(qea_content)
    if qea_content:
        print("✅ QEA content generated successfully")
        print(f"Title: {qea_content.get('header_title', 'N/A')}")
    else:
        print("❌ QEA content generation failed")
    
    # Test Full Stack content
    fullstack_content = generate_domain_content("Jane", "fullstack", "beginner")
    print(fullstack_content)
    if fullstack_content:
        print("✅ Full Stack content generated successfully")
        print(f"Title: {fullstack_content.get('header_title', 'N/A')}")
    else:
        print("❌ Full Stack content generation failed")

if __name__ == "__main__":
    test_content_generation() 