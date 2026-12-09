# Contact email

The contact form submits to `POST /api/contact`. The server delivers plain-text email to `diptisingh11103@gmail.com` through Gmail SMTP. Replying to a delivered message addresses the visitor.

## Mail settings

Use Node 20.12 or newer. Set the following environment variables on the server, or put them in `~/.config/dipti-portfolio/mail.env` under the account running the server.

```dotenv
GMAIL_USER=diptisingh11103@gmail.com
GMAIL_APP_PASSWORD=
```

Fill in a Google App Password for the sender account. Keep the file private (mode 600). The backend reads it on each submission. Environment variables take precedence.

## Run

Use `npm run dev` for development. For a production build, run `npm run build` followed by `npm start`. The Node process serves both the compiled site and the contact endpoint. It listens on `127.0.0.1:4173` by default. Set `HOST` and `PORT` to match your hosting service.
