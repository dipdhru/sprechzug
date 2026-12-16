"""Checks scripts/send-email.py against a fake mail server. Run: python3 tests/send_email.py"""
import contextlib, io, json, os, runpy, smtplib, tempfile
from pathlib import Path

SCRIPT = str(Path(__file__).resolve().parent.parent / 'scripts' / 'send-email.py')
PW = 'abcdefghijklmnop'  # made up


def run(user='me@example.com', pw=PW, drop=(), refuse=False):
    """Returns (sent messages, logins, printed text, exit message or None)."""
    sent, logins = [], []

    class Fake:
        def __init__(self, host, port, timeout): self.port = port
        def __enter__(self): return self
        def __exit__(self, *a): pass
        def starttls(self): pass
        def login(self, u, p):
            logins.append((self.port, u, p))
            if refuse: raise smtplib.SMTPAuthenticationError(535, b'no')
            if self.port in drop: raise smtplib.SMTPServerDisconnected('Connection unexpectedly closed')
        def send_message(self, m): sent.append(m)

    real = smtplib.SMTP, smtplib.SMTP_SSL, dict(os.environ), os.getcwd()
    out, err = io.StringIO(), None
    with tempfile.TemporaryDirectory() as d:
        Path(d, 'email.json').write_text(json.dumps({'subject': 'Tag 1 · ü', 'text': 't', 'html': '<p>t</p>'}))
        try:
            os.chdir(d)
            smtplib.SMTP = smtplib.SMTP_SSL = Fake
            os.environ.update(GMAIL_USER=user, GMAIL_APP_PASSWORD=pw, MAIL_TO='')
            with contextlib.redirect_stdout(out):
                runpy.run_path(SCRIPT, run_name='__main__')
        except SystemExit as e:
            err = str(e.code)
        finally:
            smtplib.SMTP, smtplib.SMTP_SSL = real[:2]
            os.environ.clear(); os.environ.update(real[2]); os.chdir(real[3])
    return sent, logins, out.getvalue(), err


sent, logins, _, err = run()
assert err is None and len(sent) == 1 and [l[0] for l in logins] == [465] and sent[0]['To'] == 'me@example.com'
sent, logins, _, err = run(user=' me@example.com\n', pw='abcd efgh ijkl mnop')
assert err is None and logins == [(465, 'me@example.com', PW)], 'spaces are removed'
sent, logins, _, err = run(drop=(465,))
assert err is None and len(sent) == 1 and [l[0] for l in logins] == [465, 587], 'falls back, sends once'
sent, _, _, err = run(drop=(465, 587))
assert not sent and 'both ports' in err
sent, logins, _, err = run(refuse=True)
assert not sent and '535' in err and len(logins) == 1
for kw, word in (({'user': ''}, 'Missing'), ({'user': 'me'}, 'GMAIL_USER'), ({'pw': 'Secret-123'}, '16-letter')):
    sent, logins, out, err = run(**kw)
    assert not sent and not logins and word in err and 'Secret-123' not in out + err
print('send checks passed')
