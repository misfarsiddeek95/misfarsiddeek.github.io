# Misfar Siddeek, portfolio

A single-page site: HTML, Tailwind CSS, vanilla JavaScript and one PHP endpoint. No Node project and nothing to install in this folder.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `send-email.php` | Contact form endpoint |
| `assets/css/styles.css` | Colours, fonts, vintage details and sparkle |
| `assets/css/tailwind.css` | Compiled Tailwind output (generated, do not edit) |
| `assets/css/tailwind.input.css` | Source for `tailwind.css` |
| `assets/js/script.js` | Phone menu, smooth scrolling, project filters, form submission, heading stars |
| `assets/img/misfar-siddeek-pencil.webp` | Pencil-sketch portrait used on the page |
| `assets/img/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser tab and home-screen icons |
| `assets/img/misfar-siddeek-ink.webp` | Earlier ink-and-wash version, not used |
| `assets/img/misfar-siddeek-sketch.jpg` | Earlier pencil sketch, not used |
| `assets/img/misfar-siddeek.jpg` | The same crop as a photo, not used by the page |
| `assets/img/misfar-siddeek-original.jpeg` | Your full photo, not used by the page |

## Run locally

Needs PHP 8.0 or newer.

```sh
php -S localhost:8000
```

Open <http://localhost:8000>. Opening `index.html` directly from disk shows the page, but the form needs PHP.

## Test the form without sending mail

PHP's `mail()` hands messages to the machine's mail program. On a laptop it often reports success while nothing is ever delivered. To inspect the message instead, write it to a file:

```sh
php -d sendmail_path="tee /tmp/portfolio-mail.eml >/dev/null" -S localhost:8000
```

Submit the form, then read `/tmp/portfolio-mail.eml`. The body is base64 encoded.

To see the failure message:

```sh
php -d sendmail_path=/usr/bin/false -S localhost:8000
```

## Going live

1. Upload `index.html`, `send-email.php` and the `assets/` folder to a PHP host. You can leave out `tailwind.input.css`, the original photo, `README.md` and `.hallmark/`.
2. In `send-email.php`, set `MAIL_FROM` to a mailbox on your domain.
3. Make sure the host can send mail, and publish SPF and DKIM records for the domain.
4. Send yourself a test message and check the spam folder.

If the host blocks `mail()`, replace that call with SMTP (for example PHPMailer).

The form has a honeypot but no rate limit. Add one at the host or web server if spam gets through.

## Rebuild Tailwind

Only needed after adding or changing classes in `index.html` or `script.js`. Download the [standalone Tailwind CLI](https://github.com/tailwindlabs/tailwindcss/releases) (v4) for your system, then run:

```sh
./tailwindcss -i assets/css/tailwind.input.css -o assets/css/tailwind.css --minify
```
