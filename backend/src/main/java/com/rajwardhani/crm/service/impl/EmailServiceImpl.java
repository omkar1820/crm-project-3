package com.rajwardhani.crm.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.rajwardhani.crm.dto.EmailRequest;
import com.rajwardhani.crm.service.EmailService;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);
 
    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Override
    @Async
    public void sendWelcomeEmail(String to, String name) {
        try {
            Context context = new Context();
            context.setVariable("name", name);
            context.setVariable("email", to);
            String htmlContent = templateEngine.process("welcome-email", context);
            sendHtmlEmail(to, "Welcome to Rajwardhani CRM", htmlContent);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    @Async
    public void sendOtpEmail(String to, String otp) {
        try {
            Context context = new Context();
            context.setVariable("otp", otp);
            
            System.out.println("Aniket Phalphale : "+otp);
            context.setVariable("name", to.split("@")[0]);
            String htmlContent = templateEngine.process("otp-email", context);
            sendHtmlEmail(to, "OTP Verification - Rajwardhani CRM", htmlContent);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    @Async
    public void sendDealEmail(String to, String dealName, String stage) {
        try {
            Context context = new Context();
            context.setVariable("dealName", dealName);
            context.setVariable("stage", stage);
            context.setVariable("userName", to.split("@")[0]);
            context.setVariable("amount", 500000);
            context.setVariable("customerName", "Sample Customer");
            context.setVariable("ownerName", "John Doe");
            context.setVariable("expectedCloseDate", "2024-02-15");
            String htmlContent = templateEngine.process("deal-email", context);
            sendHtmlEmail(to, "Deal Update: " + dealName, htmlContent);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void sendEmail(EmailRequest emailRequest) {
        try {
            sendHtmlEmail(emailRequest.getTo(), emailRequest.getSubject(), emailRequest.getBody());
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        mailSender.send(message);
    }
    
    @Override
    @Async
    public void sendPasswordResetEmail(String to, String otp) {
        try {
            Context context = new Context();
            context.setVariable("name", extractNameFromEmail(to));
            context.setVariable("otp", otp);
            context.setVariable("expiryMinutes", 5);
            context.setVariable("year", String.valueOf(java.time.Year.now().getValue()));
            
            String htmlContent = templateEngine.process("reset-password", context);
            sendHtmlEmail(to, "Password Reset Request - Rajwardhani CRM", htmlContent);
            log.info("Password reset email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", to, e);
            throw new RuntimeException("Failed to send password reset email: " + e.getMessage());
        }
    }
    private String extractNameFromEmail(String email) {
        try {
            String name = email.substring(0, email.indexOf('@'));
            // Capitalize first letter
            return name.substring(0, 1).toUpperCase() + name.substring(1);
        } catch (Exception e) {
            return "User";
        }
    }
}