import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv
import logging

load_dotenv()

class EmailService:
    def __init__(self):
        self.from_email = os.getenv("EMAIL_ADDRESS")
        self.password = os.getenv("EMAIL_PASSWORD")
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        
        if not self.from_email or not self.password:
            logging.warning("Email credentials not configured. Using mock email service.")
            self.mock_mode = True
        else:
            self.mock_mode = False
    
    def send_otp_email(self, recipient_email: str, otp: str, user_name: str = None) -> bool:
        """Send OTP email to user"""
        subject = "Your CodeCraft Verification Code"
        
        # HTML email template
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f4f4f4; }}
                .container {{ max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }}
                .header {{ text-align: center; margin-bottom: 30px; }}
                .otp-code {{ font-size: 32px; font-weight: bold; color: #2563eb; text-align: center; padding: 20px; background: #f1f5f9; border-radius: 8px; margin: 20px 0; }}
                .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚀 CodeCraft</h1>
                    <h2>Verification Code</h2>
                </div>
                
                <p>Hi {user_name or 'there'},</p>
                
                <p>Welcome to CodeCraft! Use the verification code below to complete your login:</p>
                
                <div class="otp-code">{otp}</div>
                
                <p><strong>This code will expire in 10 minutes.</strong></p>
                
                <p>If you didn't request this code, please ignore this email.</p>
                
                <div class="footer">
                    <p>Best regards,<br>The CodeCraft Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        if self.mock_mode:
            print(f"📧 [MOCK] OTP Email sent to {recipient_email}")
            print(f"🔑 OTP Code: {otp}")
            return True
        
        try:
            msg = MIMEMultipart('alternative')
            msg['From'] = self.from_email
            msg['To'] = recipient_email
            msg['Subject'] = subject
            
            msg.attach(MIMEText(html_body, 'html'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.from_email, self.password)
            
            text = msg.as_string()
            server.sendmail(self.from_email, recipient_email, text)
            server.quit()
            
            logging.info(f"OTP email sent successfully to {recipient_email}")
            return True
            
        except Exception as e:
            logging.error(f"Failed to send OTP email to {recipient_email}: {e}")
            return False
    
    def send_welcome_email(self, recipient_email: str, user_name: str) -> bool:
        """Send welcome email to new user"""
        subject = "Welcome to CodeCraft! 🚀"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f4f4f4; }}
                .container {{ max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }}
                .header {{ text-align: center; margin-bottom: 30px; }}
                .cta {{ text-align: center; margin: 30px 0; }}
                .cta a {{ display: inline-block; padding: 15px 30px; background: #2563eb; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚀 Welcome to CodeCraft!</h1>
                </div>
                
                <p>Hi {user_name},</p>
                
                <p>Welcome to CodeCraft - your personalized coding learning platform!</p>
                
                <p>Here's what you can do:</p>
                <ul>
                    <li>🎯 Access personalized challenges based on your domain</li>
                    <li>💻 Practice with real-time code execution</li>
                    <li>🤝 Collaborate with other developers</li>
                    <li>📊 Track your progress and achievements</li>
                </ul>
                
                <div class="cta">
                    <a href="http://localhost:3001/dashboard">Start Learning Now</a>
                </div>
                
                <p>Happy coding!</p>
                
                <p>Best regards,<br>The CodeCraft Team</p>
            </div>
        </body>
        </html>
        """
        
        if self.mock_mode:
            print(f"📧 [MOCK] Welcome email sent to {recipient_email}")
            return True
        
        try:
            msg = MIMEMultipart('alternative')
            msg['From'] = self.from_email
            msg['To'] = recipient_email
            msg['Subject'] = subject
            
            msg.attach(MIMEText(html_body, 'html'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.from_email, self.password)
            
            text = msg.as_string()
            server.sendmail(self.from_email, recipient_email, text)
            server.quit()
            
            logging.info(f"Welcome email sent successfully to {recipient_email}")
            return True
            
        except Exception as e:
            logging.error(f"Failed to send welcome email to {recipient_email}: {e}")
            return False

# Global email service instance
email_service = EmailService() 