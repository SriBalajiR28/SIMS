package com.stockapp.stockapp.service;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendOtp(String to, String otp, int expiryMinutes) {
        String html = """
            <div style="font-family:Arial;max-width:440px;padding:24px;border:1px solid #e0e0e0;border-radius:8px">
              <h2 style="color:#1a1a2e">Your Login OTP</h2>
              <p>Use this code to log in. Expires in <strong>%d minutes</strong>.</p>
              <div style="font-size:36px;font-weight:700;letter-spacing:10px;color:#4f46e5;padding:16px 0">%s</div>
              <p style="color:#888;font-size:12px">Do not share this code with anyone.</p>
            </div>""".formatted(expiryMinutes, otp);
        send(to, "Your StockApp Login OTP", html);
    }

    @Async
    public void sendCredentials(String to, String username, String tempPassword) {
        String html = """
            <div style="font-family:Arial;max-width:440px;padding:24px;border:1px solid #e0e0e0;border-radius:8px">
              <h2 style="color:#1a1a2e">Welcome to StockApp!</h2>
              <p>Your account has been created by the administrator.</p>
              <table style="width:100%%">
                <tr><td style="color:#888">Username</td><td><strong>%s</strong></td></tr>
                <tr><td style="color:#888">Temp Password</td><td><strong style="color:#4f46e5;font-family:monospace">%s</strong></td></tr>
              </table>
              <p style="margin-top:16px">Visit the app and click <strong>Register</strong> to complete your profile.</p>
            </div>""".formatted(username, tempPassword);
        send(to, "Your StockApp Account Credentials", html);
    }

    private void send(String to, String subject, String html) {
        try {
            var msg = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom("StockApp <" + fromEmail + ">");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(msg);
            log.info("Email sent to {}", to);
        } catch (Exception e) {
            log.error("Email failed to {}: {}", to, e.getMessage());
        }
    }
}