import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface DeadlineReminderData {
  userName: string;
  programName: string;
  universityName: string;
  deadline: Date;
  daysUntilDeadline: number;
}

export interface TaskReminderData {
  userName: string;
  taskTitle: string;
  taskDescription?: string;
  dueDate: Date;
  daysUntilDue: number;
}

@Injectable()
export class NotificationsService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(NotificationsService.name);
  private readonly fromEmail: string;

  constructor(private configService: ConfigService) {
    // Configure email transporter
    const emailConfig = {
      host: this.configService.get('EMAIL_HOST', 'smtp.gmail.com'),
      port: this.configService.get('EMAIL_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASSWORD'),
      },
    };

    this.fromEmail = this.configService.get('EMAIL_FROM', 'noreply@admissions.ai');

    // Only create transporter if email credentials are provided
    if (emailConfig.auth.user && emailConfig.auth.pass) {
      this.transporter = nodemailer.createTransport(emailConfig);
      this.logger.log('Email transporter configured');
    } else {
      this.logger.warn('Email credentials not provided. Email notifications disabled.');
    }
  }

  /**
   * Send a generic email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn(`Email not sent (no transporter): ${options.subject}`);
      return false;
    }

    try {
      await this.transporter.sendMail({
        from: this.fromEmail,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}: ${error.message}`);
      return false;
    }
  }

  /**
   * Send application deadline reminder
   */
  async sendDeadlineReminder(email: string, data: DeadlineReminderData): Promise<boolean> {
    const subject = `Reminder: ${data.programName} Application Deadline in ${data.daysUntilDeadline} Days`;

    const html = this.getDeadlineReminderTemplate(data);
    const text = `Hi ${data.userName},\n\nThis is a reminder that the application deadline for ${data.programName} at ${data.universityName} is coming up in ${data.daysUntilDeadline} days.\n\nDeadline: ${data.deadline.toLocaleDateString()}\n\nBest regards,\nAI Admissions Platform`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  /**
   * Send task reminder
   */
  async sendTaskReminder(email: string, data: TaskReminderData): Promise<boolean> {
    const subject = `Reminder: ${data.taskTitle} Due in ${data.daysUntilDue} Days`;

    const html = this.getTaskReminderTemplate(data);
    const text = `Hi ${data.userName},\n\nThis is a reminder about your task: ${data.taskTitle}\n${data.taskDescription ? `\n${data.taskDescription}\n` : ''}\nDue Date: ${data.dueDate.toLocaleDateString()}\n\nBest regards,\nAI Admissions Platform`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, userName: string): Promise<boolean> {
    const subject = 'Welcome to AI Admissions Platform!';

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to AI Admissions Platform!</h1>
            </div>
            <div class="content">
              <p>Hi ${userName},</p>
              <p>Thank you for joining AI Admissions Platform! We're excited to help you on your study abroad journey.</p>
              <p><strong>Here's what you can do:</strong></p>
              <ul>
                <li>🎓 Browse 1,260+ university programs worldwide</li>
                <li>💰 Discover 43+ scholarships tailored to your profile</li>
                <li>🤖 Get AI-powered program recommendations</li>
                <li>📋 Manage your application timeline and tasks</li>
                <li>📊 Compare programs side-by-side</li>
              </ul>
              <p>Get started by completing your profile to receive personalized recommendations!</p>
              <p style="text-align: center;">
                <a href="${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/profile" class="button">Complete Your Profile</a>
              </p>
              <p>Best regards,<br>The AI Admissions Team</p>
            </div>
            <div class="footer">
              <p>AI Admissions Platform | Your Study Abroad Journey Simplified</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `Hi ${userName},\n\nWelcome to AI Admissions Platform! We're excited to help you on your study abroad journey.\n\nBest regards,\nAI Admissions Platform`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  /**
   * Get deadline reminder email template
   */
  private getDeadlineReminderTemplate(data: DeadlineReminderData): string {
    const urgency = data.daysUntilDeadline <= 7 ? 'urgent' : 'upcoming';
    const urgencyColor = data.daysUntilDeadline <= 7 ? '#ef4444' : '#f59e0b';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: ${urgencyColor}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .deadline-box { background: white; border-left: 4px solid ${urgencyColor}; padding: 20px; margin: 20px 0; border-radius: 5px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⏰ Application Deadline Reminder</h1>
            </div>
            <div class="content">
              <p>Hi ${data.userName},</p>
              <p>This is ${urgency === 'urgent' ? 'an <strong>URGENT</strong>' : 'a'} reminder about your upcoming application deadline:</p>
              <div class="deadline-box">
                <h2 style="margin-top: 0;">${data.programName}</h2>
                <p><strong>University:</strong> ${data.universityName}</p>
                <p><strong>Deadline:</strong> ${data.deadline.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p style="font-size: 18px; color: ${urgencyColor};"><strong>${data.daysUntilDeadline} days remaining</strong></p>
              </div>
              <p><strong>Action items to complete before the deadline:</strong></p>
              <ul>
                <li>✅ Complete application form</li>
                <li>✅ Submit required documents</li>
                <li>✅ Pay application fee</li>
                <li>✅ Submit test scores</li>
                <li>✅ Request recommendation letters</li>
              </ul>
              <p style="text-align: center;">
                <a href="${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/dashboard" class="button">View Dashboard</a>
              </p>
              <p>Good luck with your application!</p>
              <p>Best regards,<br>The AI Admissions Team</p>
            </div>
            <div class="footer">
              <p>AI Admissions Platform | Your Study Abroad Journey Simplified</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Get task reminder email template
   */
  private getTaskReminderTemplate(data: TaskReminderData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #667eea; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .task-box { background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📋 Task Reminder</h1>
            </div>
            <div class="content">
              <p>Hi ${data.userName},</p>
              <p>You have a task due soon:</p>
              <div class="task-box">
                <h2 style="margin-top: 0;">${data.taskTitle}</h2>
                ${data.taskDescription ? `<p>${data.taskDescription}</p>` : ''}
                <p><strong>Due Date:</strong> ${data.dueDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p style="font-size: 18px; color: #667eea;"><strong>${data.daysUntilDue} days remaining</strong></p>
              </div>
              <p style="text-align: center;">
                <a href="${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/dashboard" class="button">View All Tasks</a>
              </p>
              <p>Best regards,<br>The AI Admissions Team</p>
            </div>
            <div class="footer">
              <p>AI Admissions Platform | Your Study Abroad Journey Simplified</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      this.logger.log('Email connection verified');
      return true;
    } catch (error) {
      this.logger.error(`Email connection failed: ${error.message}`);
      return false;
    }
  }
}
