package com.rajwardhani.crm.utility;

import java.util.Random;

public class AppUtil {
    
    public static String generateOtp() {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }
    
    public static boolean isValidEmail(String email) {
        String emailRegex = "^[A-Za-z0-9+_.-]+@(.+)$";
        return email != null && email.matches(emailRegex);
    }
    
    public static boolean isValidPhone(String phone) {
        String phoneRegex = "^\\d{10}$";
        return phone != null && phone.matches(phoneRegex);
    }
}