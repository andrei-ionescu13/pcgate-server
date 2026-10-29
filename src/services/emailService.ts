import nodemailer from 'nodemailer';
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REFRESH_TOKEN,
  GOOGLE_USER,
} from '../constants';

export interface EmailService {
  sendEmail(email: string, subject: string, text: string): Promise<void>;
}

export class NodemailerEmailService implements EmailService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      type: 'OAuth2',
      user: GOOGLE_USER,
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      refreshToken: GOOGLE_REFRESH_TOKEN,
    },
  });

  async sendEmail(email: string, subject: string, text: string): Promise<void> {
    await this.transporter.sendMail({
      from: {
        name: 'PcGate',
        address: GOOGLE_USER,
      },
      to: email,
      subject,
      text,
    });
  }
}
