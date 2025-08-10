// src/lib/email-service.ts

export async function sendOtp(email: string, otp: string): Promise<boolean> {
  try {
    // Use the backend SMTP service with the OTP
    const response = await fetch('http://localhost:8000/api/otp/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('📧 OTP sent successfully via backend SMTP');
      return true;
    } else {
      console.error('❌ Failed to send OTP:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Email service error:', error);
    return false;
  }
}

export async function verifyOtp(email: string, otp: string): Promise<{ success: boolean; user?: any; error?: string }> {
  try {
    const response = await fetch('http://localhost:8000/api/otp/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    if (response.ok) {
      const result = await response.json();
      return { success: true, user: result.user };
    } else {
      const error = await response.json();
      return { success: false, error: error.detail || 'OTP verification failed' };
    }
  } catch (error) {
    console.error('❌ OTP verification error:', error);
    return { success: false, error: 'Network error' };
  }
}