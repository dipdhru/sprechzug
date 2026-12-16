"""Sends email.json (from daily-email.mjs) through Gmail. Standard library only.

This repo's logs are public, so messages say what is wrong with a secret but never show its value or length.
"""
import json
import os
import re
import smtplib
import sys
from email.message import EmailMessage

HOST = 'smtp.gmail.com'


def credentials(env):
    user = (env.get('GMAIL_USER') or '').strip()
    # Google shows the app password in groups of four; the spaces are not part of it.
    pw = ''.join((env.get('GMAIL_APP_PASSWORD') or '').split())
    missing = [k for k, v in (('GMAIL_USER', user), ('GMAIL_APP_PASSWORD', pw)) if not v]
    if missing:
        sys.exit('Missing repository secret(s): ' + ', '.join(missing) + '. See README, "Daily email".')
    if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', user, re.ASCII):
        sys.exit('GMAIL_USER is not a full email address (name@gmail.com). Save it again.')
    if not re.fullmatch(r'[A-Za-z]{16}', pw):
        sys.exit('GMAIL_APP_PASSWORD is not a 16-letter app password. Create one at '
                 'https://myaccount.google.com/apppasswords and save it again.')
    return user, pw


def connect_ssl():
    return smtplib.SMTP_SSL(HOST, 465, timeout=30)


def connect_starttls():
    s = smtplib.SMTP(HOST, 587, timeout=30)
    s.starttls()
    return s


def sign_in(user, pw):
    for name, connect in (('port 465', connect_ssl), ('port 587', connect_starttls)):
        try:
            s = connect()
            s.login(user, pw)
            return s
        except smtplib.SMTPAuthenticationError as e:
            sys.exit(f'Gmail refused the sign-in on {name} (code {e.smtp_code}). The app password must belong to '
                     'the GMAIL_USER account, and 2-Step Verification must be on.')
        except (smtplib.SMTPException, OSError) as e:
            print(f'{name}: {type(e).__name__}: {e}')
    sys.exit('Both values have the right format, but Gmail closed the connection on both ports.')


def main():
    user, pw = credentials(os.environ)
    with open('email.json', encoding='utf-8') as f:
        m = json.load(f)
    msg = EmailMessage()
    msg['Subject'] = m['subject']
    msg['From'] = f'Sprechzug <{user}>'
    msg['To'] = (os.environ.get('MAIL_TO') or '').strip() or user
    msg.set_content(m['text'])
    msg.add_alternative(m['html'], subtype='html')
    # Only the sign-in is retried, so one run can never send the email twice.
    with sign_in(user, pw) as s:
        s.send_message(msg)
    print('Sent:', m['subject'])


if __name__ == '__main__':
    main()
