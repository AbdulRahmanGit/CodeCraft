import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.email_content_service import generate_domain_content, create_html_email, send_email


def main():
    # Inputs
    email = os.getenv('TEST_EMAIL', 'dev@example.com')
    name = os.getenv('TEST_NAME', 'Test User')
    domain = os.getenv('TEST_DOMAIN', 'qea')  # 'qea' or 'fullstack'
    difficulty = os.getenv('TEST_DIFFICULTY', 'beginner')

    # Generate content
    content = generate_domain_content(name, domain, difficulty)
    if not content:
        print('Content generation failed (None returned)')
        sys.exit(1)

    subject = content.get('header_title', 'CodeCraft Daily Digest')
    html = create_html_email(content)

    print('--- Email Diagnostics ---')
    print(f'To: {email}')
    print(f'Subject: {subject}')
    print(f'Domain: {domain}, Difficulty: {difficulty}')
    print(f'HTML length: {len(html)}')
    print('HTML preview (first 300 chars):')
    print(html[:300].replace('\n', ' ') + '...')

    # Attempt send
    ok = send_email(email, subject, html)
    print(f'Send result: {ok}')


if __name__ == '__main__':
    main() 