package com.rajwardhani.crm.controller;

import com.rajwardhani.crm.dto.EmailRequest;
import com.rajwardhani.crm.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "*")
public class EmailController {

    @Autowired
    private EmailService emailService;

    @PostMapping("/send")
    public ResponseEntity<?> sendEmail(@Valid @RequestBody EmailRequest emailRequest) {
        emailService.sendEmail(emailRequest);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Email sent successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-welcome")
    public ResponseEntity<?> sendWelcomeEmail(@RequestBody Map<String, String> request) {
        emailService.sendWelcomeEmail(request.get("email"), request.get("name"));
        Map<String, String> response = new HashMap<>();
        response.put("message", "Welcome email sent successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtpEmail(@RequestBody Map<String, String> request) {
        emailService.sendOtpEmail(request.get("email"), request.get("otp"));
        Map<String, String> response = new HashMap<>();
        response.put("message", "OTP email sent successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-deal")
    public ResponseEntity<?> sendDealEmail(@RequestBody Map<String, String> request) {
        emailService.sendDealEmail(request.get("email"), request.get("dealName"), request.get("stage"));
        Map<String, String> response = new HashMap<>();
        response.put("message", "Deal email sent successfully");
        return ResponseEntity.ok(response);
    }
}