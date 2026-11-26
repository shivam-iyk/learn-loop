import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendMail(name: string, otp: number, email: string) {
  const mailer = process.env.MAILER_DOMAIN;
  if (!mailer) {
    throw new Error("Mailer not configured");
  }

  const { data, error } = await resend.emails.send({
    from: `account@${mailer}`,
    to: [email],
    subject: "LearnLoop - Your Verification Code",
    template: {
      id: "otp-verification",
      variables: {
        NAME: name,
        OTP: otp.toString().padStart(6, "0"),
        USER_EMAIL: email,
      },
    },
  });

  if (error) {
    return console.error({ error });
  }
  return data;
}

export default sendMail;
