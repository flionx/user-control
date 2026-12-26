import { env } from "../config/env";

interface SendEmailInput {
  toEmail: string;
  name: string;
  subject: string;
  htmlContent: string;
}

export async function sendEmail(input: SendEmailInput) {
  const sender = {
    name: "User Control",
    email: env.EMAIL_FROM
  };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "api-key": env.BREVO_API_KEY
    },
    body: JSON.stringify({
      sender,
      to: [{ email: input.toEmail, name: input.name }],
      subject: input.subject,
      htmlContent: input.htmlContent
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo email error: ${response.status} ${error}`);
  }
}
