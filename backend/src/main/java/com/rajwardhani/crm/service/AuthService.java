package com.rajwardhani.crm.service;

import com.rajwardhani.crm.dto.AuthRequest;
import com.rajwardhani.crm.dto.AuthResponse;
import com.rajwardhani.crm.entity.User;

public interface AuthService {
	  AuthResponse authenticate(AuthRequest request);
	    User register(User user);
	    boolean verifyOtp(String email, String otp);
	    void sendOtp(String email);
	    void logout(String token);
	    
	    // Add these two methods for forgot password
	    void sendPasswordResetOtp(String email);
	    void resetPassword(String email, String otp, String newPassword);
}