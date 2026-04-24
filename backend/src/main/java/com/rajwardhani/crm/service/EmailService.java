package com.rajwardhani.crm.service;

import com.rajwardhani.crm.dto.EmailRequest;

public interface EmailService {
    void sendWelcomeEmail(String to, String name);
    void sendOtpEmail(String to, String otp);
    void sendDealEmail(String to, String dealName, String stage);
    void sendEmail(EmailRequest emailRequest);
    void sendPasswordResetEmail(String to, String otp);  // Add this

}