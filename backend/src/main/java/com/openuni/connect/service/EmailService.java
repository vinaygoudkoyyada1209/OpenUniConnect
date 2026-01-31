package com.openuni.connect.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendEnrollmentConfirmation(String toEmail, String studentName,
                                           String courseCode, String courseTitle) {

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(toEmail);
        msg.setSubject("Enrollment Confirmed: " + courseCode);
        msg.setText(
                "Hi " + studentName + ",\n\n" +
                "You have successfully enrolled in:\n" +
                courseCode + " - " + courseTitle + "\n\n" +
                "Thanks,\nOpenUni Connect"
        );

        mailSender.send(msg);
    }
}
